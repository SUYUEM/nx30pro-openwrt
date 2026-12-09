(function() {
	'use strict';

	var root = document.documentElement;
	var modeWrap = document.getElementById('mf-theme-toggle');
	var collapseBtn = document.getElementById('mf-sidebar-toggle');
	var nav = document.getElementById('topmenu');
	var mobile = document.getElementById('mf-menu-toggle');
	var sysDarkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
	var modeButtons = modeWrap ? Array.from(modeWrap.querySelectorAll('[data-mode]')) : [];

	function getSysDark() {
		return !!(sysDarkQuery && sysDarkQuery.matches);
	}

	function normalizeMode(m) {
		return (m === 'light' || m === 'dark') ? m : 'auto';
	}

	var curMode = 'auto';
	try {
		curMode = normalizeMode(localStorage.getItem('maofan-mode'));
	} catch (e) {}

	function applyMode(mode) {
		curMode = normalizeMode(mode);
		var isDark = curMode === 'dark' ? true : (curMode === 'light' ? false : getSysDark());
		root.setAttribute('data-darkmode', String(isDark));
		root.setAttribute('data-theme-mode', curMode);
		modeButtons.forEach(function(btn) {
			var active = btn.dataset.mode === curMode;
			btn.classList.toggle('is-active', active);
			btn.setAttribute('aria-pressed', String(active));
		});
	}

	applyMode(curMode);

	if (sysDarkQuery) {
		var onSysChange = function() {
			if (curMode === 'auto')
				applyMode('auto');
		};
		if (sysDarkQuery.addEventListener)
			sysDarkQuery.addEventListener('change', onSysChange);
		else if (sysDarkQuery.addListener)
			sysDarkQuery.addListener(onSysChange);
	}

	if (modeWrap) {
		modeWrap.addEventListener('click', function(ev) {
			var button = ev.target.closest('[data-mode]');
			if (!button)
				return;
			applyMode(button.dataset.mode);
			try { localStorage.setItem('maofan-mode', curMode); } catch (e) {}
		});
	}

	var content = document.getElementById('maincontent');
	if (content && document.body.dataset.page !== 'admin-dashboard' && document.body.dataset.page !== 'admin-clients') {
		var flags = new WeakMap();
		var upnpFlag = null;
		var upnpNotice = null;

		function syncFlag(input) {
			var flag = flags.get(input);
			if (!flag)
				return;

			var state = input.matches(':disabled') ? 'unavailable' :
				(input.checked !== flag.initial ? 'changed' : (input.checked ? 'on' : 'off'));
			var configured = flag.upnpOption ? '配置开启' : '已开启';
			var text = { unavailable: '不可用', changed: '待保存', on: configured, off: '已关闭' }[state];
			flag.wrapper.dataset.nxFlagState = state;
			if (flag.status.textContent !== text)
				flag.status.textContent = text;

			if (input === upnpFlag && upnpNotice) {
				upnpNotice.hidden = flag.initial && input.checked;
				var notice = input.checked !== flag.initial ?
					'服务开关有更改，保存并应用后生效。' :
					'服务未启用。协议选项可单独配置，启用服务后生效。';
				if (upnpNotice.textContent !== notice)
					upnpNotice.textContent = notice;
			}
		}

		function decorateSetting(row) {
			var label = row.querySelector(':scope > label.cbi-value-title');
			var field = row.querySelector(':scope > .cbi-value-field');
			if (!label || !field)
				return;

			var items = Array.from(field.children).filter(function(child) {
				return !child.matches('.cbi-value-description, input[type="hidden"]');
			});
			if (items.length !== 1)
				return;

			var control = items[0];
			if (!control.matches('.cbi-checkbox, .cbi-dropdown:not(.btn), .cbi-select, select, input[type="text"], input[type="number"], input[type="password"]'))
				return;

			row.classList.add('nx-setting-row');
			control.classList.add('nx-setting-control');
			var input = control.querySelector(':scope > input[type="checkbox"]');
			if (!input)
				return;
			if (flags.has(input)) {
				syncFlag(input);
				return;
			}

			row.classList.add('nx-setting-flag');
			if (input.id && !input.hasAttribute('aria-label') && !input.hasAttribute('aria-labelledby')) {
				label.id = label.id || input.id + '-title';
				input.setAttribute('aria-labelledby', label.id);
			}
			var help = field.querySelector(':scope > .cbi-value-description');
			if (help && input.id && !input.hasAttribute('aria-describedby')) {
				help.id = help.id || input.id + '-help';
				input.setAttribute('aria-describedby', help.id);
			}

			var status = document.createElement('span');
			status.className = 'nx-flag-label';
			status.setAttribute('aria-hidden', 'true');
			control.insertBefore(status, input);
			var upnp = row.id.indexOf('cbi-upnpd-config-') === 0 || !!row.closest('#cbi-upnpd');
			if (upnp && row.dataset.name === 'enabled') {
				if (upnpNotice)
					upnpNotice.remove();
				upnpFlag = input;
				upnpNotice = document.createElement('p');
				upnpNotice.className = 'nx-upnp-notice';
				upnpNotice.setAttribute('role', 'status');
				row.before(upnpNotice);
			}
			flags.set(input, {
				initial: input.checked,
				wrapper: control,
				status: status,
				upnpOption: upnp && row.dataset.name !== 'enabled'
			});
			syncFlag(input);
		}

		function decorateSettings(node) {
			if (node.nodeType !== 1)
				return;
			var row = node.closest('.cbi-value');
			if (row)
				decorateSetting(row);
			node.querySelectorAll('.cbi-value').forEach(decorateSetting);
		}

		content.addEventListener('change', function(event) {
			syncFlag(event.target);
		});
		content.addEventListener('reset', function(event) {
			requestAnimationFrame(function() { decorateSettings(event.target); });
		});
		decorateSettings(content);
		new MutationObserver(function(records) {
			records.forEach(function(record) {
				if (record.type === 'attributes')
					decorateSettings(record.target);
				else
					record.addedNodes.forEach(decorateSettings);
			});
		}).observe(content, { childList: true, subtree: true, attributes: true, attributeFilter: [ 'disabled' ] });
	}

	if (!nav)
		return;

	// Clear stale LuCI menu cache on upgrade.
	var THEME_VER = 'nx7';
	try {
		if (localStorage.getItem('maofan-menu-ver') !== THEME_VER) {
			sessionStorage.removeItem('luci-session-store');
			localStorage.setItem('maofan-menu-ver', THEME_VER);
		}
	} catch (e) {}

	function isCollapsed() {
		return root.getAttribute('data-sidebar') === 'collapsed';
	}

	function applySidebar(collapsed) {
		if (collapsed)
			root.setAttribute('data-sidebar', 'collapsed');
		else
			root.removeAttribute('data-sidebar');
		if (collapseBtn) {
			collapseBtn.setAttribute('aria-expanded', String(!collapsed));
			collapseBtn.title = collapsed ? '展开侧边栏' : '折叠侧边栏';
			collapseBtn.setAttribute('aria-label', collapseBtn.title);
		}
	}

	var initCollapsed = false;
	try {
		initCollapsed = localStorage.getItem('maofan-sidebar') === 'collapsed';
	} catch (e) {}
	applySidebar(initCollapsed);

	if (collapseBtn) {
		collapseBtn.addEventListener('click', function() {
			var next = !isCollapsed();
			applySidebar(next);
			try {
				localStorage.setItem('maofan-sidebar', next ? 'collapsed' : 'expanded');
			} catch (e) {}
		});
	}

	var desktopQuery = window.matchMedia ? window.matchMedia('(min-width: 801px)') : null;
	function isDesktop() {
		return desktopQuery ? desktopQuery.matches : window.innerWidth > 800;
	}
	var currentPath = new URL(document.body.dataset.nxPageUrl || location.href, location.href).pathname.replace(/\/+$/, '');

	var icons = {
		home: 'M5 3h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm10 0h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM5 13h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2zm10 0h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z',
		clients: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20a7.5 7.5 0 0 1 15 0',
		status: 'M3 12h4l3-7 4 14 3-7h4',
		system: 'M4 6h5m4 0h7M4 12h10m4 0h2M4 18h2m4 0h10M9 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m5 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0m-8 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
		services: 'M12 3 3 8l9 5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
		network: 'M9 3h6v6H9zM3 15h6v6H3zM15 15h6v6h-6zM12 9v3M6 15v-3h12v3',
		nas: 'M4 3h16v18H4zM4 9h16M4 15h16M8 6h.1M8 12h.1M8 18h.1',
		vpn: 'M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM9 12l2 2 4-4',
		store: 'M3 8h18l-2 5H5zM5 13v8h14v-8M7 3h10l4 5',
		logout: 'M9 4H4v16h5M10 12h11M17 8l4 4-4 4',
		generic: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'
	};

	function direct(li, tag) {
		return Array.from(li.children).find(function(n) { return n.tagName === tag; });
	}

	function createIcon(path) {
		var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		svg.setAttribute('viewBox', '0 0 24 24');
		svg.setAttribute('aria-hidden', 'true');
		svg.setAttribute('class', 'mf-nav-icon');
		var p = document.createElementNS(svg.namespaceURI, 'path');
		p.setAttribute('d', path);
		svg.appendChild(p);
		return svg;
	}

	function identify(a) {
		var href = a.getAttribute('href') || '';
		var label = a.textContent.trim();
		if (label === '退出' || /logout/.test(href))
			return 'logout';
		if (/\/admin\/clients(?:\/|$)/.test(href))
			return 'clients';
		if (/maofan|dashboard/.test(href))
			return 'home';
		return ['status', 'system', 'services', 'network', 'nas', 'vpn', 'store'].find(function(k) {
			return href.indexOf('/' + k) !== -1;
		}) || ({
			状态: 'status',
			系统: 'system',
			服务: 'services',
			网络: 'network',
			NAS: 'nas',
			VPN: 'vpn',
			iStore: 'store'
		}[label]) || 'generic';
	}

	function identifyLabel(a, label) {
		return ({
			总览: 'home',
			主页: 'home',
			客户端: 'clients',
			状态: 'status',
			系统: 'system',
			服务: 'services',
			网络: 'network',
			NAS: 'nas',
			VPN: 'vpn',
			iStore: 'store',
			退出: 'logout'
		}[label]) || identify(a);
	}

	function currentLocation(a) {
		var href = a.getAttribute('href');
		if (!href || href === '#')
			return;
		var target = new URL(href, location.href).pathname.replace(/\/+$/, '');
		if (target === currentPath)
			return 'page';
		if (target && currentPath.indexOf(target + '/') === 0)
			return 'location';
	}

	function decorate() {
		Array.from(nav.querySelectorAll('li')).forEach(function(li, index) {
			var a = direct(li, 'A');
			var list = direct(li, 'UL');
			if (!a || a.dataset.mfNav)
				return;
			a.dataset.mfNav = '1';
			var label = a.textContent.replace(/&darr;|↓/g, '').trim();
			a.textContent = '';
			if (li.parentElement === nav) {
				var kind = identifyLabel(a, label);
				a.appendChild(createIcon(icons[kind] || icons.generic));
				li.classList.toggle('nx-nav-logout', kind === 'logout');
				if (label) {
					a.setAttribute('title', label);
					a.setAttribute('aria-label', label);
				}
			}
			var text = document.createElement('span');
			text.className = 'mf-nav-label';
			text.textContent = label;
			a.appendChild(text);
			if (list) {
				li.classList.add('mf-branch');
				list.id = list.id || ('mf-submenu-' + index);
				a.setAttribute('role', 'button');
				a.setAttribute('aria-controls', list.id);
				var arrow = document.createElement('span');
				arrow.className = 'mf-nav-chevron';
				arrow.textContent = '›';
				arrow.setAttribute('aria-hidden', 'true');
				a.appendChild(arrow);
				var current = Array.from(list.querySelectorAll('a[href]')).some(currentLocation);
				li.classList.toggle('mf-open', current);
				a.setAttribute('aria-expanded', String(current));
			} else {
				var currentType = currentLocation(a);
				if (currentType) {
					li.classList.add('mf-current');
					a.setAttribute('aria-current', currentType);
				}
			}
		});
	}

	nav.addEventListener('click', function(event) {
		var a = event.target.closest('a');
		if (!a || !nav.contains(a))
			return;
		var li = a.parentElement;
		if (!li.classList.contains('mf-branch'))
			return;
		event.preventDefault();
		event.stopImmediatePropagation();
		if (isCollapsed() && isDesktop()) {
			applySidebar(false);
			try { localStorage.setItem('maofan-sidebar', 'expanded'); } catch (e) {}
			Array.from(li.parentElement.children).forEach(function(sibling) {
				if (sibling !== li) {
					sibling.classList.remove('mf-open');
					var link = direct(sibling, 'A');
					if (link && sibling.classList.contains('mf-branch'))
						link.setAttribute('aria-expanded', 'false');
				}
			});
			li.classList.add('mf-open');
			a.setAttribute('aria-expanded', 'true');
			return;
		}
		var open = !li.classList.contains('mf-open');
		Array.from(li.parentElement.children).forEach(function(sibling) {
			if (sibling !== li) {
				sibling.classList.remove('mf-open');
				var link = direct(sibling, 'A');
				if (link && sibling.classList.contains('mf-branch'))
					link.setAttribute('aria-expanded', 'false');
			}
		});
		li.classList.toggle('mf-open', open);
		a.setAttribute('aria-expanded', String(open));
	}, true);

	nav.parentElement.addEventListener('keydown', function(event) {
		if (event.key === ' ' && event.target.getAttribute('role') === 'button') {
			event.preventDefault();
			event.target.click();
		}
		if (event.key === 'Escape') {
			if (mobile && root.getAttribute('data-nx-menu') === 'open') {
				setMobileMenu(false);
				mobile.focus();
				return;
			}
			var li = event.target.closest('.mf-branch');
			if (li) {
				li.classList.remove('mf-open');
				var trigger = direct(li, 'A');
				if (trigger) {
					trigger.setAttribute('aria-expanded', 'false');
					trigger.focus();
				}
			}
		}
	});

	function setMobileMenu(open) {
		if (open)
			root.setAttribute('data-nx-menu', 'open');
		else
			root.removeAttribute('data-nx-menu');
		mobile.setAttribute('aria-expanded', String(open));
		mobile.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
	}

	if (mobile) {
		mobile.onclick = function() {
			setMobileMenu(root.getAttribute('data-nx-menu') !== 'open');
		};
		if (desktopQuery) {
			var closeOnDesktop = function(event) {
				if (event.matches)
					setMobileMenu(false);
			};
			if (desktopQuery.addEventListener)
				desktopQuery.addEventListener('change', closeOnDesktop);
			else if (desktopQuery.addListener)
				desktopQuery.addListener(closeOnDesktop);
		}
	}

	decorate();
	var observer = new MutationObserver(function() {
		decorate();
		observer.takeRecords();
	});
	observer.observe(nav, { childList: true, subtree: true });
})();
