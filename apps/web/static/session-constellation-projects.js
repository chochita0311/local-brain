// Project visibility is a saved preference. Camera and selection are
// entry-local and must never overwrite these keys on Back.
function keys(value) {
  if (!Array.isArray(value) || value.length > 2000 ||
      value.some(key => typeof key !== 'string' || key.length > 4096)) return null;
  const unique = [...new Set(value)];
  return new TextEncoder().encode(JSON.stringify(unique)).length <= 60000 ? unique : null;
}

function legacy(store, key) {
  try { return keys(JSON.parse(window[store].getItem(key))?.hiddenProjects); }
  catch { return null; }
}

export function projectFilter(root, params, changed, reload) {
  const menu = root.querySelector('[data-projects]');
  const search = menu.querySelector('[data-project-search]');
  const all = menu.querySelector('[data-project-all]');
  const options = menu.querySelector('[data-project-options]');
  const count = menu.querySelector('[data-project-count]');
  const error = root.querySelector('[data-preference-error]');
  const retry = error.querySelector('button');
  const scope = root.dataset.source + ':' + root.dataset.workspace;
  const oldKey = 'localbrain:session-chart-projects:1:' + scope;
  const tabKey = 'localbrain:session-chart:4:' + scope;
  const hidden = new Set();
  let projects = [], pending, saving = false, failure = '', revision = 0;

  function confirmed() {
    try { localStorage.removeItem(oldKey); } catch { /* Optional browser storage. */ }
    notice('');
  }
  function notice(kind) {
    failure = kind;
    error.hidden = !kind;
    error.querySelector('span').textContent = kind === 'load'
      ? "Couldn't load the project selection." : "Couldn't save the project selection.";
    retry.textContent = kind === 'load' ? 'Load again' : 'Save again';
  }
  function refresh(persist = true) {
    const visible = projects.filter(project => !hidden.has(project.key)).length;
    count.textContent = visible + '/' + projects.length;
    all.indeterminate = !!visible && visible < projects.length;
    all.checked = visible === projects.length && visible > 0;
    all.disabled = !projects.length;
    for (const check of options.querySelectorAll('input')) check.checked = !hidden.has(check.dataset.projectKey);
    if (!persist) return;
    try { sessionStorage.setItem(tabKey, JSON.stringify({ hiddenProjects: [...hidden] })); } catch { /* In-memory use remains possible. */ }
  }
  function apply(saved, persist = true) {
    hidden.clear();
    for (const key of saved) hidden.add(key);
    refresh(persist);
  }
  async function flush() {
    if (saving || !pending) return;
    saving = true;
    while (pending) {
      const writing = pending;
      pending = null;
      try {
        if (!keys(writing.hidden_projects)) throw new Error('Selection exceeds the storage limit');
        const response = await fetch('/sessions/chart/project-visibility?' + params, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(writing), keepalive: true,
        });
        if (!response.ok) throw new Error('Project preference save failed');
        const saved = keys((await response.json()).hidden_projects);
        if (!saved) throw new Error('Invalid project preference response');
        revision++;
        confirmed();
        // A concurrent migration in another window may have won.
        if (!pending && writing.only_if_missing &&
            (saved.length !== hidden.size || saved.some(key => !hidden.has(key)))) {
          apply(saved); changed();
        }
      } catch {
        pending ||= writing;
        notice('save');
        break;
      }
    }
    saving = false;
  }
  function save(onlyIfMissing = false) {
    revision++;
    pending = { hidden_projects: [...hidden], only_if_missing: onlyIfMissing };
    notice('');
    flush();
  }
  function modify(fn) {
    for (const { key } of projects) {
      if (fn(key)) hidden.delete(key);
      else hidden.add(key);
    }
    refresh(); changed(); save();
  }
  function render() {
    const query = search.value.trim().toLowerCase();
    options.replaceChildren();
    for (const project of projects) {
      if (!project.search.includes(query)) continue;
      const row = document.createElement('div');
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox'; input.dataset.projectKey = project.key;
      input.checked = !hidden.has(project.key);
      input.addEventListener('change', () => modify(key => key === project.key ? input.checked : !hidden.has(key)));
      const path = document.createElement('span');
      path.textContent = project.path;
      const n = document.createElement('small');
      n.textContent = project.count;
      const only = document.createElement('button');
      only.type = 'button'; only.className = 'text-button';
      only.textContent = 'Only';
      only.setAttribute('aria-label', 'Show only ' + project.path);
      only.addEventListener('click', () => modify(key => key === project.key));
      label.append(input, path, n);
      row.append(label, only);
      options.append(row);
    }
    if (!options.childElementCount) options.textContent = projects.length ? 'No matching projects' : 'No projects';
  }
  retry.addEventListener('click', () => failure === 'load' ? reload() : flush());
  all.addEventListener('change', () => modify(() => all.checked));
  search.addEventListener('input', render);
  menu.addEventListener('toggle', () => {
    if (menu.open) search.focus({ preventScroll: true });
    else { search.value = ''; render(); }
  });
  root.addEventListener('pointerdown', e => {
    if (!menu.contains(e.target)) menu.open = false;
  });
  menu.addEventListener('focusout', e => {
    // A label press can focus the dialog before the checkbox. Hiding the
    // label during that focus change can crash Chrome during hit testing.
    const next = e.relatedTarget;
    if (next && next !== root && !menu.contains(next)) menu.open = false;
  });
  function dismissMenu(event) {
    if (!menu.open) return;
    event.preventDefault();
    menu.open = false;
    menu.querySelector('summary').focus({ preventScroll: true });
  }
  // A later native cancel event can be non-cancelable. Consume Escape
  // at the open menu before the enclosing dialog receives a close request.
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.isComposing) dismissMenu(event);
  });
  root.addEventListener('cancel', dismissMenu);

  return {
    hidden, revision: () => revision,
    revealAll() { modify(() => true); },
    load(rows, preference, requestedAt) {
      const folders = new Map();
      for (const row of rows) {
        const key = row.project_key;
        const path = row.project_path || row.project_name;
        if (!folders.has(key)) folders.set(key, { key, path, name: row.project_name, count: 0,
          search: [path, row.project_name, key].join(' ').toLowerCase() });
        folders.get(key).count++;
      }
      projects = [...folders.values()].sort((a, b) => Number(!a.key) - Number(!b.key) ||
        a.name.localeCompare(b.name) || a.path.localeCompare(b.path));
      render();
      if (pending || saving || requestedAt !== revision) { refresh(); return; }
      const saved = keys(preference?.hidden_projects);
      if (preference?.available && saved) {
        confirmed(); apply(saved); return;
      }
      const prior = legacy('localStorage', oldKey) ?? legacy('sessionStorage', tabKey);
      apply(prior ?? [], prior !== null);
      if (!preference?.available || preference.hidden_projects !== null) notice('load');
      else {
        notice('');
        if (prior) save(true);
      }
    },
  };
}
