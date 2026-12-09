'use strict';
'require baseclass';

function public4(ip) {
	if (typeof ip !== 'string' || !/^\d+\.\d+\.\d+\.\d+$/.test(ip))
		return false;
	var a = ip.split('.').map(Number);
	if (a.some(function(n) { return n > 255; }))
		return false;
	var n = ((a[0] * 16777216) + (a[1] * 65536) + (a[2] * 256) + a[3]) >>> 0;
	var reserved = [
		[0, 8],
		[0x0a000000, 8],
		[0x64400000, 10],
		[0x7f000000, 8],
		[0xa9fe0000, 16],
		[0xac100000, 12],
		[0xc0000000, 24],
		[0xc0000200, 24],
		[0xc0586300, 24],
		[0xc0a80000, 16],
		[0xc6120000, 15],
		[0xc6336400, 24],
		[0xcb007100, 24],
		[0xe0000000, 3]
	];
	return !reserved.some(function(r) {
		return (n >>> (32 - r[1])) === (r[0] >>> (32 - r[1]));
	});
}

function ipStatus(wan, nat, now) {
	if (!wan || !wan.up || !wan.ip)
		return { kind: 'muted', text: 'WAN IPv4 未连接' };
	if (!nat || !nat.public_ip)
		return { kind: 'muted', text: '尚未检测公网 IPv4' };
	if (nat.wan_ip !== wan.ip || nat.device !== wan.device ||
		!Number.isFinite(now) || !Number.isFinite(nat.time) || nat.time <= 0 ||
		nat.time > now || now - nat.time > 86400)
		return { kind: 'muted', text: '检测结果已过期，请重新检测' };
	if (wan.ip === nat.public_ip && public4(wan.ip))
		return { kind: 'ok', text: '拥有公网 IPv4' };
	if (wan.ip !== nat.public_ip && public4(nat.public_ip))
		return { kind: 'warn', text: '上游可能还有一层 NAT' };
	return { kind: 'muted', text: '公网 IPv4 结果无法确认' };
}

function delta(now, before, seconds, maxWindow) {
	var limit = maxWindow == null ? 35 : maxWindow;
	if (!Number.isFinite(now) || !Number.isFinite(before) || before < 0 ||
		!Number.isFinite(seconds) || seconds <= 0 || seconds > limit || now < before)
		return null;
	return (now - before) / seconds;
}

function cpu(now, before) {
	if (!now || !before || now.length !== before.length)
		return null;
	var d = now.map(function(v, i) { return v - before[i]; });
	if (d.some(function(v) { return v < 0; }))
		return null;
	var total = d.slice(0, 8).reduce(function(a, b) { return a + b; }, 0);
	return total > 0 ? 100 * (1 - (d[3] + (d[4] || 0)) / total) : null;
}

function nonNegativeNumber(value) {
	if (typeof value === 'string' && value.trim())
		value = Number(value);
	return Number.isFinite(value) && value >= 0 ? value : null;
}

function normalizeSample(pt) {
	if (!pt || typeof pt !== 'object')
		return null;
	var t = nonNegativeNumber(Array.isArray(pt) ? pt[0] : pt.time);
	if (t == null || t === 0)
		return null;
	return {
		time: t,
		rx: nonNegativeNumber(Array.isArray(pt) ? pt[1] : pt.rx),
		tx: nonNegativeNumber(Array.isArray(pt) ? pt[2] : pt.tx)
	};
}

function mergeHistory(existing, incoming, now, maxAge) {
	var age = maxAge == null ? 900 : maxAge;
	var cutoff = now - age;
	var byTime = Object.create(null);

	(existing || []).forEach(function(item) {
		var s = normalizeSample(item);
		if (s && s.time >= cutoff && s.time <= now)
			byTime[s.time] = s;
	});

	(incoming || []).forEach(function(item) {
		var s = normalizeSample(item);
		if (s && s.time >= cutoff && s.time <= now)
			byTime[s.time] = s;
	});

	return Object.keys(byTime)
		.map(Number)
		.sort(function(a, b) { return a - b; })
		.map(function(k) { return byTime[k]; });
}

