'use strict';

const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');

const source = resolve(__dirname, '../package/luci-app-maofan/htdocs/luci-static/resources/maofan/core.js');
const core = new Function('baseclass', readFileSync(source, 'utf8'))({
  extend: methods => methods
});

test('does not claim a public address from undated or future STUN results', () => {
  const now = 1740000000;
  const wan = { up: true, ip: '93.184.216.34', device: 'pppoe-wan' };
  const result = { public_ip: wan.ip, wan_ip: wan.ip, device: wan.device };
  assert.equal(core.ipStatus(wan, { ...result, time: now - 2 }, now).kind, 'ok');
  for (const time of [undefined, now + 1, now - 86401]) {
    assert.equal(core.ipStatus(wan, { ...result, time }, now).kind, 'muted');
  }
});

test('history preserves zero and excludes invalid values and timestamps', () => {
  assert.deepEqual(core.mergeHistory([], [
    [null, 57, 30],
    [101, 20, 30],
    [99, -1, 0],
    [100, 0, 27]
  ], 100, 900), [
    { time: 99, rx: null, tx: 0 },
    { time: 100, rx: 0, tx: 27 }
  ]);
});

test('invalid negative counters are unavailable while zero is displayed', () => {
  assert.equal(core.delta(-1, -2, 2), null);
  assert.equal(core.delta(0, 0, 2), 0);
  assert.equal(core.rate(-1), '—');
  assert.equal(core.rate(0), '0 bps');
  assert.equal(core.bytes(-1), '—');
  assert.equal(core.bytes(0), '0 KB');
});

test('client access distinguishes confirmed Ethernet, Wi-Fi and unidentified links', () => {
  assert.equal(core.clientAccess({ access: '有线' }).kind, 'wired');
  assert.deepEqual(core.clientAccess({ access: 'Wi-Fi · 5 GHz' }), { kind: 'wifi', label: '5 GHz' });
  assert.equal(core.clientAccess({ access: '有线／待识别', device: 'br-lan' }).kind, 'unknown');
  assert.equal(core.clientAccess({ access: '历史记录' }).kind, 'unknown');
});

test('client search and filters apply to the full list before pagination', () => {
  const items = Array.from({ length: 26 }, (_, n) => ({
    client: { name: '设备 ' + n, ip: '192.168.1.' + (100 + n),
      ipv6: '2001:db8::' + n, mac: '02:00:00:00:00:' + String(n).padStart(2, '0'),
      access: n < 20 ? 'Wi-Fi · 5 GHz' : '有线' }, offline: n === 25
  }));
  const second = core.clientPage(items, { page: 2, size: 10, status: 'online', access: 'wifi' });
  assert.equal(second.count, 20);
  assert.equal(second.items.length, 10);
  assert.equal(second.items[0], items[10]);
  const result = core.clientPage(items, { query: '2001:DB8::25', page: 6, size: 10, status: 'offline' });
  assert.equal(result.page, 1);
  assert.deepEqual(result.items, [items[25]]);
  assert.equal(core.clientPage(items, { query: '02:00:00:00:00:24', page: 1, size: 10 }).items[0], items[24]);
});

test('the NX home log link resolves to the MTWiFi status menu', () => {
  const overviewPath = resolve(__dirname, '../package/luci-app-maofan/htdocs/luci-static/resources/view/maofan/overview.js');
  const menuPath = resolve(__dirname, '../package/mtk/applications/luci-app-mtwifi-cfg/root/usr/share/luci-app-mtwifi-cfg/luci-mod-status.json');
  const menu = JSON.parse(readFileSync(menuPath, 'utf8'));
  let syslog;
  const dashboard = { mount: (_root, api) => { syslog = api.urls.syslog; } };
  const view = new Function('view', 'rpc', 'ui', 'dashboard', 'L', 'E', readFileSync(overviewPath, 'utf8'))(
    { extend: methods => methods }, { declare: () => {} }, {}, dashboard, { url: path => '/cgi-bin/luci/' + path }, () => ({})
  );
  view.render();
  const route = syslog.slice('/cgi-bin/luci/'.length);
  assert.equal(menu[route]?.action?.path, 'status/syslog');
});

test('wireless status distinguishes unavailable runtime from disabled settings', () => {
  const wifiPath = resolve(__dirname, '../package/mtk/applications/luci-app-mtwifi-cfg/root/usr/share/luci-app-mtwifi-cfg/wireless-mtk.js');
  const source = readFileSync(wifiPath, 'utf8').split('function render_radio_badge(')[1].split('function render_radio_status(')[0];
  const text = (tag, attrs, children) => [children].flat(Infinity).filter(Boolean).join('');
  const state = { disabled: '0', up: false };
  const badge = new Function('E', '_', 'L', 'uci', 'function render_radio_badge(' + source +
    'return render_network_badge;')(text, value => value, { resource: value => value }, {
    get: (_config, _section, option) => option === 'type' ? 'mtwifi' : null
  });
  const radio = { getWifiDeviceName: () => 'mt7981', get: () => state.disabled,
    isUp: () => state.up, getTXPower: () => 0, getMode: () => 'ap' };
  assert.match(badge(radio), /inactive/i);
  assert.doesNotMatch(badge(radio), /disabled/i);
  state.disabled = '1';
  assert.match(badge(radio), /disabled/i);
  state.disabled = '0';
  state.up = true;
  assert.match(badge(radio), /^active$/i);
});
