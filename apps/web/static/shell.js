// One numeric date style across the app: 2026-11-17 15:19 in the saved time zone.
window.LocalBrainTime = (() => {
  const formatters = new Map();
  function stamp(value, {year = true, date = true, time = true, seconds = false, timeZone} = {}) {
    const moment = value instanceof Date ? value : new Date(value);
    if (value === null || value === undefined || value === '' || Number.isNaN(moment.getTime())) return '';
    const zone = timeZone || document.body?.dataset.timezone || undefined;
    if (!formatters.has(zone || '')) {
      formatters.set(zone || '', new Intl.DateTimeFormat('en-CA', {timeZone: zone, year: 'numeric', month: '2-digit',
        day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'}));
    }
    const part = Object.fromEntries(formatters.get(zone || '').formatToParts(moment).map(item => [item.type, item.value]));
    const day = date ? (year ? part.year + '-' : '') + part.month + '-' + part.day : '';
    const clock = time ? part.hour + ':' + part.minute + (seconds ? ':' + part.second : '') : '';
    return [day, clock].filter(Boolean).join(' ');
  }
  return {stamp};
})();

// Shared toolbar presentation. Native window chrome and web pages use one DOM.
(() => {
  const root = document.documentElement;
  const storageKey = 'localbrain:sidebar:1';
  if (window.__LOCALBRAIN_NATIVE_TITLEBAR__ === true) root.classList.add('native-window-toolbar');
  const restoreSidebar = () => {
    try {root.classList.toggle('sidebar-collapsed', sessionStorage.getItem(storageKey) === 'collapsed');}
    catch (_) { /* Sidebar controls remain usable without browser storage. */ }
  };
  restoreSidebar();

  function bind() {
    const sidebar = document.getElementById('app-sidebar');
    const toggle = document.querySelector('[data-sidebar-toggle]');
    if (!sidebar || !toggle) return;
    const mac = /Mac|iPhone|iPad/.test(navigator.platform);
    const searchHint = mac ? '⌘K' : 'Ctrl+K';
    const shortcut = (control, keys, accessible) => {
      if (!control) return;
      control.setAttribute('aria-keyshortcuts', accessible);
      control.dataset.shortcutKeys = JSON.stringify(keys);
    };
    shortcut(document.querySelector('[data-app-back]'), mac ? ['⌘', '['] : ['Alt', '←'], mac ? 'Meta+[' : 'Alt+ArrowLeft');
    shortcut(document.querySelector('[data-app-forward]'), mac ? ['⌘', ']'] : ['Alt', '→'], mac ? 'Meta+]' : 'Alt+ArrowRight');
    toggle.setAttribute('aria-keyshortcuts', mac ? 'Meta+Shift+S' : 'Control+Shift+S');
    const input = document.getElementById('global-query');
    const search = document.querySelector('.search-link');
    const badge = document.querySelector('[data-search-shortcut]');
    if (badge) {badge.textContent = searchHint; badge.hidden = false;}
    if (input) {
      input.setAttribute('aria-keyshortcuts', mac ? 'Meta+K' : 'Control+K');
    }
    const settings = document.querySelector('.settings-gear');
    if (settings) settings.dataset.shortcutKeys = JSON.stringify(mac ? ['⌘', ','] : ['Ctrl', ',']);
    if (search) {
      if (!input) search.setAttribute('aria-keyshortcuts', mac ? 'Meta+K' : 'Control+K');
    }

    const updateSidebar = () => {
      const expanded = !root.classList.contains('sidebar-collapsed');
      toggle.setAttribute('aria-expanded', String(expanded));
      toggle.setAttribute('aria-label', expanded ? 'Collapse sidebar' : 'Expand sidebar');
      toggle.dataset.shellTooltip = toggle.getAttribute('aria-label');
      toggle.dataset.shortcutKeys = JSON.stringify(mac ? ['⌘', '⇧', 'S'] : ['Ctrl', 'Shift', 'S']);
    };
    // Narrow navigation scrolls horizontally; keep the current destination in view.
    const nav = sidebar.querySelector('.lnb-nav');
    const revealCurrent = () => {
      const current = nav?.querySelector('[aria-current="page"]');
      if (!current || nav.scrollWidth <= nav.clientWidth) return;
      const outer = nav.getBoundingClientRect();
      const item = current.getBoundingClientRect();
      if (item.left < outer.left || item.right > outer.right) nav.scrollLeft += item.left - outer.left;
    };
    revealCurrent();
    document.fonts?.ready.then(revealCurrent);
    window.addEventListener('resize', revealCurrent);
    const blocked = () => document.querySelector('.workspace-header')?.closest('[inert]')
      || document.querySelector('dialog[open], [aria-modal="true"]') !== null;
    toggle.disabled = false;
    updateSidebar();
    window.addEventListener('pageshow', event => {
      if (!event.persisted) return;
      restoreSidebar();
      updateSidebar();
      window.dispatchEvent(new Event('resize'));
    });
    toggle.addEventListener('click', () => {
      if (blocked()) return;
      const collapsed = root.classList.toggle('sidebar-collapsed');
      try {sessionStorage.setItem(storageKey, collapsed ? 'collapsed' : 'expanded');} catch (_) {}
      updateSidebar();
      window.dispatchEvent(new Event('resize'));
    });

    document.addEventListener('keydown', event => {
      if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
      if (event.target instanceof Element && event.target.closest('[data-terminal-input]')) return;
      const key = event.key.toLowerCase();
      const modifier = mac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
      let command;
      if (modifier && !event.altKey) {
        if (!event.shiftKey && key === 'k') command = 'search';
        if (event.shiftKey && key === 's') command = 'sidebar';
        if (mac && !event.shiftKey && key === '[') command = 'back';
        if (mac && !event.shiftKey && key === ']') command = 'forward';
      }
      if (!mac && event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
        if (key === 'arrowleft') command = 'back';
        if (key === 'arrowright') command = 'forward';
      }
      if (!command) return;
      event.preventDefault();
      if (blocked()) return;
      // Window commands take precedence over a focused view's plain arrow keys.
      event.stopPropagation();
      if (command === 'sidebar') toggle.click();
      else if (command === 'search') {
        if (input) {input.focus(); input.select();}
        else search?.click();
      } else document.querySelector(command === 'back' ? '[data-app-back]' : '[data-app-forward]')?.click();
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind, {once: true});
  else bind();
})();
