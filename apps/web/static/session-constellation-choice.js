// Select-only combobox for the Space toolbar and the scrolling Adjust pane.
// DOM focus stays on the trigger. Exploring the options must not move the map.
export function spaceChoice(dialog, key, name, items, pane) {
  const element = document.createElement('div');
  element.className = 'constellation-choice';
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.dataset.tune = key;
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-label', name);
  trigger.setAttribute('aria-expanded', 'false');
  const list = document.createElement('div');
  list.hidden = true;
  list.id = 'constellation-options-' + key;
  list.setAttribute('role', 'listbox');
  list.setAttribute('aria-label', name);
  trigger.setAttribute('aria-controls', list.id);
  element.append(trigger, list);

  let active = 0, typed = '', typedAt = 0;
  const options = Object.entries(items).map(([value, text], index) => {
    const option = document.createElement('div');
    option.id = list.id + '-' + value;
    option.dataset.value = value;
    option.setAttribute('role', 'option');
    option.textContent = text;
    option.addEventListener('pointermove', event => {
      if (event.pointerType === 'mouse' && active !== index) highlight(index);
    });
    option.addEventListener('click', () => choose(index));
    list.append(option);
    return option;
  });

  function sync(value) {
    trigger.value = value;
    trigger.textContent = items[value];
    for (const option of options) option.setAttribute('aria-selected', String(option.dataset.value === value));
  }
  function highlight(index) {
    active = Math.max(0, Math.min(index, options.length - 1));
    options.forEach((option, i) => option.toggleAttribute('data-active', i === active));
    const option = options[active];
    trigger.setAttribute('aria-activedescendant', option.id);
    if (option.offsetTop < list.scrollTop) list.scrollTop = option.offsetTop;
    const bottom = option.offsetTop + option.offsetHeight;
    if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
  }
  function close() {
    list.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
    typed = '';
    dialog.removeEventListener('pointerdown', outside, true);
    window.removeEventListener('resize', close);
  }
  function outside(event) {
    if (!element.contains(event.target)) close();
  }
  function open() {
    if (!list.hidden) return;
    list.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    if (pane) {
      // Keep the trigger and the menu together. Only Adjust may scroll to
      // make room. On a short screen the options scroll inside their list.
      const button = trigger.getBoundingClientRect();
      const gap = list.getBoundingClientRect().top - button.bottom;
      list.style.maxHeight = Math.max(0, pane.clientHeight - button.height - gap * 3) + 'px';
      const overflow = list.getBoundingClientRect().bottom - pane.getBoundingClientRect().bottom + gap;
      if (overflow > 0) pane.scrollTop += overflow;
    }
    highlight(options.findIndex(option => option.dataset.value === trigger.value));
    dialog.addEventListener('pointerdown', outside, true);
    window.addEventListener('resize', close);
  }
  function choose(index) {
    const value = options[index].dataset.value;
    close();
    if (trigger.value === value) return;
    sync(value);
    trigger.dispatchEvent(new Event('input', { bubbles: true }));
  }
  dialog.addEventListener('close', close);
  trigger.addEventListener('blur', close);
  list.addEventListener('pointerdown', event => event.preventDefault());
  trigger.addEventListener('click', () => {
    trigger.focus({ preventScroll: true });
    if (list.hidden) open();
    else close();
  });
  trigger.addEventListener('keydown', event => {
    if (event.isComposing || event.ctrlKey || event.metaKey) return;
    const { key } = event;
    const expanded = !list.hidden;
    if (key === 'Tab') {
      if (expanded) choose(active);
      return;
    }
    if (key === 'Escape') {
      if (!expanded) return;
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }
    if (['Enter', ' ', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) {
      event.preventDefault();
      if (expanded && (key === 'Enter' || key === ' ' || (event.altKey && key === 'ArrowUp'))) {
        choose(active);
        return;
      }
      open();
      if (key === 'Home') highlight(0);
      if (key === 'End') highlight(options.length - 1);
      if (expanded && key === 'ArrowDown' && !event.altKey) highlight(active + 1);
      if (expanded && key === 'ArrowUp') highlight(active - 1);
    } else if (key.length === 1 && !event.altKey) {
      event.preventDefault();
      open();
      const now = Date.now(), letter = key.toLowerCase();
      typed = now - typedAt < 1000 ? typed + letter : letter;
      typedAt = now;
      const query = [...typed].every(c => c === letter) ? letter : typed;
      for (let step = 1; step <= options.length; step++) {
        const next = (active + step) % options.length;
        if (options[next].textContent.toLowerCase().startsWith(query)) {
          highlight(next);
          break;
        }
      }
    }
  });
  return { element, trigger, sync };
}
