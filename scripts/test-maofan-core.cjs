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
