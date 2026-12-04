'use strict';
import * as fs from 'fs';

const OUT_PATH = '/tmp/maofan-wallpapers.json';
const TMP_PATH = '/tmp/maofan-wallpapers.json.new';
const BING_API = 'https://cn.bing.com/HPImageArchive.aspx?format=js&idx=0&n=8&mkt=zh-CN';

function fetch_text(url) {
	let cmd = "/usr/bin/curl -fsSL --proto '=https' --max-time 4 '" + url + "' 2>/dev/null";
	let p = fs.popen(cmd, 'r');
	if (!p)
		return null;
	let raw = p.read('all');
	p.close();
	return raw;
}

let raw = fetch_text(BING_API);
if (!raw || !length(trim(raw)))
	exit(1);

let parsed = null;
try {
	parsed = json(raw);
} catch (e) {}

if (type(parsed?.images) != 'array' || !length(parsed.images))
	exit(1);

let items = [];
for (let img in parsed.images) {
	if (type(img?.url) != 'string' || !length(img.url))
		continue;
	let u = img.url;
	if (substr(u, 0, 2) == '//')
		continue;
	if (substr(u, 0, 1) == '/')
		u = 'https://cn.bing.com' + u;
	if (!match(u, /^https:\/\/cn\.bing\.com\//))
		continue;
	let title = (type(img.title) == 'string' && length(trim(img.title))) ? trim(img.title) : '';
	push(items, { url: u, title: title });
}

if (!length(items))
	exit(1);

let payload = {
	updated: time(),
	source: 'bing',
	items: items
};

if (fs.writefile(TMP_PATH, sprintf('%J', payload))) {
	fs.rename(TMP_PATH, OUT_PATH);
	exit(0);
}
exit(1);
