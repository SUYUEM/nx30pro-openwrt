'use strict';
'require baseclass';
'require maofan.core as core';
'require maofan.overlays as overlays';

var VERSION = '1.0.0';
var SVG_NS = 'http://www.w3.org/2000/svg';
var DEFAULT_VISIBLE_DEVICES = 5;

var ICONS = {
	down: 'M12 5v14M6 13l6 6 6-6',
	up: 'M12 19V5M6 11l6-6 6 6',
	copy: 'M8 8h12v12H8zM16 8V4H4v12h4',
	chevron: 'M9 6l6 6-6 6',
	port: 'M4 5h16v10h-4v4H8v-4H4zM8 5v4m4-4v4m4-4v4',
	link: 'M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L10.7 5.2M14 11a5 5 0 0 0-7.07 0L4.8 13.12a5 5 0 0 0 7.07 7.07l1.4-1.4',
	nat: 'M12 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM5 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM19 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM10.5 7.5L6.5 16M13.5 7.5l4 8.5',
	refresh: 'M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16M16 16h5v5',
	reboot: 'M12 3v7M6.8 6.2a8 8 0 1 0 10.4 0',
	chart: 'M4 19V11M9.5 19V6M15 19v-8M20.5 19V4',
	globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18',
	devices: 'M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5v9A1.5 1.5 0 0 1 19.5 16h-15A1.5 1.5 0 0 1 3 14.5v-9zM8 20h8M12 16v4',
	router: 'M4 14h16a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2zM7 17h.01M11 17h.01M16 14V6M12 14V9M8 14v-3',
	clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
	wifi: 'M5 12.5a10 10 0 0 1 14 0M8.2 15.8a5.5 5.5 0 0 1 7.6 0M12 19h.01',
	wired: 'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4',
	tv: 'M3 6.5A1.5 1.5 0 0 1 4.5 5h15A1.5 1.5 0 0 1 21 6.5v9A1.5 1.5 0 0 1 19.5 17h-15A1.5 1.5 0 0 1 3 15.5v-9zM8 20h8',
	laptop: 'M4 6a1.5 1.5 0 0 1 1.5-1.5h13A1.5 1.5 0 0 1 20 6v9H4V6zM2 18h20',
	phone: 'M7.5 3h9A1.5 1.5 0 0 1 18 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3zM12 17.5h.01',
	tablet: 'M5.5 3.5h13A1.5 1.5 0 0 1 20 5v14a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V5a1.5 1.5 0 0 1 1.5-1.5zM12 17.5h.01',
	nas: 'M4 4h16v6H4zM4 14h16v6H4zM7.5 7h.01M7.5 17h.01',
	speaker: 'M7 3h10a1.5 1.5 0 0 1 1.5 1.5v15A1.5 1.5 0 0 1 17 21H7a1.5 1.5 0 0 1-1.5-1.5v-15A1.5 1.5 0 0 1 7 3zM12 7.5h.01M12 12a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
	thermometer: 'M14 14.8V5a2 2 0 0 0-4 0v9.8a3.5 3.5 0 1 0 4 0z',
	disk: 'M4 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6zM4 15h16M8 17.5h.01',
	check: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8.5 12.5l2.3 2.3 4.7-4.8',
	alert: 'M12 3L2.5 19.5h19L12 3zM12 9.5v4.5M12 17h.01',
	info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01'
};

function el(tag, cls, text) {
	var n = document.createElement(tag);
	if (cls)
		n.className = cls;
	if (text != null)
		n.textContent = String(text);
	return n;
}

function add(parent, children) {
	children.forEach(function(n) {
		if (n)
			parent.appendChild(n);
	});
	return parent;
}

function setText(node, value) {
	var text = value == null ? '—' : String(value);
	if (node.textContent !== text)
		node.textContent = text;
}

function svgNode(tag, attrs) {
	var n = document.createElementNS(SVG_NS, tag);
	Object.keys(attrs || {}).forEach(function(k) {
		n.setAttribute(k, attrs[k]);
	});
	return n;
}

function icon(name, cls) {
	var svg = svgNode('svg', {
		viewBox: '0 0 24 24',
		'aria-hidden': 'true',
		class: 'mf-ico' + (cls ? ' ' + cls : '')
	});
	var d = ICONS[name] || (overlays.EXTRA_ICONS && overlays.EXTRA_ICONS[name]) || ICONS.info;
	svg.appendChild(svgNode('path', { d: d }));
	return svg;
}

function button(text, fn, cls, iconName) {
	var b = el('button', cls || 'mf-btn');
	b.type = 'button';
	if (iconName)
		b.appendChild(icon(iconName, 'mf-btn-ico'));
	b.appendChild(el('span', '', text));
	b.onclick = fn;
	return b;
}

function cardHeader(iconName, title, iconCls, extra) {
	var left = add(el('div', 'mf-card-title-left'), [
		iconName ? icon(iconName, 'mf-card-ico ' + (iconCls || '')) : null,
		el('h3', '', title)
	]);
	var head = add(el('div', 'mf-card-head'), [left]);
	if (extra)
		head.appendChild(extra);
	return head;
}

function formatUptime(v) {
	if (v == null)
		return '—';
	var d = Math.floor(v / 86400);
	var h = Math.floor((v % 86400) / 3600);
	var m = Math.floor((v % 3600) / 60);
	if (d > 0)
		return d + ' 天 ' + h + ' 小时';
	return h + ' 小时 ' + m + ' 分钟';
}

function formatClock(unixSec, withSeconds) {
	var d = new Date(unixSec * 1000);
	var hh = String(d.getHours()).padStart(2, '0');
	var mm = String(d.getMinutes()).padStart(2, '0');
	if (!withSeconds)
		return hh + ':' + mm;
	var ss = String(d.getSeconds()).padStart(2, '0');
	return hh + ':' + mm + ':' + ss;
}

function formatLastSeen(ts, nowSec) {
	if (!Number.isFinite(ts) || ts <= 0 || ts > nowSec)
		return '时间未知';
	var diff = Math.max(0, (nowSec || Math.floor(Date.now() / 1000)) - ts);
	var d = new Date(ts * 1000);
	var hh = String(d.getHours()).padStart(2, '0');
	var mm = String(d.getMinutes()).padStart(2, '0');
	if (diff < 120)
		return '刚刚离线';
	if (diff < 3600)
		return Math.floor(diff / 60) + ' 分钟前 · ' + hh + ':' + mm;
	if (diff < 86400)
		return Math.floor(diff / 3600) + ' 小时前 · ' + hh + ':' + mm;
	var days = Math.floor(diff / 86400);
	if (days === 1)
		return '昨天 ' + hh + ':' + mm;
	return days + ' 天前 · ' + (d.getMonth() + 1) + '-' + d.getDate();
}

function guessDeviceIcon(name) {
	var s = String(name || '').toLowerCase();
	if (/camera|webcam|doorbell|reolink|hikvision/.test(s))
		return 'camera';
	if (/printer|laserjet|deskjet/.test(s))
		return 'printer';
	if (/air[- ]?conditioner|\bhvac\b/.test(s))
		return 'ac';
	if (/docker|podman|proxmox|virtualbox/.test(s))
		return 'docker';
	if (/router|openwrt|immortalwrt|mesh/.test(s))
		return 'router';
	if (/tv|appletv|mitv|sony|lg|bravia|roku|firetv|chromecast/.test(s))
		return 'tv';
	if (/ps5|ps4|playstation|xbox|switch|nintendo|steamdeck/.test(s))
		return 'game';
	if (/ipad|tablet|pad/.test(s))
		return 'tablet';
	if (/iphone|xiaomi|redmi|huawei|honor|oppo|vivo|oneplus|pixel|galaxy|phone|android/.test(s))
		return 'phone';
	if (/nas|synology|qnap|fnos|truenas|unraid|ds\d+/.test(s))
		return 'nas';
	if (/soundbox|homepod|echo|speaker|xiaoai|mi?ai/.test(s))
		return 'speaker';
	if (/lumi|aqara|mijia|yeelight|plug|sensor|esp|tuya|iot|smart/.test(s))
		return 'iot';
	if (/desktop|imac|workstation|\bpc\b/.test(s))
		return 'desktop';
	if (/mac|imac|macbook|pc|desktop|laptop|win|thinkpad|ubuntu|linux|book/.test(s))
		return 'laptop';
	return 'devices';
}

function formatCores(n) {
	if (!n)
		return '';
	var zh = { 1: '单核', 2: '双核', 4: '四核', 6: '六核', 8: '八核', 12: '十二核', 16: '十六核' };
	return zh[n] || (n + ' 核');
}

function formatWanProto(proto) {
	var p = String(proto || '').toLowerCase();
	if (p === 'pppoe')
		return 'PPPoE 拨号';
	if (p === 'dhcp')
		return 'DHCP 动态';
	if (p === 'static')
		return '静态 IP';
	if (p === 'dhcpv6')
		return 'DHCPv6';
	return p ? p.toUpperCase() : '未知协议';
}

function formatHtmode(mode) {
	var s = String(mode || '').trim().toUpperCase();
	if (!s)
		return '';
	if (s === 'NOHT')
		return '基础模式 · 20 MHz';
	var m = s.match(/^(EHT|HE|VHT|HT)(\d+)/);
	if (m) {
		var genMap = { EHT: 'Wi-Fi 7', HE: 'Wi-Fi 6', VHT: 'Wi-Fi 5', HT: 'Wi-Fi 4' };
		return genMap[m[1]] + ' · ' + m[2] + ' MHz';
	}
	return mode;
}

function formatPortSpeed(speed, up) {
	if (!up)
		return '未连接';
	if (speed == null || speed <= 0)
		return '已连接';
	if (speed >= 10000)
		return (speed / 1000).toFixed(0) + 'G';
	if (speed >= 1000)
		return (speed % 1000 === 0 ? (speed / 1000).toFixed(0) : (speed / 1000).toFixed(1)) + 'G';
	return speed + 'M';
}

