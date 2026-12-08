'use strict';

import * as fs from 'fs';
import { canon_ip } from './iputil.uc';

function recent_timestamp(now, sampled, max_age) {
	let kind = type(sampled);
	if (kind != 'int' && kind != 'double')
		return false;
	let age = now - sampled;
	return age >= 0 && age <= max_age;
}

function history_interval(cache) {
	let interval = cache?.interval ?? 3;
	return interval >= 1 && interval <= 30 ? interval : 3;
}

function history_is_current(cache, iface, device, now, uptime) {
	if (type(cache) != 'object' || cache.wan != iface || cache.device != device)
		return false;
	let max_age = max(30, history_interval(cache) * 10);
	return recent_timestamp(now, cache.updated, max_age) &&
		(uptime == null || cache.uptime == null || recent_timestamp(uptime, cache.uptime, max_age));
}

function wan_counter_delta(before, after, max_age) {
	if (!before || !after || before.dev != after.dev || before.mono == null || after.mono == null ||
	    before.rx == null || before.tx == null || after.rx == null || after.tx == null)
		return null;
	let elapsed = after.mono - before.mono;
	if (elapsed <= 0 || elapsed > max_age || after.rx < before.rx || after.tx < before.tx)
		return null;
	return { rx: after.rx - before.rx, tx: after.tx - before.tx, elapsed };
}

// Count each flow once per verified LAN MAC, across its observed IPv4 and IPv6 addresses.
function read_client_connections(addresses) {
	let conntrack = fs.open('/proc/net/nf_conntrack', 'r');
	if (conntrack == null)
		return null;
	let devices = {};
	let active_ipv4 = {};
	for (let mac in values(addresses))
		devices[mac] = 0;
	for (let line = conntrack.read('line'); length(line); line = conntrack.read('line')) {
		let m = match(line, /\bsrc=([0-9a-fA-F:.]+)\s+dst=([0-9a-fA-F:.]+)/);
		if (!m)
			continue;
		let src = canon_ip(m[1]);
		let dst = canon_ip(m[2]);
		let src_mac = addresses[src];
		let dst_mac = addresses[dst];
		if (src_mac) {
			devices[src_mac]++;
			if (index(src, ':') < 0)
				active_ipv4[src] = true;
		}
		if (dst_mac) {
			if (dst_mac != src_mac)
				devices[dst_mac]++;
			if (index(dst, ':') < 0)
				active_ipv4[dst] = true;
		}
	}
	conntrack.close();
	return { devices, active_ipv4 };
}

function read_counter(path) {
	let raw = trim(fs.readfile(path) ?? '');
	return match(raw, /^\d+$/) ? +raw : null;
}

function read_monotonic_uptime() {
	let raw = fs.readfile('/proc/uptime');
	let groups = raw ? match(raw, /^([0-9]+(\.[0-9]+)?) /) : null;
	return groups ? +groups[1] : null;
}

function traffic_count(value) {
	let kind = type(value);
	if (kind == 'int' || kind == 'double')
		return value >= 0 ? value : null;
	return kind == 'string' && match(value, /^\d+$/) ? +value : null;
}

function parse_nlbw_totals(usage) {
	if (type(usage?.columns) != 'array' || type(usage?.data) != 'array')
		return null;
	let cols = {};
	for (let i, k in usage.columns)
		cols[k] = +i;
	if (cols.mac == null || cols.rx_bytes == null || cols.tx_bytes == null)
		return null;
	let totals = {};
	for (let row in usage.data) {
		if (type(row) != 'array' || type(row[cols.mac]) != 'string')
			continue;
		let mac = lc(row[cols.mac]);
		let rx = traffic_count(row[cols.rx_bytes]);
		let tx = traffic_count(row[cols.tx_bytes]);
		if (!match(mac, /^[0-9a-f]{2}(:[0-9a-f]{2}){5}$/) || mac == '00:00:00:00:00:00' || rx == null || tx == null)
			continue;
		let total = totals[mac] ?? { rx: 0, tx: 0 };
		total.rx += rx;
		total.tx += tx;
		totals[mac] = total;
	}
	return totals;
}

export { recent_timestamp, history_interval, history_is_current, wan_counter_delta, read_client_connections,
	read_counter, read_monotonic_uptime, traffic_count, parse_nlbw_totals };
