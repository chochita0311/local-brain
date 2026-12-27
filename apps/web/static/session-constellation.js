import { browse, catalog, trace } from './session-constellation-layout.js';
import { spacePalette } from './session-constellation-paint.js';
import { makeField } from './session-constellation-field.js';
import { makeInspector } from './session-constellation-inspector.js';
import { projectFilter } from './session-constellation-projects.js';

const root = document.getElementById('session-constellation');
const launch = document.querySelector('[data-constellation-open]');
// Setup owns the first screen, including the no-script recovery state.
if (root && launch && !document.body.hasAttribute('data-onboarding')) mount();

function mount() {
  const nav = window.LocalBrainNavigation;
  const params = new URLSearchParams();
  if (root.dataset.source !== 'all') params.set('source', root.dataset.source);
  if (root.dataset.workspace) params.set('workspace', root.dataset.workspace);
  const scope = root.dataset.source + ':' + root.dataset.workspace;
  const storage = 'localbrain:session-constellation:1:' + scope;
  const palette = spacePalette(root);
  const input = root.querySelector('[data-search]');
  const summary = root.querySelector('[data-summary]');
  const message = root.querySelector('[data-state]');
  const retry = root.querySelector('[data-recover]');
  const panel = root.querySelector('[data-inspector]');
  const compare = document.createElement('button');
  compare.type = 'button';
  compare.dataset.compare = '';
  compare.hidden = true;
  compare.setAttribute('aria-controls', 'constellation-browser');
  root.querySelector('.constellation-switch').append(compare);
  const menu = root.querySelector('[data-projects]');
  const projects = projectFilter(root, params, () => build(), reload);
  const field = makeField(root, palette, pick, scheduleSave);
  const inspector = makeInspector(root, palette, {
    select, branch, back, save, release: field.release, url: detailUrl, focusSelection: field.focusSelection,
    leaveFolder() { view.project = null; render(); },
    tab(tab) { view.tab = tab; render(); },
    clear() { input.value = ''; search(); input.focus(); },
  });
  let view, graph, data, request, timer, reloading = false;
  function detailUrl(id) {
    const query = new URLSearchParams({ display: 'constellation' });
    for (const [name, value] of params) query.set(name, value);
    if (Number(root.dataset.listPage) > 1) query.set('page', root.dataset.listPage);
    return '/sessions/' + id + '?' + query;
  }
  function entry() {
    return location.pathname === '/sessions' &&
      ['chart', 'constellation'].includes(new URL(location.href).searchParams.get('display'));
  }
  function display(open) {
    if (entry() === open || location.pathname !== '/sessions') return;
    const url = new URL(location.href);
    if (open) url.searchParams.set('display', 'constellation');
    else url.searchParams.delete('display');
    (nav || history).replaceState(history.state, '', url);
  }
  function readView() {
    // An explicit breadcrumb is a new history entry. Use the scoped tab
    // fallback there, but prefer native Back's own camera and selection.
    let saved = nav?.getView('sessionConstellation');
    if (saved?.scope !== scope) {
      try { saved = JSON.parse(sessionStorage.getItem(storage)); } catch { saved = null; }
    }
    return {
      selected: saved?.selected ?? null, via: saved?.via, group: saved?.group ?? null, origin: saved?.origin ?? null,
      listPage: root.dataset.listPage,
      listY: entry() && saved?.listPage === root.dataset.listPage && Number.isFinite(saved.listY)
        ? saved.listY : window.scrollY,
      tab: ['sessions', 'splits'].includes(saved?.tab) ? saved.tab : 'branches',
      project: saved?.project ?? null,
      comparison: saved?.comparison ?? null, resume: saved?.resume ?? null,
      query: typeof saved?.query === 'string' ? saved.query.slice(0, 120) : '',
      camera: saved?.camera, position: saved?.position,
    };
  }
  function save() {
    clearTimeout(timer);
    if (!root.open || !view || !graph || reloading) return;
    const saved = { ...view, scope, camera: field.camera(), position: inspector.position() };
    nav?.setView('sessionConstellation', saved);
    try { sessionStorage.setItem(storage, JSON.stringify(saved)); } catch { /* Optional fallback. */ }
  }
  function scheduleSave() {
    clearTimeout(timer);
    timer = setTimeout(save, 100);
  }
  function status(text = '', action = '') {
    message.hidden = !text;
    message.querySelector('span').textContent = text;
    retry.hidden = !action;
    retry.textContent = action;
  }
  function clearSelection() {
    view.selected = view.via = view.origin = view.comparison = view.resume = null;
  }
  function groupMember() {
    return graph.branches.get(view.group)?.[0];
  }
  function branch(id) {
    const item = graph.sessions.get(id);
    if (!item) return;
    clearSelection();
    if (view.project !== item.project_key) view.project = null;
    view.group = item.key;
    render();
  }
  function pick(id, heading) {
    if (!heading && id !== null) return select(id);
    field.explore();
    if (heading === 'branch') return branch(id);
    if (heading === 'project') {
      view.tab = 'branches';
      view.project = graph.sessions.get(id)?.project_key ?? null;
    } else if (!view.selected && !view.group) {
      view.project = null;
    }
    clearSelection();
    view.group = null;
    render();
  }
  function select(id, row, via) {
    if (!graph?.sessions.has(id) || id === view.selected) return;
    field.explore();
    if (view.resume?.id === id) return back();
    const project = graph.sessions.get(view.selected)?.project_key ?? groupMember()?.project_key ?? view.project;
    if (project != null && project !== graph.sessions.get(id).project_key) {
      clearSelection();
      view.project = view.group = null;
    }
    // One return point, not a growing history of every inspected edge.
    // Retain it through intermediate stops until another explicit comparison.
    if (!compare.hidden && (view.comparison || (!view.resume && row))) {
      view.resume = { id: view.selected, via: view.via, comparison: view.comparison, position: inspector.position(row) };
    } else if (!row && !view.comparison) view.resume = null;
    if (!view.selected) view.origin = id;
    view.selected = id;
    view.via = via;
    view.comparison = null;
    render();
  }
  function back() {
    if (view.resume) {
      const { id, via, comparison, position } = view.resume;
      view.resume = null;
      view.selected = id;
      view.via = via;
      view.comparison = comparison;
      render({ restore: position });
      return;
    }
    const origin = view.origin ?? view.selected ?? groupMember()?.id;
    if (view.selected) clearSelection();
    else view.group = null;
    render({ origin });
  }
  function toggleComparison() {
    if (!graph?.splits.has(view.selected)) return;
    const previous = view.comparison;
    view.comparison = previous ? null : inspector.position();
    render({ restore: previous });
    compare.focus({ preventScroll: true });
  }
  function search() {
    if (!graph) return;
    view.query = input.value;
    clearSelection();
    view.group = null;
    if (view.query.trim() && view.tab !== 'splits') view.tab = 'sessions';
    render();
  }
  function render({ camera, origin, restore } = {}) {
    if (!graph || !root.open) return;
    const branch = view.group;
    const path = view.selected ? trace(graph, view.selected, view.via) : null;
    if (!path?.arrival) view.via = null;
    if (!path || path.later.length < 2) view.comparison = null;
    const results = branch || path ? null : browse(graph, view);
    const focus = { selected: view.selected, branch, path, ...results, restore,
      folderOverview: !!results?.folder && !view.query.trim() && view.tab !== 'splits',
      origin: graph.sessions.get(origin ?? restore?.anchor) };
    root.classList.toggle('is-comparing', !!view.comparison);
    compare.hidden = !path || path.later.length < 2;
    if (!compare.hidden) {
      compare.textContent = view.comparison ? 'Done' : 'Compare ' + path.later.length;
      compare.setAttribute('aria-expanded', String(!!view.comparison));
    }
    inspector.show(graph, view, focus);
    field.show(graph, focus, camera);
    scheduleSave();
  }
  function build(saved) {
    if (!data || !root.open) return;
    graph = catalog(data.sessions, data.links, projects.hidden);
    // A fresh import can move the representative Session. Keep the chosen
    // folder and branch by key. Older tabs only have a Session to resolve.
    if (Number.isSafeInteger(view.project)) view.project = graph.sessions.get(view.project)?.project_key;
    if (Number.isSafeInteger(view.group)) view.group = graph.sessions.get(view.group)?.key;
    if (!graph.projects.has(view.project) || graph.projects.size < 2) view.project = null;
    if (!graph.branches.has(view.group)) view.group = null;
    const selected = graph.sessions.get(view.selected);
    const project = view.project ?? groupMember()?.project_key;
    if (!selected || (project != null && selected.project_key !== project)) clearSelection();
    if (!graph.splits.has(view.selected)) view.comparison = null;
    if (view.resume && (!graph.splits.has(view.resume.id) || view.resume.id === view.selected ||
        graph.sessions.get(view.resume.id).project_key !== graph.sessions.get(view.selected)?.project_key)) view.resume = null;
    const count = graph.sessions.size;
    root.classList.toggle('is-empty', !count);
    summary.textContent = count + (count === 1 ? ' session' : ' sessions') + ' · ' +
      graph.projects.size + (graph.projects.size === 1 ? ' project' : ' projects');
    if (!data.sessions.length) status('No regular sessions in this scope.');
    else if (!count) status('All projects are hidden.', 'Show all projects');
    else status();
    render({ camera: saved?.camera, restore: saved?.position });
  }
  async function reload() {
    if (!root.open) return;
    field.stop();
    const saved = graph ? { camera: field.camera(), position: inspector.position() } : view;
    request?.abort();
    const current = request = new AbortController();
    const version = projects.revision();
    reloading = true;
    inspector.cancel();
    menu.open = false;
    input.disabled = true;
    root.classList.add('is-loading');
    root.setAttribute('aria-busy', 'true');
    summary.textContent = '';
    status('Loading sessions…');
    try {
      const response = await fetch('/api/sessions/constellation?' + params, { signal: current.signal, cache: 'no-store' });
      if (!response.ok) throw new Error('Session request failed');
      const result = await response.json();
      if (current !== request || !root.open) return;
      if (!Array.isArray(result.sessions) || !Array.isArray(result.links)) throw new Error('Invalid session response');
      data = result;
      projects.load(data.sessions, data.preference, version);
      input.disabled = false;
      root.classList.remove('is-loading');
      build(saved);
    } catch (error) {
      if (request !== current || current.signal.aborted) return;
      data = graph = null;
      panel.replaceChildren();
      root.querySelector('[data-trace]').hidden = true;
      root.querySelector('[data-coverage]').textContent = '';
      status("Couldn't load sessions. Close to return to the list.", 'Try again');
    } finally {
      if (current === request) {
        reloading = false;
        root.removeAttribute('aria-busy');
      }
    }
  }
  function open() {
    if (root.open) return;
    field.explore();
    view = readView();
    graph = data = null;
    input.value = view.query;
    nav?.save();
    display(true);
    root.showModal();
    reload();
  }
  function cancel() {
    request?.abort();
    request = null;
    field.stop();
    inspector.cancel();
    clearTimeout(timer);
  }
  launch.disabled = false;
  launch.addEventListener('click', open);
  compare.addEventListener('click', toggleComparison);
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing &&
        view?.comparison && !reloading && !root.querySelector('[data-adjust][aria-pressed="true"]')) {
      event.preventDefault();
      toggleComparison();
    }
  });
  retry.addEventListener('click', () => data ? projects.revealAll() : reload());
  input.addEventListener('input', search);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.isComposing) panel.querySelector('[data-session], [data-branch]')?.click();
  });
  panel.addEventListener('scroll', scheduleSave);
  // Capture layout before the native dialog hides and reports zero scroll.
  function close() { save(); root.close(); }
  root.addEventListener('cancel', save);
  root.querySelector('[data-close]').addEventListener('click', close);
  root.addEventListener('click', e => {
    if (e.target !== root) return;
    const box = root.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) close();
  });
  root.addEventListener('close', () => {
    if (root.open) return;
    cancel(); menu.open = false;
    display(false);
    if (location.pathname === '/sessions') {
      launch.focus({ preventScroll: true });
      window.scrollTo(0, view.listY);
      nav?.save();
    }
  });
  document.addEventListener('localbrain:content', e => {
    if (root.open && e.detail?.root?.hasAttribute('data-inventory-content')) reload();
  });
  window.addEventListener('popstate', () => {
    if (entry()) open();
    else if (root.open) { graph = null; root.close(); }
  });
  window.addEventListener('pagehide', () => {
    if (root.open) { save(); cancel(); }
  });
  window.addEventListener('pageshow', e => {
    if (e.persisted && root.open) reload();
  });
  if (entry()) open();
}