function createPortSvg(media) {
	var svg = svgNode('svg', { viewBox: '0 0 28 24', 'aria-hidden': 'true', class: 'mf-port-svg' });
	if (media === 'usb') {
		svg.appendChild(svgNode('line', { x1: 14, y1: 19.5, x2: 14, y2: 5.5, stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
		svg.appendChild(svgNode('path', { d: 'M11.5 7.5L14 4.5l2.5 3', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
		svg.appendChild(svgNode('path', { d: 'M14 15.5l-5-3.2V9.8', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
		svg.appendChild(svgNode('circle', { cx: 9, cy: 9, r: 1.6, fill: 'currentColor' }));
		svg.appendChild(svgNode('path', { d: 'M14 13.5l5-2.6V9.2', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
		svg.appendChild(svgNode('rect', { x: 17.5, y: 7.4, width: 3, height: 3, rx: 0.6, fill: 'currentColor' }));
		svg.appendChild(svgNode('circle', { cx: 14, cy: 19.5, r: 2, fill: 'currentColor' }));
	} else if (media === 'sfp') {
		svg.appendChild(svgNode('rect', { x: 2, y: 4, width: 24, height: 16, rx: 2.5, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 }));
		svg.appendChild(svgNode('rect', { x: 6, y: 8, width: 6, height: 8, rx: 1, fill: 'currentColor', opacity: '0.85' }));
		svg.appendChild(svgNode('rect', { x: 16, y: 8, width: 6, height: 8, rx: 1, fill: 'currentColor', opacity: '0.85' }));
		svg.appendChild(svgNode('line', { x1: 14, y1: 5, x2: 14, y2: 19, stroke: 'currentColor', 'stroke-width': 1.3, opacity: '0.5' }));
	} else {
		svg.appendChild(svgNode('path', {
			d: 'M4 5.5C4 4.4 4.9 3.5 6 3.5h16c1.1 0 2 .9 2 2v10c0 1.1-.9 2-2 2h-3.5l-1.5 2.5h-6L9.5 17.5H6c-1.1 0-2-.9-2-2v-10z',
			fill: 'none',
			stroke: 'currentColor',
			'stroke-width': 1.8,
			'stroke-linejoin': 'round'
		}));
		[8.5, 11.5, 14.5, 17.5, 19.5].forEach(function(px) {
			svg.appendChild(svgNode('line', { x1: px, y1: 6.5, x2: px, y2: 11, stroke: 'currentColor', 'stroke-width': 1.4, 'stroke-linecap': 'round' }));
		});
	}
	return svg;
}

function createSparkline(values, colorVar) {
	var w = 48, h = 16;
	var svg = svgNode('svg', { viewBox: '0 0 ' + w + ' ' + h, 'aria-hidden': 'true', class: 'mf-spark' });
	var pts = (values || []).filter(function(v) { return v != null && Number.isFinite(v); });
	if (pts.length < 2) {
		svg.appendChild(svgNode('line', {
			x1: 2,
			x2: w - 2,
			y1: h - 3,
			y2: h - 3,
			stroke: 'var(--mf-border)',
			'stroke-width': 1.4,
			'stroke-linecap': 'round'
		}));
		return svg;
	}
	var max = Math.max.apply(null, pts);
	if (max <= 0)
		max = 1;
	var d = '';
	pts.forEach(function(v, idx) {
		var x = 2 + (idx / (pts.length - 1)) * (w - 4);
		var y = (h - 2.5) - (v / max) * (h - 5);
		d += (idx === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
	});
	svg.appendChild(svgNode('path', {
		d: d,
		fill: 'none',
		stroke: colorVar,
		'stroke-width': 1.6,
		'stroke-linecap': 'round',
		'stroke-linejoin': 'round'
	}));
	return svg;
}

function buildDetailText(client) {
	var parts = ['MAC ' + client.mac, '状态 ' + client.state];
	if (client.ipv6 && client.ipv6 !== client.ip)
		parts.push('IPv6 ' + client.ipv6);
	if (client.signal != null)
		parts.push('无线信号 ' + client.signal + ' dBm');
	parts.push('速率按 30 秒周期估算，受硬件加速影响');
	return parts.join('　·　');
}

function currentWanRates(snapshot, previous) {
	var unknown = { time: snapshot.time, rx: null, tx: null };
	var wan = snapshot.wan;
	if (!wan || wan.up !== true || !wan.device)
		return unknown;

	var current = snapshot.counters;
	var sameDevice = previous && previous.wanUp && previous.wanDevice === wan.device &&
		snapshot.uptime >= previous.uptime;
	var before = sameDevice ? previous.counters : null;
	if (!current || !Number.isFinite(current.rx) || current.rx < 0 ||
		!Number.isFinite(current.tx) || current.tx < 0)
		return unknown;

	// A cached sample cannot bridge a link transition or a reset in the live counters.
	if ((previous && !sameDevice) || (before && (current.rx < before.rx || current.tx < before.tx)))
		return unknown;
	var cached = snapshot.latest_rate;
	var interval = snapshot.collector && snapshot.collector.interval;
	var maxAge = Math.max(9, Math.min(30, Number.isFinite(interval) ? interval * 3 : 9));
	var age = cached && Number.isFinite(cached.time) ? snapshot.time - cached.time : NaN;
	if (age >= 0 && age <= maxAge && Number.isFinite(cached.rx) && cached.rx >= 0 &&
		Number.isFinite(cached.tx) && cached.tx >= 0)
		return { time: cached.time, rx: cached.rx, tx: cached.tx };

	// The collector has a fractional monotonic clock. Only fall back to
	// successive LuCI snapshots when its sample is unavailable.
	var seconds = before ? snapshot.uptime - previous.uptime : 0;
	var rx = core.delta(current.rx, before && before.rx, seconds);
	var tx = core.delta(current.tx, before && before.tx, seconds);
	if (rx != null && tx != null)
		return { time: snapshot.time, rx: rx, tx: tx };
	return unknown;
}

function deviceTotalsTime(accounting, now, uptime, maxAge) {
	if (!Object.prototype.hasOwnProperty.call(accounting, 'totals_updated'))
		return Number.isFinite(uptime) ? uptime : null;
	var stamp = accounting.totals_updated;
	return Number.isFinite(stamp) && stamp > 0 && stamp <= now && now - stamp <= maxAge ? stamp : null;
}

function createTrafficChart(container) {
	var state = { mode: null, samples: [], seconds: 300, start: 0, end: 0, max: 10, hoverX: null, barSig: null };
	var hoverFrame = null;
	var hoverSample = null;
	var svg = svgNode('svg', { viewBox: '0 0 720 218', role: 'img', class: 'mf-chart-svg' });
	var tooltip = el('div', 'mf-chart-tip');
	tooltip.style.display = 'none';
	add(container, [svg, tooltip]);

	var X0 = 58, X1 = 706, W = X1 - X0, Y0 = 18, Y1 = 178, H = Y1 - Y0;

	function axisLabels(max, format) {
		var labels = [max, max * 0.75, max * 0.5, max * 0.25, 0].map(format);
		var longest = Math.max.apply(null, labels.map(function(label) { return label.length; }));
		X0 = Math.max(58, longest * 7 + 9);
		W = X1 - X0;
		return labels;
	}

	// Build reusable defs & layers
	var defs = svgNode('defs');
	var gDown = svgNode('linearGradient', { id: 'mf-grad-down', x1: '0', y1: '0', x2: '0', y2: '1' });
	gDown.appendChild(svgNode('stop', { offset: '0%', 'stop-color': 'var(--mf-down)', 'stop-opacity': '0.26' }));
	gDown.appendChild(svgNode('stop', { offset: '100%', 'stop-color': 'var(--mf-down)', 'stop-opacity': '0.01' }));
	var gUp = svgNode('linearGradient', { id: 'mf-grad-up', x1: '0', y1: '0', x2: '0', y2: '1' });
	gUp.appendChild(svgNode('stop', { offset: '0%', 'stop-color': 'var(--mf-up)', 'stop-opacity': '0.16' }));
	gUp.appendChild(svgNode('stop', { offset: '100%', 'stop-color': 'var(--mf-up)', 'stop-opacity': '0.01' }));
	defs.appendChild(gDown);
	defs.appendChild(gUp);

	var gridLayer = svgNode('g');
	var areaLayer = svgNode('g');
	var lineLayer = svgNode('g');
	var axisLayer = svgNode('g');
	var hoverLayer = svgNode('g');

	var hoverLine = svgNode('line', { y1: Y0, y2: Y1, stroke: 'var(--mf-muted)', 'stroke-width': 1, 'stroke-dasharray': '3,3', opacity: '0.65' });
	var dotDown = svgNode('circle', { r: 4, fill: 'var(--mf-down)', stroke: 'var(--mf-card)', 'stroke-width': 2 });
	var dotUp = svgNode('circle', { r: 4, fill: 'var(--mf-up)', stroke: 'var(--mf-card)', 'stroke-width': 2 });
	hoverLayer.style.display = 'none';
	hoverLayer.appendChild(hoverLine);
	hoverLayer.appendChild(dotDown);
	hoverLayer.appendChild(dotUp);

	svg.appendChild(defs);
	svg.appendChild(gridLayer);
	svg.appendChild(areaLayer);
	svg.appendChild(lineLayer);
	svg.appendChild(axisLayer);
	svg.appendChild(hoverLayer);

	function calcY(bytesPerSec) {
		var mbps = Math.min(state.max, Math.max(0, (bytesPerSec || 0) * 8 / 1e6));
		return Y1 - (mbps / state.max) * H;
	}

	function updateHover(clientX) {
		if (state.mode !== 'line')
			return;
		var rect = svg.getBoundingClientRect();
		if (!rect.width)
			return;
		var svgX = ((clientX - rect.left) / rect.width) * 720;
		if (svgX < X0 || svgX > X1 || !state.samples.length) {
			hideHover();
			return;
		}
		var targetTime = state.start + ((svgX - X0) / W) * state.seconds;
		var best = null;
		var bestDist = Infinity;
		state.samples.forEach(function(s) {
			if (s.time < state.start || (s.rx == null && s.tx == null))
				return;
			var dist = Math.abs(s.time - targetTime);
			if (dist < bestDist) {
				bestDist = dist;
				best = s;
			}
		});
		if (!best || bestDist > Math.max(15, state.seconds / 25)) {
			hideHover();
			return;
		}
		if (best === hoverSample)
			return;
		hoverSample = best;
		var px = X0 + ((best.time - state.start) / state.seconds) * W;
		var yDown = calcY(best.rx);
		var yUp = calcY(best.tx);

		hoverLine.setAttribute('x1', px.toFixed(1));
		hoverLine.setAttribute('x2', px.toFixed(1));
		dotDown.setAttribute('cx', px.toFixed(1));
		dotDown.setAttribute('cy', yDown.toFixed(1));
		dotUp.setAttribute('cx', px.toFixed(1));
		dotUp.setAttribute('cy', yUp.toFixed(1));
		dotDown.style.display = best.rx == null ? 'none' : '';
		dotUp.style.display = best.tx == null ? 'none' : '';
		hoverLayer.style.display = '';

		tooltip.replaceChildren(
			el('div', 'mf-tip-time', formatClock(best.time, true)),
			add(el('div', 'mf-tip-row'), [el('i', 'mf-tip-dot down'), el('span', '', '下载'), el('strong', '', core.rate(best.rx))]),
			add(el('div', 'mf-tip-row'), [el('i', 'mf-tip-dot up'), el('span', '', '上传'), el('strong', '', core.rate(best.tx))])
		);
		tooltip.style.display = '';
		var leftPct = (px / 720) * 100;
		tooltip.style.left = leftPct > 72 ? '' : (leftPct + '%');
		tooltip.style.right = leftPct > 72 ? ((100 - leftPct) + '%') : '';
		tooltip.classList.toggle('is-right', leftPct > 72);
	}

	function hideHover() {
		state.hoverX = null;
		hoverSample = null;
		hoverLayer.style.display = 'none';
		tooltip.style.display = 'none';
	}

	svg.addEventListener('mousemove', function(e) {
		if (state.mode !== 'line')
			return;
		state.hoverX = e.clientX;
		if (hoverFrame == null)
			hoverFrame = requestAnimationFrame(function() {
				hoverFrame = null;
				if (state.hoverX != null)
					updateHover(state.hoverX);
			});
	});
	svg.addEventListener('mouseleave', hideHover);

	function niceByteCeiling(peakBytes) {
		if (peakBytes <= 0)
			return 10 * 1048576;
		var mb = peakBytes / 1048576;
		var steps = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1024, 2048, 5120, 10240, 20480, 51200, 102400];
		for (var i = 0; i < steps.length; i++) {
			if (mb <= steps[i])
				return steps[i] * 1048576;
		}
		return Math.ceil(mb / 102400) * 102400 * 1048576;
	}

	function formatAxisBytes(b) {
		if (b <= 0)
			return '0 MB';
		if (b >= 1073741824) {
			var g = b / 1073741824;
			return (g >= 10 ? Math.round(g) : g.toFixed(1)) + ' GB';
		}
		var m = b / 1048576;
		return (m >= 10 ? Math.round(m) : m.toFixed(1)) + ' MB';
	}

	function updateBars(mode, stats) {
		var rows = [];
		var labels = [];
		var tipTitles = [];
		var curIdx = -1;
		if (mode === 'today') {
			var hourly = (stats && Array.isArray(stats.hourly) && stats.hourly.length === 24) ? stats.hourly : [];
			curIdx = stats && stats.current_hour != null ? stats.current_hour : -1;
			for (var h = 0; h < 24; h++) {
				var pair = hourly[h] || [0, 0];
				var hh = String(h).padStart(2, '0');
				var hhNext = String((h + 1) % 24).padStart(2, '0');
				rows.push(pair[0] > 0 || pair[1] > 0 ? pair : [null, null]);
				labels.push(h % 3 === 0 || h === 23 ? (hh + ':00') : '');
				tipTitles.push('今日 ' + hh + ':00 - ' + hhNext + ':00');
			}
		} else {
			var dates = (stats && Array.isArray(stats.dates)) ? stats.dates : [];
			var daily = (stats && Array.isArray(stats.daily)) ? stats.daily : [];
			curIdx = 6;
			for (var d = 0; d < 7; d++) {
				var dp = daily[d] || [0, 0];
				var ds = dates[d] || '';
				rows.push(dp[0] > 0 || dp[1] > 0 ? dp : [null, null]);
				labels.push(d === 6 ? '今日' : (ds.length >= 10 ? ds.slice(5) : ds));
				tipTitles.push(d === 6 && ds ? ('今日 · ' + ds.slice(5)) : (ds || ('第 ' + (d + 1) + ' 天')));
			}
		}

		var sig = mode + '|' + curIdx + '|' + JSON.stringify(rows) + '|' + JSON.stringify(labels);
		if (state.mode === mode && state.barSig === sig)
			return;
		state.mode = mode;
		state.barSig = sig;
		hideHover();

		svg.setAttribute('aria-label', mode === 'today' ? '今日全家庭每小时上下行流量' : '最近 7 天全家庭每日上下行流量');
		gridLayer.replaceChildren();
		areaLayer.replaceChildren();
		lineLayer.replaceChildren();
		axisLayer.replaceChildren();

		var peak = 0;
		rows.forEach(function(r) {
			if (r[0] > peak) peak = r[0];
			if (r[1] > peak) peak = r[1];
		});
		var maxBytes = niceByteCeiling(peak);
		var labelsY = axisLabels(maxBytes, formatAxisBytes);

		for (var i = 0; i < 5; i++) {
			var y = Y0 + (i / 4) * H;
			gridLayer.appendChild(svgNode('line', {
				x1: X0, x2: X1, y1: y.toFixed(1), y2: y.toFixed(1),
				stroke: 'var(--mf-border)', 'stroke-dasharray': i === 4 ? '' : '3,3', 'stroke-width': 1
			}));
			var yt = svgNode('text', { x: X0 - 8, y: (y + 4).toFixed(1), 'font-size': 11, 'text-anchor': 'end', fill: 'var(--mf-muted)' });
			yt.textContent = labelsY[i];
			axisLayer.appendChild(yt);
		}

		var n = rows.length;
		var slotW = W / n;
		var barW = mode === 'today' ? Math.max(5, Math.min(9, slotW * 0.34)) : 18;
		var gapW = mode === 'today' ? 1.5 : 4;

		var hoverBg = svgNode('rect', {
			y: Y0 - 2,
			width: Math.max(10, slotW - 4).toFixed(1),
			height: (H + 4).toFixed(1),
			rx: 6,
			class: 'mf-bar-hover-bg'
		});
		hoverBg.style.display = 'none';
		areaLayer.appendChild(hoverBg);

		function showSlot(idx, cx, rx, tx) {
			hoverBg.setAttribute('x', (X0 + slotW * idx + 2).toFixed(1));
			hoverBg.style.display = '';
			var title = el('div', 'mf-tip-time', tipTitles[idx]);
			if (rx == null || tx == null)
				tooltip.replaceChildren(title, el('div', 'mf-tip-row', '此时段没有可用记录'));
			else
				tooltip.replaceChildren(
					title,
					add(el('div', 'mf-tip-row'), [el('i', 'mf-tip-dot down'), el('span', '', '下载'), el('strong', '', core.bytes(rx))]),
					add(el('div', 'mf-tip-row'), [el('i', 'mf-tip-dot up'), el('span', '', '上传'), el('strong', '', core.bytes(tx))]),
					add(el('div', 'mf-tip-row mf-tip-total'), [el('span', '', '记录合计'), el('strong', '', core.bytes(rx + tx))])
				);
			tooltip.style.display = '';
			var leftPct = (cx / 720) * 100;
			tooltip.style.left = leftPct > 68 ? '' : (leftPct + '%');
			tooltip.style.right = leftPct > 68 ? ((100 - leftPct) + '%') : '';
			tooltip.classList.toggle('is-right', leftPct > 68);
		}

		rows.forEach(function(pair, idx) {
			var rx = pair[0], tx = pair[1];
			var cx = X0 + slotW * (idx + 0.5);
			var rxH = rx > 0 ? Math.max(3, (rx / maxBytes) * H) : (rx === 0 ? 2 : 0);
			var txH = tx > 0 ? Math.max(3, (tx / maxBytes) * H) : (tx === 0 ? 2 : 0);
			var g = svgNode('g', { class: 'mf-bar-hover-slot' });

			g.appendChild(svgNode('rect', {
				x: (cx - barW - gapW / 2).toFixed(1),
				y: (Y1 - rxH).toFixed(1),
				width: barW.toFixed(1),
				height: rxH.toFixed(1),
				rx: mode === 'today' ? 2 : 4,
				fill: rx > 0 ? 'var(--mf-down)' : 'var(--mf-border)',
				opacity: rx > 0 ? '0.92' : '0.45'
			}));
			g.appendChild(svgNode('rect', {
				x: (cx + gapW / 2).toFixed(1),
				y: (Y1 - txH).toFixed(1),
				width: barW.toFixed(1),
				height: txH.toFixed(1),
				rx: mode === 'today' ? 2 : 4,
				fill: tx > 0 ? 'var(--mf-up)' : 'var(--mf-border)',
				opacity: tx > 0 ? '0.88' : '0.45'
			}));

			if (labels[idx]) {
				var xl = svgNode('text', {
					x: cx.toFixed(1),
					y: 204,
					'font-size': 11,
					'text-anchor': 'middle',
					fill: idx === curIdx ? 'var(--mf-ink)' : 'var(--mf-muted)',
					'font-weight': idx === curIdx ? '650' : '400'
				});
				xl.textContent = labels[idx];
				axisLayer.appendChild(xl);
			}

			var hit = svgNode('rect', {
				x: (X0 + slotW * idx).toFixed(1),
				y: Y0 - 4,
				width: slotW.toFixed(1),
				height: H + 30,
				fill: 'transparent'
			});
			hit.addEventListener('mouseenter', function() { showSlot(idx, cx, rx, tx); });
			hit.addEventListener('click', function() { showSlot(idx, cx, rx, tx); });
			g.appendChild(hit);
			lineLayer.appendChild(g);
		});

		if (peak <= 0) {
			var emptyNote = svgNode('text', { x: 380, y: 102, 'font-size': 12, 'text-anchor': 'middle', fill: 'var(--mf-muted)' });
			emptyNote.textContent = mode === 'today' ? '暂无今日流量记录' : '暂无近 7 天流量记录';
			axisLayer.appendChild(emptyNote);
		}

		svg.onmouseleave = function() {
			hoverBg.style.display = 'none';
			tooltip.style.display = 'none';
		};
	}

	function update(samples, seconds) {
		if (state.mode === 'line' && state.samples === samples && state.seconds === seconds)
			return;
		state.mode = 'line';
		state.barSig = null;
		svg.onmouseleave = null;
		state.samples = samples;
		state.seconds = seconds;
		svg.setAttribute('aria-label', '最近 ' + (seconds / 60) + ' 分钟上下行流量曲线');

		gridLayer.replaceChildren();
		areaLayer.replaceChildren();
		lineLayer.replaceChildren();
		axisLayer.replaceChildren();

		var valid = samples.filter(function(s) { return s.rx != null || s.tx != null; });
		if (!valid.length) {
			var emptyText = svgNode('text', { x: 360, y: 108, 'font-size': 13, 'text-anchor': 'middle', fill: 'var(--mf-muted)' });
			emptyText.textContent = '正在采集真实流量…';
			axisLayer.appendChild(emptyText);
			hideHover();
			return;
		}

		var end = samples[samples.length - 1].time;
		var start = end - seconds;
		var inWindow = valid.filter(function(s) { return s.time >= start; });
		var peakBytes = inWindow.length
			? Math.max.apply(null, inWindow.map(function(s) { return Math.max(s.rx || 0, s.tx || 0); }))
			: 0;
		var peakMbps = peakBytes * 8 / 1e6;
		var max = peakMbps <= 0.5 ? 1
			: peakMbps <= 2 ? 2
			: peakMbps <= 5 ? 5
			: peakMbps <= 10 ? 10
			: Math.ceil(peakMbps / 10) * 10;

		state.start = start;
		state.end = end;
		state.max = max;
		var labelsY = axisLabels(max, function(mbps) {
			if (max >= 1000)
				return String(Math.round(mbps / 10) / 100) + ' Gbps';
			return (max <= 2 ? mbps.toFixed(1) : Math.round(mbps)) + ' Mbps';
		});

		// Horizontal dashed grid + Y labels
		for (var i = 0; i < 5; i++) {
			var y = Y0 + (i / 4) * H;
			gridLayer.appendChild(svgNode('line', {
				x1: X0,
				x2: X1,
				y1: y.toFixed(1),
				y2: y.toFixed(1),
				stroke: 'var(--mf-border)',
				'stroke-dasharray': i === 4 ? '' : '3,3',
				'stroke-width': 1
			}));
			var t = svgNode('text', { x: X0 - 8, y: (y + 4).toFixed(1), 'font-size': 11, 'text-anchor': 'end', fill: 'var(--mf-muted)' });
			t.textContent = labelsY[i];
			axisLayer.appendChild(t);
		}

		// Split into continuous segments and render area + stroke
		var gapLimit = Math.max(15, seconds / 20);
		['rx', 'tx'].forEach(function(key) {
			var segments = [];
			var seg = [];
			samples.forEach(function(s) {
				if (s.time < start || s[key] == null) {
					if (seg.length) {
						segments.push(seg);
						seg = [];
					}
					return;
				}
				if (seg.length && (s.time - seg[seg.length - 1].time) > gapLimit) {
					segments.push(seg);
					seg = [];
				}
				seg.push(s);
			});
			if (seg.length)
				segments.push(seg);

			segments.forEach(function(pts) {
				var lineD = '';
				var firstX = 0, lastX = 0;
				pts.forEach(function(s, idx) {
					var x = X0 + ((s.time - start) / seconds) * W;
					var y = calcY(s[key]);
					if (idx === 0)
						firstX = x;
					lastX = x;
					lineD += (idx === 0 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1);
				});
				if (pts.length >= 2) {
					var areaD = lineD + 'L' + lastX.toFixed(1) + ',' + Y1 + 'L' + firstX.toFixed(1) + ',' + Y1 + 'Z';
					areaLayer.appendChild(svgNode('path', {
						d: areaD,
						fill: key === 'rx' ? 'url(#mf-grad-down)' : 'url(#mf-grad-up)'
					}));
				}
				lineLayer.appendChild(svgNode('path', {
					d: lineD,
					fill: 'none',
					stroke: key === 'rx' ? 'var(--mf-down)' : 'var(--mf-up)',
					'stroke-width': 2.2,
					'stroke-linejoin': 'round',
					'stroke-linecap': 'round'
				}));
			});
		});

		// X-axis clock labels
		var ticks = 5;
		for (var k = 0; k <= ticks; k++) {
			var txPos = X0 + (k / ticks) * W;
			var ts = Math.round(start + (k / ticks) * seconds);
			var anchor = k === 0 ? 'start' : (k === ticks ? 'end' : 'middle');
			var xLabel = svgNode('text', {
				x: txPos.toFixed(1),
				y: 204,
				'font-size': 11,
				'text-anchor': anchor,
				fill: 'var(--mf-muted)'
			});
			xLabel.textContent = formatClock(ts, false);
			axisLayer.appendChild(xLabel);
		}

		if (state.hoverX != null)
			updateHover(state.hoverX);
	}

	return { update: update, updateBars: updateBars };
}

function mount(root, api) {
	var clientsOnly = !!api.clientsOnly;
	var clientsUrl = api.clientsUrl || '/cgi-bin/luci/admin/clients';
	var clientView = { status: clientsOnly && new URLSearchParams(window.location.search).get('status') === 'online' ? 'online' : 'all',
		query: '', access: '', page: 1, size: 10 };
	var clientNames = new Intl.Collator('zh-CN', { numeric: true });
	var headerReboot = null;
	var deviceBase = null;
	var fallbackDeviceRates = {};
	var last = null;
	var samples = [];
	var trafficView = '15m'; // '15m' | 'today' | '7d'
	var trafficPeriodMode = 'today'; // 'today' | 'period' (month)
	var stopped = false;
	var busy = false;
	var pendingDelay = null;
	var consecutiveFailures = 0;
	var wasConnected = root.isConnected;
	var needHistory = !clientsOnly;
	var lastTickTime = 0;
	var timer = null;
	var latest = null;
	var latestRates = { rx: null, tx: null };
	var errorText = '';
	var snapshotFailed = false;
	var ui = null;
	var rowMap = new Map();
	var allDeviceList = [];
	var portsSignature = null;
	var radiosSignature = null;
	var temperatureSignature = null;
	var featuresSignature = null;
	var selectedMac = null;
	var connModal = null;
	var deviceDrawer = null;
	var updateChecked = false;
	var updateModal = null;
	var latestUpdateInfo = null;

	if (!document.querySelector('link[data-nx-dashboard]')) {
		var css = document.createElement('link');
		css.rel = 'stylesheet';
		css.href = (typeof L !== 'undefined' ? L.resource() : '/resources') + '/maofan/dashboard.css?v=' + VERSION + '-7';
		css.setAttribute('data-nx-dashboard', '');
		document.head.appendChild(css);
	}
	root.classList.add('mf-dashboard');
	root.classList.toggle('is-clients-page', clientsOnly);

	var observer = new MutationObserver(function() {
		if (root.isConnected)
			wasConnected = true;
		else if (wasConnected)
			cleanup();
	});
	observer.observe(document.body, { childList: true, subtree: true });

	function onKeyDown(ev) {
		if (ev.key === 'Escape') {
			if (updateModal && updateModal.isOpen())
				updateModal.close();
			else if (connModal && connModal.isOpen())
				connModal.close();
			else if (deviceDrawer && deviceDrawer.isOpen())
				deviceDrawer.close();
		}
	}
	document.addEventListener('keydown', onKeyDown);

	function onVisibilityChange() {
		if (document.hidden) {
			clearTimeout(timer);
			return;
		}
		var nowSec = Math.floor(Date.now() / 1000);
		if (!clientsOnly && lastTickTime && (nowSec - lastTickTime) > 15)
			needHistory = true;
		schedule(100);
	}
	document.addEventListener('visibilitychange', onVisibilityChange);

	function cleanup() {
		if (stopped)
			return;
		stopped = true;
		clearTimeout(timer);
		if (headerReboot)
			headerReboot.remove();
		observer.disconnect();
		document.removeEventListener('visibilitychange', onVisibilityChange);
		document.removeEventListener('keydown', onKeyDown);
		if (updateModal)
			updateModal.close();
		if (connModal)
			connModal.close();
		if (deviceDrawer)
			deviceDrawer.close();
	}

	var overlayHelpers = { icon: icon, guessIcon: guessDeviceIcon };
	function openConnections(target) {
		if (!connModal)
			connModal = overlays.createConnectionsModal(root, api, overlayHelpers, function() { schedule(100); });
		clearTimeout(timer);
		connModal.open(target);
	}

	function openDevice(item) {
		if (!deviceDrawer) {
			deviceDrawer = overlays.createDeviceDrawer(root, api, overlayHelpers, {
				onViewConnections: openConnections,
				onSaved: function() { schedule(80); },
				onChange: function(mac) {
					selectedMac = mac;
					rowMap.forEach(function(entry, key) {
						entry.tr.classList.toggle('is-selected', key === mac);
					});
				}
			});
		}
		deviceDrawer.open(item);
	}

	function normalizeUpdatePayload(raw) {
		if (!raw || typeof raw !== 'object')
			return null;
		var ver = String(raw.version || raw.tag_name || '').trim().replace(/^v/i, '');
		if (!ver)
			return null;
		var notes = [];
		if (Array.isArray(raw.notes)) {
			notes = raw.notes.filter(Boolean).map(String);
		} else if (typeof raw.body === 'string' && raw.body.trim()) {
			notes = raw.body.split(/\r?\n/).map(function(line) {
				return line.replace(/^\s*[-*•]\s*/, '').trim();
			}).filter(Boolean).slice(0, 8);
		}
		var date = String(raw.date || (raw.published_at ? String(raw.published_at).slice(0, 10) : '') || '').trim();
		var releaseUrl = String(raw.release_url || raw.html_url || '').trim();
		var installCmd = String(raw.install_cmd || '').trim();
		return {
			version: ver,
			date: date,
			notes: notes,
			release_url: /^https?:\/\//i.test(releaseUrl) ? releaseUrl : '',
			install_cmd: installCmd
		};
	}

	function selectElementText(node) {
		try {
			var range = document.createRange();
			range.selectNodeContents(node);
			var sel = window.getSelection();
			if (sel) {
				sel.removeAllRanges();
				sel.addRange(range);
			}
		} catch (e) {}
	}

	function createUpdateModal() {
		var openState = false;
		var backdrop = el('div', 'mf-overlay-backdrop mf-modal-backdrop');
		backdrop.style.display = 'none';

		var modal = el('div', 'mf-modal mf-update-modal');
		modal.setAttribute('role', 'dialog');
		modal.setAttribute('aria-modal', 'true');
		modal.setAttribute('aria-label', '发现新版本');

		var titleEl = el('h3', '', '发现新版本');
		var closeBtn = el('button', 'mf-icon-btn');
		closeBtn.type = 'button';
		closeBtn.setAttribute('aria-label', '关闭');
		closeBtn.appendChild(icon('close', 'mf-ico'));
		var focus = overlays.dialogFocus(modal, closeBtn);
		var head = add(el('div', 'mf-modal-head'), [
			add(el('div', 'mf-modal-title-wrap'), [titleEl]),
			closeBtn
		]);

		var verBadge = el('span', 'mf-badge-sm ok', '');
		var dateEl = el('span', 'mf-note', '');
		var notesList = el('ul', 'mf-upd-notes');
		var cmdBox = el('div', 'mf-upd-cmd-box');
		var cmdCode = el('code', 'mf-upd-cmd-code', '');
		var copyCmdBtn = el('button', 'mf-btn mf-btn-xs', '复制');
		copyCmdBtn.type = 'button';
		add(cmdBox, [cmdCode, copyCmdBtn]);
		cmdBox.style.display = 'none';

		var body = add(el('div', 'mf-upd-body'), [
			add(el('div', 'mf-upd-meta'), [verBadge, dateEl]),
			notesList,
			cmdBox
		]);

		var ignoreBtn = el('button', 'mf-btn mf-btn-sm', '忽略此版本');
		ignoreBtn.type = 'button';
		var goLink = el('a', 'mf-btn mf-btn-sm mf-primary mf-upd-go', '前往发布页 ↗');
		goLink.target = '_blank';
		goLink.rel = 'noreferrer';
		var foot = add(el('div', 'mf-upd-foot'), [ignoreBtn, goLink]);

		add(modal, [head, body, foot]);
		backdrop.appendChild(modal);
		root.appendChild(backdrop);

		function close() {
			if (!openState)
				return;
			openState = false;
			backdrop.classList.remove('is-open');
			focus.leave();
			setTimeout(function() {
				if (!openState)
					backdrop.style.display = 'none';
			}, 180);
		}

		closeBtn.onclick = close;
		backdrop.onclick = function(ev) {
			if (ev.target === backdrop)
				close();
		};

		copyCmdBtn.onclick = function() {
			var txt = cmdCode.textContent || '';
			if (!txt)
				return;
			core.copyText(txt).then(function(ok) {
				if (ok) {
					setText(copyCmdBtn, '已复制 ✓');
				} else {
					selectElementText(cmdCode);
					setText(copyCmdBtn, '请手动复制');
				}
				setTimeout(function() { setText(copyCmdBtn, '复制'); }, 1800);
			});
		};

		ignoreBtn.onclick = function() {
			if (latestUpdateInfo && latestUpdateInfo.version) {
				try { localStorage.setItem('maofan-update-dismissed', latestUpdateInfo.version); } catch (e) {}
			}
			if (ui && ui.updatePill)
				ui.updatePill.style.display = 'none';
			close();
		};

		return {
			open: function(info) {
				if (!info)
					return;
				setText(verBadge, 'v' + VERSION + ' → v' + info.version);
				setText(dateEl, info.date ? ('发布于 ' + info.date) : '');
				var lis = (info.notes && info.notes.length ? info.notes : ['包含界面优化与问题修复，建议升级到最新版本。']).map(function(item) {
					return el('li', '', item);
				});
				notesList.replaceChildren.apply(notesList, lis);
				if (info.install_cmd) {
					setText(cmdCode, info.install_cmd);
					cmdBox.style.display = '';
				} else {
					cmdBox.style.display = 'none';
				}
				if (info.release_url) {
					goLink.href = info.release_url;
					goLink.style.display = '';
				} else {
					goLink.style.display = 'none';
				}
				openState = true;
				backdrop.style.display = 'flex';
				focus.enter();
				requestAnimationFrame(function() {
					backdrop.classList.toggle('is-open', openState);
				});
			},
			close: close,
			isOpen: function() { return openState; }
		};
	}

	function applyUpdateInfo(info) {
		if (!info || !ui || !ui.updatePill)
			return;
		if (core.compareVersion(info.version, VERSION) <= 0) {
			ui.updatePill.style.display = 'none';
			return;
		}
		var dismissed = '';
		try { dismissed = localStorage.getItem('maofan-update-dismissed') || ''; } catch (e) {}
		if (dismissed === info.version) {
			ui.updatePill.style.display = 'none';
			return;
		}
		latestUpdateInfo = info;
		setText(ui.updatePill, '新版本 v' + info.version + ' ↑');
		ui.updatePill.style.display = '';
	}

	function maybeCheckUpdate(cfgObj) {
		if (updateChecked || !cfgObj || cfgObj.enabled === false || !cfgObj.url)
			return;
		updateChecked = true;
		var url = String(cfgObj.url).trim();
		if (!/^https?:\/\//i.test(url))
			return;

		var nowMs = Date.now();
		try {
			var cachedRaw = localStorage.getItem('maofan-update-cache');
			if (cachedRaw) {
				var cached = JSON.parse(cachedRaw);
				if (cached && cached.url === url && (nowMs - (cached.ts || 0)) < 86400000) {
					if (cached.info)
						applyUpdateInfo(cached.info);
					return;
				}
			}
		} catch (e) {}

		if (typeof fetch !== 'function')
			return;

		setTimeout(function() {
			if (stopped)
				return;
			var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
			var tId = ctrl ? setTimeout(function() { ctrl.abort(); }, 3500) : null;
			fetch(url, {
				method: 'GET',
				cache: 'no-store',
				signal: ctrl ? ctrl.signal : undefined
			}).then(function(resp) {
				if (!resp.ok)
					throw Error('HTTP ' + resp.status);
				return resp.json();
			}).then(function(data) {
				var info = normalizeUpdatePayload(data);
				try {
					localStorage.setItem('maofan-update-cache', JSON.stringify({
						url: url,
						ts: Date.now(),
						info: info
					}));
				} catch (e) {}
				if (info && !stopped)
					applyUpdateInfo(info);
			}).catch(function() {
				// Quietly ignore offline / 404 / timeout without disturbing the user
			}).finally(function() {
				if (tId)
					clearTimeout(tId);
			});
		}, 1500);
	}

	async function triggerNat() {
		try {
			await api.nat();
			errorText = '';
			schedule(300);
		} catch (e) {
			errorText = '无法开始检测：' + (e.message || e);
			if (latest)
				updateView(latest);
		}
	}

	function ensureSkeleton() {
		if (ui)
			return ui;

		root.replaceChildren();

		// Page heading, model and maintenance actions.
		var modelEl = el('span', 'mf-model', 'OpenWrt');
		var updatePill = el('button', 'mf-update-pill', '');
		updatePill.type = 'button';
		updatePill.style.display = 'none';
		updatePill.title = '查看新版本更新说明';
		updatePill.onclick = function() {
			if (!latestUpdateInfo)
				return;
			if (!updateModal)
				updateModal = createUpdateModal();
			updateModal.open(latestUpdateInfo);
		};
		var topLeft = add(el('div', 'mf-top-left'), [
			el('h1', 'mf-page-title', '网络概览'),
			add(el('div', 'mf-top-meta'), [modelEl, updatePill])
		]);
		var rebootBtn = button('重启路由器', async function() {
			try {
				await api.reboot();
			} catch (e) {
				errorText = '重启失败：' + (e.message || e);
				if (latest)
					updateView(latest);
			}
		}, 'mf-btn mf-reboot-btn', 'reboot');
		var actionSlot = document.getElementById('nx-page-actions');
		if (actionSlot) {
			rebootBtn.setAttribute('aria-label', '重启路由器');
			rebootBtn.title = '重启路由器';
			actionSlot.replaceChildren(rebootBtn);
			headerReboot = rebootBtn;
		}
		var top = add(el('div', 'mf-top'), [clientsOnly
			? el('h1', 'mf-page-title', '客户端') : topLeft, actionSlot ? null : rebootBtn]);

		// WAN summary and live counters share one visual group.
		var statusDot = el('span', 'mf-pulse-dot');
		var statusWanText = el('span', '', '状态待更新');
		var heroTitle = el('h2', 'mf-hero-title', '正在读取网络状态');
		var statusUptimeText = el('strong', 'mf-route-value', '—');
		var heroProto = el('span', 'mf-hero-proto', '—');
		var statusEl = add(el('div', 'mf-status'), [
			icon('router', 'mf-route-icon'),
			add(el('div', 'mf-route-heading'), [el('span', 'mf-route-label', '路由状态'), heroTitle])
		]);

		var errorEl = el('div', 'mf-notice warn', '');
		errorEl.style.display = 'none';
		errorEl.setAttribute('role', 'status');

		function makeRateCard(title, iconName, colorCls) {
			var c = el('div', 'mf-hero-rate');
			var head = add(el('div', 'mf-kpi-head'), [
				icon(iconName, 'mf-kpi-ico ' + colorCls),
				el('span', 'mf-kpi-title', title)
			]);
			var numEl = el('span', 'mf-kpi-num ' + colorCls, '—');
			var unitEl = el('span', 'mf-kpi-unit', '');
			var valWrap = add(el('div', 'mf-kpi-val'), [numEl, unitEl]);
			add(c, [head, valWrap]);
			return { card: c, numEl: numEl, unitEl: unitEl };
		}

		var downCard = makeRateCard('实时下载', 'down', 'mf-down');
		var upCard = makeRateCard('实时上传', 'up', 'mf-up');
		var hero = add(el('section', 'mf-hero'), [
			statusEl,
			add(el('div', 'mf-route-summary'), [
				add(el('div', 'mf-route-kpi'), [el('span', 'mf-route-label', '接入方式'), heroProto]),
				add(el('div', 'mf-route-kpi'), [el('span', 'mf-route-label', '运行时间'), statusUptimeText])
			]),
			add(el('div', 'mf-hero-metrics'), [downCard.card, upCard.card]),
			add(el('span', 'mf-status-item mf-route-health'), [statusDot, statusWanText])
		]);

		var connNumEl = el('strong', 'mf-connections-count', '—');
		var connCard = add(el('button', 'mf-btn mf-connections-trigger'), [
			icon('link', 'mf-btn-ico'),
			el('span', '', '实时连接'),
			connNumEl
		]);
		connCard.type = 'button';
		connCard.setAttribute('aria-haspopup', 'dialog');
		connCard.onclick = function() { openConnections(''); };

		// NAT result is grouped with WAN addresses and gateway.
		var natCard = el('div', 'mf-internet-nat');
		var natBtn = button('重新检测', triggerNat, 'mf-btn mf-btn-xs', 'refresh');
		natBtn.title = '重新检测 NAT 类型';
		var natTitle = el('span', 'mf-row-label', 'NAT 类型');
		var natBadge = el('span', 'mf-badge muted', '尚未检测');
		var natNote = el('span', 'mf-note', 'stun6.gou.fan');
		var natExtLink = el('a', 'mf-btn mf-btn-xs', '在线检测');
		natExtLink.href = 'https://mao.fan/mynat';
		natExtLink.target = '_blank';
		natExtLink.rel = 'noreferrer';
		natExtLink.title = '在线检测 NAT 类型';
		add(natCard, [
			add(el('div', 'mf-internet-nat-state'), [natTitle, natBadge, natNote]),
			add(el('div', 'mf-internet-nat-actions'), [natExtLink, natBtn])
		]);

		// Ethernet and USB are shown together with wireless interfaces.
		var portsCard = el('div', 'mf-ports-bar-card');
		portsCard.style.display = 'none';
		var portsActivePill = el('span', 'mf-pill-muted', '');
		var portsHeadLeft = add(el('div', 'mf-card-title-left'), [
			el('h4', 'mf-interface-subtitle', '物理接口'),
			portsActivePill
		]);
		var portsLegend = add(el('span', 'mf-ports-legend'), [
			add(el('span', 'mf-legend-item'), [el('i', 'mf-dot is-up'), document.createTextNode('已连接')]),
			add(el('span', 'mf-legend-item'), [el('i', 'mf-dot is-down'), document.createTextNode('未连接')])
		]);
		var portsCardHead = add(el('div', 'mf-card-head mf-ports-card-head'), [portsHeadLeft, portsLegend]);
		var ethStripEl = el('div', 'mf-eth-strip');
		var portsDivider = el('div', 'mf-ports-divider');
		var usbStripEl = el('div', 'mf-usb-strip');
		var hwPortsRow = add(el('div', 'mf-hwports-row'), [ethStripEl, portsDivider, usbStripEl]);
		add(portsCard, [portsCardHead, hwPortsRow]);

		// Traffic chart card (5m / 15m real-time rate + Today 24h / 7-day whole-home totals)
		var trafficCard = el('section', 'mf-card mf-equal-card mf-traffic-card');
		var trafficSubEl = el('span', 'mf-title-sub', '');
		trafficSubEl.style.display = 'none';
		var trafficHeadLeft = add(el('div', 'mf-card-title-left'), [
			el('h3', '', 'WAN 流量'),
			trafficSubEl
		]);
		var trafficViewBtns = {};
		function makeTrafficBtn(key, label) {
			var b = el('button', 'mf-seg-btn' + (key === '15m' ? ' is-active' : ''), label);
			b.type = 'button';
			b.onclick = function() {
				trafficView = key;
				renderTrafficChart();
			};
			trafficViewBtns[key] = b;
			return b;
		}
		var trafficTools = add(el('div', 'mf-traffic-tools'), [
			add(el('span', 'mf-legend-pair'), [
				add(el('span', 'mf-legend-chip'), [el('i', 'mf-line-mark down'), document.createTextNode('下载')]),
				add(el('span', 'mf-legend-chip'), [el('i', 'mf-line-mark up'), document.createTextNode('上传')])
			]),
			add(el('div', 'mf-seg'), [
				makeTrafficBtn('15m', '15 分钟'),
				makeTrafficBtn('today', '今日'),
				makeTrafficBtn('7d', '7 天')
			])
		]);
		var chartWrap = el('div', 'mf-chart-wrap');
		var chartCtrl = clientsOnly ? null : createTrafficChart(chartWrap);
		add(trafficCard, [add(el('div', 'mf-card-head'), [trafficHeadLeft, trafficTools]), chartWrap]);

		// Internet info card (aligned strictly to match Traffic chart height)
		var internetCard = el('section', 'mf-card mf-equal-card mf-internet-card');
		var wanProtoDot = el('i', 'mf-proto-dot');
		var wanProtoText = el('span', '', '');
		var wanProtoPill = add(el('span', 'mf-inet-pill'), [wanProtoDot, wanProtoText]);
		var internetHeadExtra = add(el('div', 'mf-inet-head-extra'), [wanProtoPill]);

		function makeInfoRow(label) {
			var valEl = el('strong', 'mf-row-val', '—');
			var rowEl = add(el('div', 'mf-row'), [el('span', 'mf-row-label', label), valEl]);
			return { row: rowEl, valEl: valEl };
		}
		var wanIpRow = makeInfoRow('WAN IPv4');
		var pubIpRow = makeInfoRow('公网 IPv4');
		var gwRow = makeInfoRow('默认网关');
		var gwLatPill = el('span', 'mf-badge-sm muted mf-gw-lat-pill', '—');
		var gwLatRow = add(el('div', 'mf-row'), [
			el('span', 'mf-row-label', '网关延迟'),
			gwLatPill
		]);
		var dnsValEl = el('div', 'mf-dns-list');
		var dnsRow = {
			row: add(el('div', 'mf-row'), [el('span', 'mf-row-label', 'DNS 服务器'), dnsValEl]),
			valEl: dnsValEl
		};
		var ipv6ValEl = el('div', 'mf-ipv6-val');
		var ipv6Row = {
			row: add(el('div', 'mf-row mf-row-ipv6'), [el('span', 'mf-row-label', 'IPv6'), ipv6ValEl]),
			valEl: ipv6ValEl
		};
		var internetRows = add(el('div', 'mf-internet-rows'), [
			wanIpRow.row,
			pubIpRow.row,
			gwRow.row,
			gwLatRow,
			dnsRow.row,
			ipv6Row.row
		]);

		add(internetCard, [
			cardHeader(null, '上网信息', '', internetHeadExtra),
			internetRows,
			natCard
		]);

		// Clients card (Online / Offline tabs + Month / Today traffic period switch)
		var devicesCard = el('section', 'mf-card mf-devices-card ' + (clientsOnly ? 'mf-client-full' : 'mf-clients-preview'));
		function redrawClients() {
			clientView.page = 1;
			renderClientList();
		}
		var clientTabs = {};
		['all', 'online', 'offline'].forEach(function(key) {
			clientTabs[key] = button({ all: '全部', online: '在线', offline: '离线' }[key], function() {
				clientView.status = key;
				redrawClients();
			}, 'mf-seg-btn');
		});
		function makeSelect(cls, label, choices, onChange) {
			var select = el('select', cls);
			select.setAttribute('aria-label', label);
			choices.forEach(function(choice) {
				var option = el('option', '', choice[1]);
				option.value = choice[0];
				select.appendChild(option);
			});
			select.onchange = function() { onChange(select.value); };
			return select;
		}
		var search = el('input', 'mf-client-search');
		search.type = 'search';
		search.placeholder = '搜索设备名、IP 或 MAC';
		search.setAttribute('aria-label', search.placeholder);
		search.oninput = function() {
			clientView.query = search.value;
			redrawClients();
		};
		var accessFilter = makeSelect('mf-client-access-filter', '接入方式', [
			['', '全部接入方式'], ['wired', '有线'], ['wifi', '无线'], ['unknown', '待识别']
		], function(value) {
			clientView.access = value;
			redrawClients();
		});
		var sizeSelect = makeSelect('mf-client-page-size', '每页设备数量', [
			['10', '每页 10 台'], ['20', '每页 20 台'], ['50', '每页 50 台']
		], function(value) {
			clientView.size = Number(value);
			redrawClients();
		});
		var pageSelect = makeSelect('mf-client-page-number', '页码', [], function(value) {
			clientView.page = Number(value);
			renderClientList();
		});
		var pageSummary = el('span', 'mf-client-page-summary', '—');
		pageSummary.setAttribute('role', 'status');
		var pagePrev = button('上一页', function() {
			clientView.page--;
			renderClientList();
		}, 'mf-btn mf-btn-xs');
		var pageNext = button('下一页', function() {
			clientView.page++;
			renderClientList();
		}, 'mf-btn mf-btn-xs');
		var pagination = add(el('div', 'mf-client-pagination'), [pageSummary,
			add(el('div', 'mf-client-page-controls'), [sizeSelect, pagePrev, pageSelect, pageNext])
		]);
		var periodBtnToday = el('button', 'mf-seg-btn is-active', '今日');
		periodBtnToday.type = 'button';
		periodBtnToday.onclick = function() {
			trafficPeriodMode = 'today';
			if (latest) updateClients(latest);
		};
		var periodBtnMonth = el('button', 'mf-seg-btn', '本月');
		periodBtnMonth.type = 'button';
		periodBtnMonth.onclick = function() {
			trafficPeriodMode = 'period';
			if (latest) updateClients(latest);
		};
		var devHeadRight = add(el('div', 'mf-dev-head-right'), [
			add(el('div', 'mf-seg mf-seg-xs'), [periodBtnToday, periodBtnMonth]),
			accessFilter
		]);
		var devHeaderLeft = add(el('div', 'mf-card-title-left'), [
			el('h3', '', '全部设备')
		]);
		var devHead = add(el('div', 'mf-card-head'), [devHeaderLeft,
			add(el('div', 'mf-client-head-controls'), [connCard, search])
		]);
		var devTools = add(el('div', 'mf-dev-tools'), [
			add(el('div', 'mf-seg mf-seg-xs mf-client-tabs'), Object.values(clientTabs)),
			devHeadRight
		]);

		var tableWrap = el('div', 'mf-table-wrap');
		tableWrap.tabIndex = 0;
		tableWrap.setAttribute('role', 'region');
		tableWrap.setAttribute('aria-label', '客户端列表');
		var table = el('table', 'mf-table');
		var headRow = el('tr');
		var colAccessTh = el('th', 'mf-device-access', '接入方式');
		var colDownTh = el('th', 'mf-device-rate', '下载');
		var colUpTh = el('th', 'mf-device-rate', '上传');
		var colLastSeenTh = el('th', '', '状态 / 最后在线');
		var totalColTh = el('th', 'is-right', '今日流量');
		add(headRow, [el('th', '', '设备'), el('th', 'mf-client-ip-col', 'IP 地址'),
			el('th', 'mf-client-mac-col', 'MAC 地址'), colAccessTh, colDownTh, colUpTh, totalColTh, colLastSeenTh]);
		table.appendChild(add(el('thead'), [headRow]));
		var tableBody = el('tbody');
		table.appendChild(tableBody);
		tableWrap.appendChild(table);

		var emptyClientsEl = el('p', 'mf-note mf-empty', '正在读取客户端…');
		var accountingNote = el('span', '', '');
		var nlbwNoticeEl = add(el('div', 'mf-notice warn'), [
			icon('alert', 'mf-notice-svg'),
			accountingNote
		]);
		nlbwNoticeEl.style.display = 'none';
		var previewList = el('ul', 'mf-client-list');
		var previewTotal = el('strong', '', '—');
		var previewCount = el('span', 'mf-client-preview-count', '');
		var accessSegments = {}, accessCounts = {};
		var accessKinds = ['wired', 'wifi', 'unknown'];
		var accessBar = el('div', 'mf-access-bar');
		accessBar.setAttribute('aria-hidden', 'true');
		var accessLegend = el('div', 'mf-access-legend');
		accessKinds.forEach(function(kind) {
			accessSegments[kind] = el('span', 'is-' + kind);
			accessSegments[kind].hidden = true;
			accessCounts[kind] = el('span', 'is-' + kind);
			accessCounts[kind].hidden = true;
			accessBar.appendChild(accessSegments[kind]);
			accessLegend.appendChild(accessCounts[kind]);
		});
		var viewAll = add(el('a', 'mf-btn mf-client-all'), [el('span', '', '查看全部'), icon('chevron')]);
		viewAll.href = clientsUrl + '?status=online';
		if (clientsOnly) {
			add(devicesCard, [devHead, devTools, tableWrap, emptyClientsEl, pagination, nlbwNoticeEl]);
		} else {
			add(devicesCard, [
				add(el('div', 'mf-client-summary'), [el('h3', '', '在线客户端'),
					add(el('div', 'mf-client-total'), [previewTotal, el('span', '', '台在线')]),
					accessBar, accessLegend, connCard]),
				add(el('div', 'mf-client-preview-panel'), [
					add(el('div', 'mf-card-head'), [
						add(el('div', 'mf-card-title-left'), [el('h3', '', '设备预览'), previewCount]), viewAll]),
					previewList, emptyClientsEl, nlbwNoticeEl
				])
			]);
		}

		// Router hardware status card (strict 4-column alignment for bar metrics)
		var hwCard = el('section', 'mf-card mf-hw-card');

		var cpuPctEl = el('strong', 'mf-hw-pct', '—');
		var cpuSegs = [];
		var cpuSegBox = el('div', 'mf-cpu-segs');
		for (var ci = 0; ci < 6; ci++) {
			var seg = el('span', 'mf-cpu-seg');
			cpuSegs.push(seg);
			cpuSegBox.appendChild(seg);
		}
		var cpuSpecEl = el('span', 'mf-note mf-hw-right', '');
		var hwCpuRow = add(el('div', 'mf-hw-row mf-hw-metric-grid'), [
			el('span', 'mf-hw-label', 'CPU'),
			cpuPctEl,
			cpuSegBox,
			cpuSpecEl
		]);

		var memPctEl = el('strong', 'mf-hw-pct', '—');
		var memBarFill = el('div', 'mf-bar-fill mf-bar-down');
		var memDetailEl = el('span', 'mf-note mf-hw-right', '');
		var hwMemRow = add(el('div', 'mf-hw-row mf-hw-metric-grid'), [
			el('span', 'mf-hw-label', '内存'),
			memPctEl,
			add(el('div', 'mf-bar-track mf-hw-bar'), [memBarFill]),
			memDetailEl
		]);

		var storagePctEl = el('strong', 'mf-hw-pct', '—');
		var storageFill = el('div', 'mf-bar-fill mf-bar-down');
		var storageValEl = el('span', 'mf-note mf-hw-right', '—');
		var hwStorageRow = add(el('div', 'mf-hw-row mf-hw-metric-grid'), [
			el('span', 'mf-hw-label', '存储'),
			storagePctEl,
			add(el('div', 'mf-bar-track mf-hw-bar'), [storageFill]),
			storageValEl
		]);

		var tempGrid = el('div', 'mf-temp-grid');
		var hwTempBlock = add(el('div', 'mf-hw-row mf-hw-temp-grid'), [
			el('span', 'mf-hw-label', '温度'),
			tempGrid
		]);

		var featuresWrap = el('div', 'mf-features-row');

		add(hwCard, [
			cardHeader(null, '路由器状态', '', document.body.dataset.nxKernel
				? el('span', 'mf-note', 'Linux ' + document.body.dataset.nxKernel) : null),
			add(el('div', 'mf-hw-overview'), [hwCpuRow, hwMemRow, hwStorageRow, hwTempBlock]),
			featuresWrap
		]);

		// Ports and wireless overview; keep the quick links visible on every model.
		var urls = api.urls || {};
		var wifiCard = el('div', 'mf-wifi-card');
		wifiCard.style.display = 'none';
		var wifiManageLink = el('a', 'mf-card-link', '管理无线网络 ›');
		wifiManageLink.href = urls.wireless || '/cgi-bin/luci/admin/network/wireless';
		var wifiCardHead = add(el('div', 'mf-interface-wifi-head'), [
			el('h4', 'mf-interface-subtitle', '无线网络'), wifiManageLink
		]);
		var wifiListEl = el('div', 'mf-wifi-list');
		add(wifiCard, [wifiCardHead, wifiListEl]);

		var quickCard = el('section', 'mf-card mf-quick-card');
		var quickGrid = add(el('div', 'mf-quick-grid'), [
			add(el('a', 'mf-quick-item'), [icon('wired', 'mf-ico'), el('span', '', '网络接口')]),
			add(el('a', 'mf-quick-item'), [icon('alert', 'mf-ico'), el('span', '', '防火墙')]),
			add(el('a', 'mf-quick-item'), [icon('clock', 'mf-ico'), el('span', '', '系统日志')]),
			add(el('a', 'mf-quick-item'), [icon('disk', 'mf-ico'), el('span', '', '软件包')])
		]);
		quickGrid.children[0].href = urls.network || '/cgi-bin/luci/admin/network/network';
		quickGrid.children[1].href = urls.firewall || '/cgi-bin/luci/admin/network/firewall';
		quickGrid.children[2].href = urls.syslog || '/cgi-bin/luci/admin/status/logs/syslog';
		quickGrid.children[3].href = urls.software || '/cgi-bin/luci/admin/system/opkg';
		add(quickCard, [cardHeader(null, '常用入口', ''), quickGrid]);
		var interfacesEmpty = el('p', 'mf-note mf-interface-empty', '正在读取接口状态…');
		var interfaceCard = add(el('section', 'mf-card mf-interface-card'), [
			cardHeader(null, '接口与无线', ''), portsCard, wifiCard, interfacesEmpty
		]);
		var dashboardGrid = add(el('div', 'mf-dashboard-grid'), [
			devicesCard, trafficCard, interfaceCard, hwCard, internetCard, quickCard
		]);

		add(root, clientsOnly ? [top, errorEl, devicesCard] : [top, errorEl, hero, dashboardGrid]);

		ui = {
			modelEl: modelEl,
			updatePill: updatePill,
			hero: hero,
			heroTitle: heroTitle,
			heroProto: heroProto,
			statusDot: statusDot,
			statusWanText: statusWanText,
			statusUptimeText: statusUptimeText,
			errorEl: errorEl,
			downNum: downCard.numEl,
			downUnit: downCard.unitEl,
			upNum: upCard.numEl,
			upUnit: upCard.unitEl,
			connNum: connNumEl,
			connTrigger: connCard,
			natBadge: natBadge,
			natNote: natNote,
			natBtn: natBtn,
			portsCard: portsCard,
			interfacesEmpty: interfacesEmpty,
			portsActivePill: portsActivePill,
			hwPortsRow: hwPortsRow,
			ethStripEl: ethStripEl,
			portsDivider: portsDivider,
			usbStripEl: usbStripEl,
			trafficSubEl: trafficSubEl,
			trafficViewBtns: trafficViewBtns,
			chart: chartCtrl,
			wanProtoPill: wanProtoPill,
			wanProtoDot: wanProtoDot,
			wanProtoText: wanProtoText,
			wanIpEl: wanIpRow.valEl,
			pubIpEl: pubIpRow.valEl,
			gwEl: gwRow.valEl,
			gwLatPill: gwLatPill,
			dnsEl: dnsRow.valEl,
			ipv6El: ipv6Row.valEl,
			clientTabs: clientTabs,
			periodBtnMonth: periodBtnMonth,
			periodBtnToday: periodBtnToday,
			totalColTh: totalColTh,
			tableBody: tableBody,
			previewList: previewList,
			previewTotal: previewTotal,
			previewCount: previewCount,
			accessSegments: accessSegments,
			accessCounts: accessCounts,
			pageSummary: pageSummary,
			pagePrev: pagePrev,
			pageNext: pageNext,
			pageSelect: pageSelect,
			emptyClientsEl: emptyClientsEl,
			nlbwNoticeEl: nlbwNoticeEl,
			accountingNote: accountingNote,
			cpuPctEl: cpuPctEl,
			cpuSegs: cpuSegs,
			cpuSpecEl: cpuSpecEl,
			memPctEl: memPctEl,
			memBarFill: memBarFill,
			memDetailEl: memDetailEl,
			storagePctEl: storagePctEl,
			storageValEl: storageValEl,
			storageFill: storageFill,
			tempGrid: tempGrid,
			featuresWrap: featuresWrap,
			wifiCard: wifiCard,
			wifiListEl: wifiListEl
		};
		return ui;
	}

	function renderTrafficChart() {
		if (!ui || !ui.chart)
			return;
		Object.keys(ui.trafficViewBtns).forEach(function(k) {
			ui.trafficViewBtns[k].classList.toggle('is-active', trafficView === k);
			ui.trafficViewBtns[k].setAttribute('aria-pressed', String(trafficView === k));
		});
		var stats = latest && latest.traffic_stats;
		if (trafficView === 'today' || trafficView === '7d') {
			var arr = trafficView === 'today'
				? ((stats && stats.hourly) || [])
				: ((stats && stats.daily) || []);
			var sumAll = 0;
			arr.forEach(function(p) { sumAll += (p[0] || 0) + (p[1] || 0); });
			setText(ui.trafficSubEl, '已记录 ' + core.bytes(sumAll));
			ui.trafficSubEl.style.display = sumAll > 0 ? '' : 'none';
			ui.chart.updateBars(trafficView, stats);
		} else {
			ui.trafficSubEl.style.display = 'none';
			ui.chart.update(samples, 900);
		}
	}

	function makeClientAddress(cls) {
		var value = el('span', '', '—');
		var copy = add(el('button', 'mf-ip-copy'), [icon('copy')]);
		var notice = el('span', 'mf-ip-copy-feedback');
		notice.setAttribute('role', 'status');
		copy.type = 'button';
		copy.hidden = true;
		var address = '', reset;
		copy.onclick = async function(ev) {
			ev.stopPropagation();
			var target = address;
			if (!target)
				return;
			clearTimeout(reset);
			var ok = await core.copyText(target);
			if (!copy.isConnected || address !== target)
				return;
			setText(notice, ok ? '已复制' : '复制失败');
			copy.classList.toggle('is-copied', ok);
			reset = setTimeout(function() {
				setText(notice, '');
				copy.classList.remove('is-copied');
			}, 1600);
		};
		return {
			node: add(el('span', cls), [value, copy, notice]),
			update: function(client) {
				var next = client.ip || client.ipv6 || '';
				if (next !== address) {
					clearTimeout(reset);
					setText(notice, '');
					copy.classList.remove('is-copied');
					address = next;
					copy.hidden = !address;
					copy.title = '复制 IP 地址';
					copy.setAttribute('aria-label', '复制 IP 地址 ' + address);
				}
				setText(value, address || '—');
			}
		};
	}

	function openClientByMac(mac) {
		var found = allDeviceList.find(function(item) { return item.client.mac === mac; });
		if (found)
			openDevice(found);
	}

	function createPreviewRow(mac, initialIconKey) {
		var tr = el('li', 'mf-client-preview-row');
		var devIcoBox = add(el('span', 'mf-dev-ico-box'), [icon(initialIconKey, 'mf-dev-ico')]);
		var nameStrong = button('', function() { openClientByMac(mac); }, 'mf-device-open mf-device-trigger');
		nameStrong.setAttribute('aria-haspopup', 'dialog');
		var address = makeClientAddress('mf-preview-ip');
		var identity = add(el('div', 'mf-preview-identity'), [nameStrong, address.node]);
		var accessIcoWrap = el('span', 'mf-access-ico');
		var accessText = el('span');
		var accessCell = add(el('span', 'mf-preview-access'), [accessIcoWrap, accessText]);
		var downText = el('span', 'mf-rate-num', '—');
		var upText = el('span', 'mf-rate-num', '—');
		var arrow = button('', function() { openClientByMac(mac); }, 'mf-preview-open', 'chevron');
		arrow.tabIndex = -1;
		arrow.setAttribute('aria-label', '查看客户端详情');
		add(tr, [
			add(el('div', 'mf-preview-device'), [devIcoBox, identity]),
			add(el('div', 'mf-preview-rates'), [
				add(el('span', 'mf-preview-rate is-down'), [icon('down'), downText]),
				add(el('span', 'mf-preview-rate is-up'), [icon('up'), upText])
			]),
			accessCell,
			arrow
		]);
		return { tr: tr, iconKey: initialIconKey, devIcoBox: devIcoBox, nameStrong: nameStrong.firstChild,
			address: address, accessIcoWrap: accessIcoWrap, accessText: accessText, accessCell: accessCell,
			downText: downText, upText: upText };
	}

	function createDeviceRow(mac, initialIconKey) {
		var tr = el('tr');

		var devIcoBox = add(el('span', 'mf-dev-ico-box'), [icon(initialIconKey, 'mf-dev-ico')]);
		var nameStrong = el('strong', 'mf-dev-name', '');
		var mobileAccess = el('small', 'mf-note mf-device-mobile-access', '');
		var nameTd = el('td');
		var deviceButton = add(el('button', 'mf-dev-cell mf-device-trigger'), [
			devIcoBox,
			add(el('span', 'mf-dev-meta'), [nameStrong, mobileAccess])
		]);
		deviceButton.type = 'button';
		deviceButton.setAttribute('aria-haspopup', 'dialog');
		nameTd.appendChild(deviceButton);
		var address = makeClientAddress('mf-preview-ip mf-client-address');
		var ipTd = add(el('td', 'mf-client-ip-col'), [address.node]);
		var macTd = el('td', 'mf-client-mac-col', mac);

		var accessIcoWrap = el('span', 'mf-access-ico');
		var accessText = el('span', '', '');
		var accessTd = el('td', 'mf-device-access');
		var accessCell = add(el('div', 'mf-access-cell'), [accessIcoWrap, accessText]);
		accessTd.appendChild(accessCell);

		var downSpark = el('span', 'mf-spark-wrap');
		var downText = el('span', 'mf-rate-num mf-down', '—');
		var downTd = el('td', 'mf-device-rate');
		downTd.appendChild(add(el('div', 'mf-rate-cell'), [downSpark, downText]));

		var upSpark = el('span', 'mf-spark-wrap');
		var upText = el('span', 'mf-rate-num mf-up', '—');
		var upTd = el('td', 'mf-device-rate');
		upTd.appendChild(add(el('div', 'mf-rate-cell'), [upSpark, upText]));

		var lastSeenTd = el('td', 'mf-lastseen-cell', '—');

		var totalTd = el('td', 'is-right mf-total-cell', '—');

		add(tr, [nameTd, ipTd, macTd, accessTd, downTd, upTd, totalTd, lastSeenTd]);

		tr.onclick = function() {
			openClientByMac(mac);
		};

		return {
			tr: tr,
			iconKey: initialIconKey,
			devIcoBox: devIcoBox,
			nameStrong: nameStrong,
			address: address,
			mobileAccess: mobileAccess,
			accessType: null,
			accessIcoWrap: accessIcoWrap,
			accessText: accessText,
			accessCell: accessCell,
			downSpark: downSpark,
			downText: downText,
			upSpark: upSpark,
			upText: upText,
			lastSeenTd: lastSeenTd,
			totalTd: totalTd
		};
	}

	function updateDeviceRows(visible, nowSec) {
		var tbody = clientsOnly ? ui.tableBody : ui.previewList;
		var activeMacs = new Set();
		var desiredNodes = [];

		visible.forEach(function(d) {
			var mac = d.client.mac;
			activeMacs.add(mac);
			var newIconKey = d.client.icon || guessDeviceIcon(d.client.name);
			var entry = rowMap.get(mac);
			if (!entry) {
				entry = clientsOnly ? createDeviceRow(mac, newIconKey) : createPreviewRow(mac, newIconKey);
				rowMap.set(mac, entry);
			}

			if (entry.iconKey !== newIconKey) {
				entry.iconKey = newIconKey;
				entry.devIcoBox.replaceChildren(icon(newIconKey, 'mf-dev-ico'));
			}

			entry.tr.classList.toggle('is-selected', mac === selectedMac);
			entry.tr.classList.toggle('mf-row-offline', d.offline);
			setText(entry.nameStrong, d.client.name);
			entry.address.update(d.client);

			var access = core.clientAccess(d.client);
			if (entry.accessType !== access.kind) {
				if (entry.accessType)
					entry.accessCell.classList.remove('is-' + entry.accessType);
				entry.accessType = access.kind;
				entry.accessCell.classList.add('is-' + access.kind);
				if (entry.mobileAccess)
					entry.mobileAccess.className = 'mf-note mf-device-mobile-access is-' + access.kind;
				entry.accessIcoWrap.replaceChildren(icon({ wifi: 'wifi', wired: 'port', unknown: 'info' }[access.kind], 'mf-acc-svg'));
			}
			setText(entry.accessText, access.label);
			if (entry.mobileAccess)
				setText(entry.mobileAccess, access.label);
			entry.accessCell.title = d.client.signal != null
				? (access.label + ' · 信号 ' + d.client.signal + ' dBm')
				: access.label;
			setText(entry.downText, core.rate(d.rx));
			setText(entry.upText, core.rate(d.tx));

			if (clientsOnly) {
				setText(entry.lastSeenTd, d.offline ? formatLastSeen(d.client.last_seen, nowSec) : '在线');
				var hist = d.offline ? [] : d.history;
				var historySignature = JSON.stringify(hist);
				if (entry.historySignature !== historySignature) {
					entry.historySignature = historySignature;
					entry.downSpark.replaceChildren(createSparkline(hist.map(function(pt) { return pt[0]; }), 'var(--mf-down)'));
					entry.upSpark.replaceChildren(createSparkline(hist.map(function(pt) { return pt[1]; }), 'var(--mf-up)'));
				}
				var total = trafficPeriodMode === 'today' ? d.todayT : d.t;
				setText(entry.totalTd, total ? core.bytes(total.rx + total.tx) : '—');
			}

			desiredNodes.push(entry.tr);
		});

		Array.from(rowMap.keys()).forEach(function(mac) {
			if (!activeMacs.has(mac)) {
				var old = rowMap.get(mac);
				if (old.tr.parentNode)
					old.tr.remove();
				rowMap.delete(mac);
			}
		});

		var cursor = tbody.firstChild;
		desiredNodes.forEach(function(node) {
			if (cursor === node) {
				cursor = cursor.nextSibling;
			} else {
				tbody.insertBefore(node, cursor);
			}
		});
		while (cursor) {
			var next = cursor.nextSibling;
			tbody.removeChild(cursor);
			cursor = next;
		}

		if (deviceDrawer)
			deviceDrawer.sync(allDeviceList);
	}

	function renderClientList() {
		if (!latest)
			return;
		var online = allDeviceList.filter(function(item) { return !item.offline; });
		var known = Array.isArray(latest.clients);
		var visible;
		if (clientsOnly) {
			var offlineKnown = Array.isArray(latest.offline_clients);
			var sourceKnown = clientView.status === 'online' ? known :
				(clientView.status === 'offline' ? offlineKnown : known && offlineKnown);
			var counts = {
				all: known && offlineKnown ? allDeviceList.length : '—',
				online: known ? online.length : '—',
				offline: offlineKnown ? allDeviceList.length - online.length : '—'
			};
			var labels = { all: '全部', online: '在线', offline: '离线' };
			Object.keys(ui.clientTabs).forEach(function(key) {
				var control = ui.clientTabs[key];
				setText(control.firstChild, labels[key] + ' ' + counts[key]);
				control.classList.toggle('is-active', clientView.status === key);
				control.setAttribute('aria-pressed', String(clientView.status === key));
			});
			var page = core.clientPage(allDeviceList, clientView);
			clientView.page = page.page;
			visible = page.items;
			setText(ui.pageSummary, !sourceKnown ? (page.count ? '仅显示已取得的数据' : '客户端数据暂不可用') :
				(page.count ? '第 ' + (page.start + 1) + '–' + (page.start + visible.length) +
					' 台，共 ' + page.count + ' 台' : '共 0 台'));
			if (ui.pageSelect.options.length !== page.pages) {
				ui.pageSelect.replaceChildren();
				for (var i = 1; i <= page.pages; i++) {
					var option = el('option', '', '第 ' + i + ' 页');
					option.value = String(i);
					ui.pageSelect.appendChild(option);
				}
			}
			ui.pageSelect.value = String(page.page);
			ui.pageSelect.disabled = page.pages === 1;
			ui.pagePrev.disabled = page.page === 1;
			ui.pageNext.disabled = page.page === page.pages;
			setText(ui.emptyClientsEl, sourceKnown ? '没有符合条件的客户端' : '客户端数据暂不可用');
		} else {
			var totals = { wired: 0, wifi: 0, unknown: 0 };
			online.forEach(function(item) { totals[core.clientAccess(item.client).kind]++; });
			Object.keys(totals).forEach(function(kind) {
				var value = totals[kind];
				var segment = ui.accessSegments[kind];
				var count = ui.accessCounts[kind];
				segment.hidden = !value;
				segment.style.flexGrow = value;
				count.hidden = !known || kind === 'unknown' && !value;
				setText(count, { wired: '有线', wifi: '无线', unknown: '待识别' }[kind] + ' ' + value + ' 台');
			});
			visible = online.slice(0, DEFAULT_VISIBLE_DEVICES);
			setText(ui.previewTotal, known ? online.length : '—');
			setText(ui.previewCount, visible.length ? '显示 ' + visible.length + ' 台' : '');
			setText(ui.emptyClientsEl, known ? '暂无在线客户端' : '在线状态暂不可用');
		}
		ui.emptyClientsEl.style.display = visible.length ? 'none' : '';
		updateDeviceRows(visible, latest.time);
	}

	function makePortNode(p, isWide) {
		var up = !!p.up;
		var isUsb = p.media === 'usb';
		var slow = !isUsb && up && p.speed > 0 && p.speed <= 100;
		var item = el('div', 'mf-port-item ' + (up ? 'is-up' : 'is-down') + (slow ? ' is-slow' : '') + (isWide ? ' is-wide' : ''));
		var iconBox = el('div', 'mf-port-icon');
		iconBox.appendChild(createPortSvg(p.media));
		if (p.role === 'wan')
			iconBox.appendChild(el('span', 'mf-port-wan-badge', 'W'));
		var label = p.label || p.name;
		var duplexText = p.duplex === 'full' ? '全双工' : (p.duplex === 'half' ? '半双工' : '');
		var speedText = isUsb
			? (up ? (p.usb_gen || '已连接') : '未连接')
			: (isWide && up && p.speed > 0
				? (formatPortSpeed(p.speed, up) + (duplexText ? (' · ' + duplexText) : ''))
				: formatPortSpeed(p.speed, up));
		if (isUsb) {
			item.title = label + ' · ' + (up ? ('已连接 · ' + (p.product || 'USB 设备')) : '未插入设备');
		} else {
			item.title = label + ' (' + p.name + ') · ' + (up ? '已连接' : '未连接') +
				(p.speed > 0 ? (' · ' + p.speed + ' Mbps') : '') +
				(duplexText ? (' · ' + duplexText) : '');
		}
		if (isWide) {
			add(item, [
				iconBox,
				add(el('div', 'mf-port-meta'), [
					el('span', 'mf-port-name', label),
					el('span', 'mf-port-speed', speedText)
				])
			]);
		} else {
			add(item, [
				iconBox,
				el('span', 'mf-port-name', label),
				el('span', 'mf-port-speed', speedText)
			]);
		}
		return item;
	}

	function updatePorts(ports, usbPorts) {
		var signature = JSON.stringify([ports, usbPorts]);
		if (signature === portsSignature)
			return;
		portsSignature = signature;
		var ethList = ports || [];
		var usbList = usbPorts || [];
		var total = ethList.length + usbList.length;
		if (!total) {
			ui.portsCard.style.display = 'none';
			return;
		}
		ui.portsCard.style.display = '';
		var upCnt = ethList.filter(function(p) { return p.up; }).length +
			usbList.filter(function(p) { return p.up; }).length;
		setText(ui.portsActivePill, '已连接 ' + upCnt + ' / ' + total);

		var isWide = total <= 6;
		ui.hwPortsRow.classList.toggle('is-wide', isWide);

		if (isWide) {
			ui.portsDivider.style.display = 'none';
			ui.usbStripEl.style.display = 'none';
			var allNodes = ethList.concat(usbList).map(function(p) { return makePortNode(p, true); });
			ui.ethStripEl.replaceChildren.apply(ui.ethStripEl, allNodes);
		} else {
			ui.ethStripEl.replaceChildren.apply(ui.ethStripEl, ethList.map(function(p) { return makePortNode(p, false); }));
			if (usbList.length) {
				ui.portsDivider.style.display = '';
				ui.usbStripEl.style.display = '';
				ui.usbStripEl.replaceChildren.apply(ui.usbStripEl, usbList.map(function(p) { return makePortNode(p, false); }));
			} else {
				ui.portsDivider.style.display = 'none';
				ui.usbStripEl.style.display = 'none';
			}
		}
	}

	function updateRadios(radios) {
		var signature = JSON.stringify(radios || []);
		if (signature === radiosSignature)
			return;
		radiosSignature = signature;
		var list = radios || [];
		ui.wifiCard.style.display = list.length ? '' : 'none';
		ui.interfacesEmpty.style.display = list.length || ui.portsCard.style.display !== 'none' ? 'none' : '';
		setText(ui.interfacesEmpty, '暂无接口状态');
		if (!list.length)
			return;
		var rows = list.map(function(r) {
			var is5g = r.band === '5 GHz';
			var badge = el('span', 'mf-badge-sm ' + (is5g ? 'info' : 'ok'), is5g ? '5G' : '2.4G');
			var subParts = [];
			if (r.channel != null) subParts.push('信道 ' + r.channel);
			if (r.htmode) subParts.push(formatHtmode(r.htmode));
			var ssidLine = add(el('div', 'mf-wifi-ssid-row'), [
				el('strong', 'mf-wifi-ssid', r.ssid),
				r.encryption ? el('span', 'mf-wifi-enc' + (r.encryption === '无加密' ? ' is-open' : ''), r.encryption) : null
			]);
			var mid = add(el('div', 'mf-wifi-mid'), [
				ssidLine,
				el('span', 'mf-note', subParts.join(' · ') || r.band)
			]);
			var cnt = el('span', 'mf-wifi-cnt', Number.isFinite(r.clients) ? r.clients + ' 台' : '—');
			return add(el('div', 'mf-wifi-row'), [badge, mid, cnt]);
		});
		ui.wifiListEl.replaceChildren.apply(ui.wifiListEl, rows);
	}

	function ingestSamples(s) {
		var wanDev = s.wan && s.wan.device;
		var prev = s._previous || null;
		var changed = prev && (prev.wanDevice !== wanDev || s.uptime < prev.uptime);
		if (changed) {
			samples = [];
			needHistory = true;
		}

		if (s.history && Array.isArray(s.history.wan)) {
			samples = core.mergeHistory(samples, s.history.wan, s.time, 900);
			needHistory = false;
		}

		var point = currentWanRates(s, prev);
		var lastSample = samples[samples.length - 1];
		if (!lastSample || point.time > lastSample.time || (point.time === lastSample.time &&
			(point.rx !== lastSample.rx || point.tx !== lastSample.tx) && point.rx != null))
			samples = core.mergeHistory(samples, [point], s.time, 900);
		return point;
	}

	function resolveDeviceRates(s) {
		var accounting = s.accounting || {};
		if (!accounting.available) {
			deviceBase = null;
			fallbackDeviceRates = {};
			return fallbackDeviceRates;
		}
		var totals = accounting.totals || {};
		var cachedRates = accounting.rates;
		var age = Number.isFinite(accounting.updated) ? s.time - accounting.updated : NaN;
		var maxAge = Math.max(12, Math.min(120, (accounting.interval || 30) * 2));

		if (age >= 0 && age <= maxAge && cachedRates && Object.keys(cachedRates).length > 0)
			return cachedRates;

		var measured = Object.prototype.hasOwnProperty.call(accounting, 'totals_updated');
		var stamp = deviceTotalsTime(accounting, s.time, s.uptime, maxAge);
		if (stamp == null) {
			deviceBase = null;
			fallbackDeviceRates = {};
			return fallbackDeviceRates;
		}
		var nextBase = { stamp: stamp, uptime: s.uptime, source: accounting.source, period: accounting.period,
			measured: measured, totals: totals };
		if (!deviceBase || s.uptime < deviceBase.uptime || stamp < deviceBase.stamp ||
			accounting.source !== deviceBase.source || accounting.period !== deviceBase.period ||
			measured !== deviceBase.measured) {
			deviceBase = nextBase;
			fallbackDeviceRates = {};
		} else if (stamp - deviceBase.stamp >= (measured ? 1 : 30)) {
			var sec = stamp - deviceBase.stamp;
			var prevTotals = deviceBase.totals;
			fallbackDeviceRates = {};
			(s.clients || []).forEach(function(client) {
				var t = totals[client.mac];
				var p = prevTotals[client.mac];
				fallbackDeviceRates[client.mac] = {
					rx: core.delta(t && t.rx, p && p.rx, sec, 120),
					tx: core.delta(t && t.tx, p && p.tx, sec, 120),
					h: []
				};
			});
			deviceBase = nextBase;
		}
		return fallbackDeviceRates;
	}

	function updateClients(s) {
		// Clients (Online & Offline)
		var acc = s.accounting || {};
		var accountingMessage = '';
		if (!acc.available) {
			accountingMessage = '暂未获取单设备流量统计。';
		} else if (acc.partial) {
			var offloadActive = s.features && s.features.offload && s.features.offload.enabled === true;
			if (acc.source === 'conntrack')
				accountingMessage = offloadActive
					? '单设备用量来自内核连接跟踪，流量卸载可能使部分用量漏计。'
					: '单设备用量来自内核连接跟踪，仅统计可见流量。';
			else
				accountingMessage = offloadActive
					? '流量卸载已启用，部分连接和单设备用量可能未计入。'
					: '单设备流量统计可能不完整。';
		}
		var periodLabel = acc.period || '本月';
		setText(ui.periodBtnMonth, periodLabel);
		ui.periodBtnMonth.classList.toggle('is-active', trafficPeriodMode === 'period');
		ui.periodBtnToday.classList.toggle('is-active', trafficPeriodMode === 'today');
		ui.periodBtnMonth.setAttribute('aria-pressed', String(trafficPeriodMode === 'period'));
		ui.periodBtnToday.setAttribute('aria-pressed', String(trafficPeriodMode === 'today'));
		setText(ui.totalColTh, (trafficPeriodMode === 'today' ? '今日' : periodLabel) + '流量');

		var totals = acc.totals || {};
		var todayTotals = acc.today || {};
		var dailyDates = (acc.daily && acc.daily.dates) || [];
		var dailyByMac = (acc.daily && acc.daily.by_mac) || {};
		var deviceRates = resolveDeviceRates(s);

		function wrapClientItem(client, isOff) {
			var t = acc.available ? totals[client.mac] : null;
			var todayT = acc.available ? todayTotals[client.mac] : null;
			var r = isOff || !acc.available ? {} : (deviceRates[client.mac] || {});
			return {
				client: client,
				offline: isOff,
				t: t,
				todayT: todayT,
				nowSec: s.time,
				periodLabel: periodLabel,
				dailyDates: dailyDates,
				dailySeries: dailyByMac[client.mac] || [],
				accountingMessage: accountingMessage,
				connectionDetailAvailable: !s.connections || s.connections.detail_available !== false,
				rx: r.rx,
				tx: r.tx,
				history: r.h || []
			};
		}

		function sorted(list, offline) {
			return (Array.isArray(list) ? list : []).map(function(client) {
				return wrapClientItem(client, offline);
			}).sort(function(a, b) {
				return clientNames.compare(a.client.name || '', b.client.name || '') ||
					String(a.client.mac).localeCompare(String(b.client.mac));
			});
		}
		allDeviceList = sorted(s.clients, false).concat(sorted(s.offline_clients, true));
		renderClientList();
		ui.nlbwNoticeEl.style.display = accountingMessage ? '' : 'none';
		setText(ui.accountingNote, accountingMessage);
	}

	function updateView(s) {
		ensureSkeleton();
		if (!clientsOnly && s !== latest)
			latestRates = ingestSamples(s);
		var rates = latestRates;
		latest = s;

		var modelName = (s.board && s.board.model) || 'OpenWrt';
		setText(ui.modelEl, modelName);
		if (!clientsOnly && s.update)
			maybeCheckUpdate(s.update);

		var wanUp = s.wan.up === true;
		var wanDown = s.wan.up === false;
		ui.hero.classList.toggle('is-down', wanDown);
		ui.hero.classList.toggle('is-unknown', !wanUp && !wanDown);
		ui.hero.classList.toggle('is-stale', snapshotFailed);
		ui.statusDot.classList.toggle('is-up', Number.isFinite(s.uptime));
		ui.statusWanText.parentElement.classList.toggle('is-running', Number.isFinite(s.uptime));
		setText(ui.statusWanText, Number.isFinite(s.uptime) ? '运行中' : '运行状态未知');
		setText(ui.heroTitle, wanUp ? 'WAN 已连接' : (wanDown ? 'WAN 未连接' : 'WAN 状态未知'));
		setText(ui.heroProto, wanUp ? formatWanProto(s.wan.proto) : '—');
		setText(ui.statusUptimeText, Number.isFinite(s.uptime) ? formatUptime(s.uptime) : '—');

		if (errorText) {
			var freshness = snapshotFailed && latest ? '当前显示上一次成功读取的结果。' : '';
			setText(ui.errorEl, errorText + freshness);
			ui.errorEl.style.display = '';
		} else {
			ui.errorEl.style.display = 'none';
		}

		// KPI: Download & Upload with separated numeric/unit typography
		var downP = core.rateParts(rates.rx);
		setText(ui.downNum, downP.num);
		setText(ui.downUnit, downP.unit);

		var upP = core.rateParts(rates.tx);
		setText(ui.upNum, upP.num);
		setText(ui.upUnit, upP.unit);

		// KPI: Connections with progress bar
		var cCount = s.connections && s.connections.count;
		var cMax = s.connections && s.connections.max;
		setText(ui.connNum, Number.isFinite(cCount) ? cCount.toLocaleString() + ' 条' : '—');
		ui.connTrigger.disabled = !!(s.connections && s.connections.detail_available === false);
		ui.connTrigger.title = ui.connTrigger.disabled ? '内核连接明细暂不可用'
			: (Number.isFinite(cCount) && cMax > 0 ? '连接池 ' + cCount.toLocaleString() + ' / ' + cMax.toLocaleString() : '查看实时连接明细');
		updateClients(s);
		if (clientsOnly)
			return;

		// KPI: NAT badge (unified Chinese labels, no hover tooltip)
		var natMap = {
			open: { text: '公网直连', cls: 'ok' },
			'full-cone': { text: 'NAT1 · 全锥形', cls: 'ok' },
			restricted: { text: 'NAT2 · 受限锥形', cls: 'info' },
			'port-restricted': { text: 'NAT3 · 端口受限', cls: 'warn' },
			symmetric: { text: 'NAT4 · 对称形', cls: 'danger' },
			unknown: { text: '无法完整判定', cls: 'muted' }
		};
		var natAge = s.nat && Number.isFinite(s.nat.time) ? s.time - s.nat.time : NaN;
		var natCurrent = s.nat && wanUp && !!s.wan.ip && s.nat.wan_ip === s.wan.ip &&
			s.nat.device === s.wan.device && natAge >= 0 && natAge <= 86400;
		var natInfo;
		if (s.nat_running)
			natInfo = { text: '检测中…', cls: 'info' };
		else if (!wanUp)
			natInfo = { text: '等待 WAN 连接', cls: 'muted' };
		else if (s.nat && !natCurrent)
			natInfo = { text: '请重新检测', cls: 'muted' };
		else if (s.nat && s.nat.type === 'unknown' && (s.nat.error_code === 'helper_unavailable' ||
			(s.nat.error && s.nat.error.indexOf('maofan-stun') >= 0)))
			natInfo = { text: '需在线检测', cls: 'muted' };
		else
			natInfo = natMap[(s.nat || {}).type] || { text: '尚未检测', cls: 'muted' };

		var longNatBadge = natInfo.text.length >= 16;
		ui.natBadge.className = 'mf-badge ' + natInfo.cls + (longNatBadge ? ' is-compact' : '');
		setText(ui.natBadge, natInfo.text);
		var natNote = 'stun6.gou.fan';
		if (natCurrent) {
			var ageMin = Math.floor(natAge / 60);
			var ageText = ageMin < 1 ? '刚刚' : (ageMin < 60 ? (ageMin + ' 分钟前') : (Math.floor(ageMin / 60) + ' 小时前'));
			natNote = 'WAN 口 · ' + ageText;
		}
		setText(ui.natNote, natNote);
		ui.natBtn.disabled = !!s.nat_running || !wanUp;
		ui.natBtn.classList.toggle('is-spinning', !!s.nat_running);

		renderTrafficChart();

		// Hardware ports full-width bar
		updatePorts(s.ports, s.usb_ports);

		// Internet info (PPPoE = green, DHCP/Static = yellow, offline = red)
		var isPppoe = String(s.wan.proto || '').toLowerCase() === 'pppoe';
		ui.wanProtoPill.classList.toggle('is-down', !wanUp);
		ui.wanProtoPill.classList.toggle('is-warn', wanUp && !isPppoe);
		ui.wanProtoDot.classList.toggle('is-up', wanUp);
		setText(ui.wanProtoText, wanUp ? formatWanProto(s.wan.proto) : (wanDown ? '未连接' : '未知'));
		setText(ui.wanIpEl, s.wan.ip);
		setText(ui.pubIpEl, natCurrent ? s.nat.public_ip : '—');
		setText(ui.gwEl, s.wan.gateway);
		var lat = s.wan.gateway_latency_ms;
		if (lat != null && Number.isFinite(lat)) {
			var latText = lat < 1 ? '<1 ms' : (Math.round(lat) + ' ms');
			var latCls = lat <= 15 ? 'ok' : (lat <= 50 ? 'warn' : 'danger');
			ui.gwLatPill.className = 'mf-badge-sm mf-gw-lat-pill ' + latCls;
			setText(ui.gwLatPill, latText);
			ui.gwLatPill.title = '路由器到默认网关 ' + s.wan.gateway + ' 的 ICMP 往返延迟';
		} else {
			ui.gwLatPill.className = 'mf-badge-sm muted mf-gw-lat-pill';
			setText(ui.gwLatPill, wanUp ? '检测中' : '—');
			ui.gwLatPill.title = '等待首次网关延迟探测';
		}
		var dnsList = s.wan.dns || [];
		var dnsKey = dnsList.join(',');
		if (ui.dnsEl.dataset.dnsKey !== dnsKey) {
			ui.dnsEl.dataset.dnsKey = dnsKey;
			if (dnsList.length) {
				ui.dnsEl.replaceChildren.apply(ui.dnsEl, dnsList.map(function(ip) {
					return el('span', 'mf-dns-chip', ip);
				}));
			} else {
				ui.dnsEl.replaceChildren(el('span', 'mf-row-val is-muted', '—'));
			}
		}
		var v6Addr = (s.wan && s.wan.ipv6_addr) || null;
		var v6Prefix = (s.wan && s.wan.ipv6_prefix) || null;
		var v6Primary = v6Addr || v6Prefix || (s.wan && s.wan.ipv6) || null;
		var v6Key = (v6Primary || '') + '|' + (v6Prefix || '');
		if (ui.ipv6El.dataset.v6Key !== v6Key) {
			ui.ipv6El.dataset.v6Key = v6Key;
			if (v6Primary) {
				var addrBtn = el('button', 'mf-ipv6-addr', v6Primary);
				addrBtn.type = 'button';
				addrBtn.title = '点击复制 IPv6 地址';
				addrBtn.onclick = function() {
					core.copyText(v6Primary).then(function(ok) {
						if (!ok) return;
						var orig = v6Primary;
						addrBtn.classList.add('is-copied');
						setText(addrBtn, '已复制 ✓');
						setTimeout(function() {
							addrBtn.classList.remove('is-copied');
							setText(addrBtn, orig);
						}, 1400);
					});
				};
				var nodes = [addrBtn];
				if (v6Prefix && v6Prefix !== v6Primary) {
					var prefBtn = el('button', 'mf-ipv6-prefix', 'PD ' + v6Prefix);
					prefBtn.type = 'button';
					prefBtn.title = '点击复制 IPv6 PD 前缀';
					prefBtn.onclick = function() {
						core.copyText(v6Prefix).then(function(ok) {
							if (!ok) return;
							var origP = 'PD ' + v6Prefix;
							prefBtn.classList.add('is-copied');
							setText(prefBtn, '已复制前缀 ✓');
							setTimeout(function() {
								prefBtn.classList.remove('is-copied');
								setText(prefBtn, origP);
							}, 1400);
						});
					};
					nodes.push(prefBtn);
				}
				ui.ipv6El.replaceChildren.apply(ui.ipv6El, nodes);
			} else {
				ui.ipv6El.replaceChildren(el('span', 'mf-row-val is-muted', '未获取地址'));
			}
		}

		var status = core.ipStatus(s.wan, natCurrent ? s.nat : null, s.time);
		ui.pubIpEl.title = status.text;

		// Router hardware status
		var prev = s._previous || null;
		var cpuVal = core.cpu(s.cpu, prev && prev.cpu);
		if (cpuVal == null && s.cpu_percent != null)
			cpuVal = s.cpu_percent;
		setText(ui.cpuPctEl, cpuVal == null ? '—' : cpuVal.toFixed(0) + '%');
		var activeSegs = cpuVal == null ? 0 : Math.max(cpuVal > 0 ? 1 : 0, Math.round((cpuVal / 100) * ui.cpuSegs.length));
		var cpuTone = cpuVal >= 80 ? 'danger' : (cpuVal >= 60 ? 'warn' : 'down');
		ui.cpuSegs.forEach(function(seg, idx) {
			seg.className = 'mf-cpu-seg' + (idx < activeSegs ? (' is-on tone-' + cpuTone) : '');
		});
		var cpuSpecParts = [];
		if (s.cpu_cores) cpuSpecParts.push(s.cpu_cores + ' 核');
		if (s.cpu_freq_mhz) {
			cpuSpecParts.push(s.cpu_freq_mhz >= 1000
				? (s.cpu_freq_mhz / 1000).toFixed(1) + ' GHz'
				: s.cpu_freq_mhz + ' MHz');
		}
		setText(ui.cpuSpecEl, cpuSpecParts.join(' · ') || '—');

		var memory = s.memory || {};
		var memAvail = memory.available == null ? memory.free : memory.available;
		var memUsedBytes = memory.total && memAvail != null ? Math.max(0, memory.total - memAvail) : null;
		var memPct = (memory.total && memUsedBytes != null) ? (memUsedBytes / memory.total) * 100 : null;
		setText(ui.memPctEl, memPct == null ? '—' : memPct.toFixed(0) + '%');
		ui.memBarFill.style.width = memPct == null ? '0%' : Math.min(100, memPct).toFixed(1) + '%';
		ui.memBarFill.className = 'mf-bar-fill ' + (memPct >= 85 ? 'mf-bar-danger' : (memPct >= 70 ? 'mf-bar-warn' : 'mf-bar-down'));
		setText(ui.memDetailEl, memUsedBytes != null ? (core.bytes(memUsedBytes) + ' / ' + core.bytes(memory.total)) : '—');

		var storage = s.storage;
		var availBytes = storage ? storage.bavail * storage.frsize : null;
		var totalBytes = (storage && storage.btotal) ? storage.btotal * storage.frsize : null;
		var storageLow = availBytes != null && availBytes < 2 * 1048576;
		var usedStoragePct = (totalBytes && availBytes != null)
			? Math.min(100, Math.max(0, ((totalBytes - availBytes) / totalBytes) * 100))
			: null;
		setText(ui.storagePctEl, usedStoragePct != null ? usedStoragePct.toFixed(0) + '%' : '—');
		ui.storageFill.style.width = usedStoragePct != null ? usedStoragePct.toFixed(1) + '%' : '0%';
		ui.storageFill.className = 'mf-bar-fill ' + (storageLow ? 'mf-bar-danger' : (usedStoragePct >= 80 ? 'mf-bar-warn' : 'mf-bar-down'));
		setText(ui.storageValEl, totalBytes != null ? (core.bytes(totalBytes - availBytes) + ' / ' + core.bytes(totalBytes) + (storageLow ? ' · 剩余偏低' : '')) : '—');
		ui.storageValEl.className = 'mf-note mf-hw-right' + (storageLow ? ' is-warn' : '');

		// Two-segment temperature health gauges aligned with CPU/Memory/Storage label column
		var temps = s.temperatures || { cpu: s.temperature, wifi: null, wifi_details: [] };
		var nextTemperatureSignature = JSON.stringify(temps);
		function makeTempGauge(label, val, tip) {
			var lvl = val >= 75 ? 'danger' : (val >= 62 ? 'warn' : 'ok');
			var pct = Math.max(8, Math.min(100, ((val - 20) / 70) * 100));
			var fill = el('div', 'mf-temp-fill');
			fill.style.clipPath = 'inset(0 ' + (100 - pct).toFixed(1) + '% 0 0 round 999px)';
			var gauge = add(el('div', 'mf-temp-gauge tone-' + lvl), [
				add(el('div', 'mf-temp-g-head'), [
					el('span', 'mf-temp-k', label),
					el('strong', 'mf-temp-v', val.toFixed(1) + '℃')
				]),
				add(el('div', 'mf-temp-track'), [fill])
			]);
			if (tip) gauge.title = tip;
			return gauge;
		}
		if (nextTemperatureSignature !== temperatureSignature) {
			temperatureSignature = nextTemperatureSignature;
			var tempNodes = [];
			if (Number.isFinite(temps.cpu))
				tempNodes.push(makeTempGauge('CPU', temps.cpu, 'CPU 传感器温度'));
			if (Number.isFinite(temps.wifi)) {
				var wTip = (temps.wifi_details || []).map(function(d) {
					return d.band + ': ' + d.temp + '℃';
				}).join(' · ');
				tempNodes.push(makeTempGauge('Wi-Fi', temps.wifi, (wTip ? (wTip + ' · ') : '') + '无线射频芯片温度'));
			}
			if (!tempNodes.length)
				tempNodes.push(el('span', 'mf-note', '此设备未提供温度'));
			ui.tempGrid.classList.toggle('is-single', tempNodes.length <= 1);
			ui.tempGrid.replaceChildren.apply(ui.tempGrid, tempNodes);
		}

		// 3-column Acceleration, Congestion Control & FullCone status tiles (hw=green, sw/sfe=yellow, off=dashed gray)
		var feat = s.features || {};
		function makeFeatTile(title, valueText, stateCls, tip) {
			var tile = add(el('div', 'mf-feat-tile ' + stateCls), [
				el('span', 'mf-feat-k', title),
				add(el('div', 'mf-feat-v-row'), [
					el('i', 'mf-feat-dot'),
					el('span', 'mf-feat-v', valueText)
				])
			]);
			if (tip) tile.title = tip;
			return tile;
		}
		var off = feat.offload || {};
		var offLabelMap = { hw: '硬件加速', sfe: 'SFE 加速', sw: '软件卸载' };
		var offText = off.enabled ? (offLabelMap[off.mode] || off.label || '已开启') : '已关闭';
		var offCls = !off.enabled ? 'is-off' : (off.mode === 'hw' ? 'is-on' : 'is-warn');
		if (off.mode === 'unknown') {
			offText = '状态未知';
			offCls = 'is-warn';
		}
		var cca = feat.congestion || {};
		var ccaAlgo = cca.algo ? String(cca.algo).toUpperCase() : '未检测';
		var ccaText = cca.enabled ? (ccaAlgo + ' 加速') : (ccaAlgo + ' 默认');
		var fc = feat.fullcone || {};
		var fcOn = !!fc.enabled;

		var nextFeaturesSignature = JSON.stringify(feat);
		if (nextFeaturesSignature !== featuresSignature) {
			featuresSignature = nextFeaturesSignature;
			ui.featuresWrap.replaceChildren(
				makeFeatTile('流量加速', feat.offload ? offText : '状态未知', offCls, off.label),
				makeFeatTile('拥塞控制', cca.algo ? ccaText : '状态未知', cca.enabled ? 'is-on' : 'is-off'),
				makeFeatTile('FullCone NAT', feat.fullcone ? (fcOn ? '已开启' : '已关闭') : '状态未知', fcOn ? 'is-on' : 'is-off')
			);
			ui.featuresWrap.style.display = '';
		}

		updateRadios(s.radios);
	}

	function schedule(ms) {
		clearTimeout(timer);
		if (stopped || document.hidden || (connModal && connModal.isOpen()))
			return;
		if (busy) {
			pendingDelay = pendingDelay == null ? ms : Math.min(pendingDelay, ms);
			return;
		}
		timer = setTimeout(tick, ms);
	}

	async function tick() {
		if (stopped || busy || document.hidden || (connModal && connModal.isOpen()))
			return;
		busy = true;
		try {
			var askHistory = needHistory;
			var s = await api.snapshot(askHistory);
			if (stopped || document.hidden || (connModal && connModal.isOpen()))
				return;
			if (!s || !s.board || !s.wan || !Number.isFinite(s.time))
				throw Error('数据接口不可用');
			errorText = '';
			snapshotFailed = false;
			s._previous = last;
			updateView(s);
			last = { uptime: s.uptime, counters: s.counters, cpu: s.cpu, wanDevice: s.wan.device, wanUp: s.wan.up === true };
			lastTickTime = Math.floor(Date.now() / 1000);
			consecutiveFailures = 0;
		} catch (e) {
			if (stopped || document.hidden || (connModal && connModal.isOpen()))
				return;
			var interrupted = e && (e.name === 'AbortError' || e.message === 'XHR request aborted by browser');
			if (interrupted && consecutiveFailures === 0) {
				consecutiveFailures = 1;
				schedule(200);
				return;
			}
			errorText = '暂时无法读取路由器数据，正在重试。';
			snapshotFailed = true;
			consecutiveFailures = Math.min(consecutiveFailures + 1, 5);
			if (ui) {
				ui.hero.classList.add('is-stale');
				setText(ui.statusWanText, '状态待更新');
				setText(ui.errorEl, errorText + (latest ? '当前显示上一次成功读取的结果。' : ''));
				ui.errorEl.style.display = '';
			} else {
				root.replaceChildren(el('div', 'mf-notice warn', errorText));
			}
		} finally {
			busy = false;
			var backoff = Math.min(30000, 3000 * Math.pow(2, Math.max(0, consecutiveFailures - 1)));
			var nextDelay = pendingDelay == null ? backoff : pendingDelay;
			pendingDelay = null;
			schedule(nextDelay);
		}
	}

	ensureSkeleton();
	renderTrafficChart();
	tick();
	return cleanup;
}

return baseclass.extend({ mount: mount });