function rateParts(v) {
	if (!Number.isFinite(v) || v < 0)
		return { num: '—', unit: '' };
	var n = v * 8;
	if (n >= 1e9)
		return { num: (n / 1e9).toFixed(2), unit: 'Gbps' };
	if (n >= 1e6)
		return { num: (n / 1e6).toFixed(1), unit: 'Mbps' };
	if (n >= 1e3)
		return { num: (n / 1e3).toFixed(0), unit: 'Kbps' };
	return { num: n.toFixed(0), unit: 'bps' };
}

function rate(v) {
	var p = rateParts(v);
	return p.unit ? (p.num + ' ' + p.unit) : p.num;
}

function bytes(v) {
	if (!Number.isFinite(v) || v < 0)
		return '—';
	if (v >= 1073741824)
		return (v / 1073741824).toFixed(1) + ' GB';
	if (v >= 1048576)
		return (v / 1048576).toFixed(1) + ' MB';
	return (v / 1024).toFixed(0) + ' KB';
}

function parseVersion(v) {
	if (typeof v !== 'string')
		return null;
	var m = v.trim().match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-r?(\d+))?/i);
	if (!m)
		return null;
	return [
		Number(m[1] || 0),
		Number(m[2] || 0),
		Number(m[3] || 0),
		Number(m[4] || 0)
	];
}

function compareVersion(a, b) {
	var pa = parseVersion(a);
	var pb = parseVersion(b);
	if (!pa || !pb)
		return 0;
	for (var i = 0; i < 4; i++) {
		if (pa[i] !== pb[i])
			return pa[i] > pb[i] ? 1 : -1;
	}
	return 0;
}

async function copyText(text) {
	if (!text)
		return false;
	if (window.isSecureContext && navigator.clipboard && navigator.clipboard.writeText) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch (e) {}
	}
	var previous = document.activeElement;
	var input = document.createElement('textarea');
	input.value = text;
	input.readOnly = true;
	input.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0;font-size:16px';
	document.body.appendChild(input);
	try {
		input.focus({ preventScroll: true });
		input.select();
		return document.execCommand('copy');
	} catch (e) {
		return false;
	} finally {
		input.remove();
		if (previous && previous.isConnected)
			previous.focus({ preventScroll: true });
	}
}

function clientAccess(client) {
	var access = client.access || client.wireless && client.wireless.band || '';
	var band = access.match(/\b(2\.4|5|6)\s*GHz\b/i);
	if (band || /Wi-Fi/i.test(access))
		return { kind: 'wifi', label: band ? band[1] + ' GHz' : 'Wi-Fi' };
	if (access === '有线')
		return { kind: 'wired', label: access };
	return { kind: 'unknown', label: access === '历史记录' ? access : '待识别' };
}

function clientPage(items, options) {
	var query = (options.query || '').trim().toLowerCase();
	var filtered = items.filter(function(item) {
		var client = item.client;
		if ((options.status === 'offline' && !item.offline) ||
		    (options.status === 'online' && item.offline))
			return false;
		if (options.access && clientAccess(client).kind !== options.access)
			return false;
		return !query || [client.name, client.hostname, client.ip, client.ipv6, client.mac].some(function(value) {
			return value && String(value).toLowerCase().indexOf(query) !== -1;
		});
	});
	var pages = Math.max(1, Math.ceil(filtered.length / options.size));
	var page = Math.max(1, Math.min(options.page, pages));
	var start = (page - 1) * options.size;
	return { items: filtered.slice(start, start + options.size), count: filtered.length, start: start, page: page, pages: pages };
}

return baseclass.extend({
	public4: public4,
	ipStatus: ipStatus,
	delta: delta,
	cpu: cpu,
	mergeHistory: mergeHistory,
	rateParts: rateParts,
	rate: rate,
	bytes: bytes,
	compareVersion: compareVersion,
	copyText: copyText,
	clientAccess: clientAccess,
	clientPage: clientPage
});
