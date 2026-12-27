import { chronological, continuations, recent, sharedEnds } from './session-constellation-layout.js';

const day = value => window.LocalBrainTime.stamp(value, { time: false });
const date = item => item.time == null ? 'Undated' : day(item.time);
const stamp = value => window.LocalBrainTime.stamp(value, { seconds: true });
const title = item => item.title || 'Untitled session';
const branch = item => item.branch || 'No recorded branch';
const folder = item => item.project_path || item.project_name;
const plural = (n, name) => n + ' ' + name + (n === 1 ? '' : 's');
const tabs = { branches: 'Branches', sessions: 'Sessions', splits: 'Splits' };
const questionCues = {
  ticket: 'Same ticket mentioned in a question',
  identifier: 'Matching name and topic in a question',
  title: 'Title terms found together in a question',
  repeated: 'Matching clues across several questions',
  branch: 'Matching question terms on one branch',
  closest: 'Closest indexed match in both directions',
  passage: 'Similar questions with a distinctive term',
  terms: 'Matching terms in a question',
};

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}
function button(cls, text, click) {
  const node = el('button', cls, text);
  node.type = 'button';
  node.addEventListener('click', click);
  return node;
}

export function explain(edge, item) {
  const reason = edge.reasons;
  const cues = [];
  if (reason.handoff) cues.push('Resume request with a session ID');
  if (reason.branch) cues.push('Same branch ' + branch(item));
  // A confirmed completion is already counted in context. Only its
  // title-visible prefix is public. Do not count it as a second clue.
  const clipped = reason.terms.find(term => term.endsWith('…'));
  if (clipped) cues.push('The request confirms the full identifier behind “' + clipped + '”');
  const titles = reason.terms.filter(term => term !== clipped);
  if (titles.length) cues.push('Shared title terms “' + titles.join('”, “') + '”');
  const context = reason.context - (clipped ? 1 : 0);
  const question = questionCues[reason.question];
  if (reason.question === 'closest') {
    cues.push('The questions share a distinctive term. Each points to the other session as its closest indexed match among the candidates compared.');
  } else if (question && !(reason.question === 'terms' && titles.length)) cues.push(question);
  else if (context > 0) cues.push(plural(context, 'shared context term'));
  if (reason.targets) cues.push(plural(reason.targets, 'shared reference'));
  if (reason.semantic && !['closest', 'passage'].includes(reason.question)) cues.push('Similar indexed passages');
  return cues.join(' · ');
}

export function evidenceSummary({ reasons }) {
  if (reasons.handoff) return 'Session ID in a resume request';
  const clipped = reasons.terms.find(term => term.endsWith('…'));
  if (clipped) return 'Same identifier · ' + clipped;
  const terms = reasons.terms.join(', ');
  if (reasons.targets) return [plural(reasons.targets, 'shared reference'), terms].filter(Boolean).join(' · ');
  if (terms) return 'In both titles · ' + terms;
  if (questionCues[reasons.question]) return questionCues[reasons.question];
  if (reasons.semantic) return 'Similar indexed passages';
  return plural(reasons.context, 'shared context term');
}

export function direction({ kind, reasons }) {
  if (kind === 'related') return reasons.handoff
    ? 'No direction assigned. The resume requests or dates conflict.'
    : 'No direction assigned. Observations overlap or dates are missing.';
  return reasons.handoff
    ? 'The resume request identifies which session to continue.'
    : 'Order inferred from activity. The recorded times do not overlap.';
}

export function makeInspector(root, palette, actions) {
  const panel = root.querySelector('[data-inspector]');
  const strip = root.querySelector('[data-trace]');
  const coverage = root.querySelector('[data-coverage]');
  let activity, pendingRestore, graph, state, focus, shown;
  const color = item => palette.groups[graph.colors.get(item.key) % palette.groups.length];
  const marker = item => {
    const dot = el('i', 'constellation-dot');
    dot.style.backgroundColor = color(item);
    dot.setAttribute('aria-hidden', 'true');
    return dot;
  };
  const note = text => el('p', 'constellation-note', text);
  function projectLabel(item) {
    const name = el('span', 'constellation-path', graph.projectTitles.get(item.project_key));
    name.title = folder(item);
    return name;
  }

  function sessionRow(item) {
    const row = button('constellation-row', null, () => actions.select(item.id));
    row.dataset.session = item.id;
    const content = el('span');
    content.append(el('strong', null, title(item)));
    const line = el('span', 'constellation-meta');
    if (!focus.branch) line.append(el('span', null, branch(item)));
    if (graph.splits.has(item.id)) {
      const count = el('small', 'constellation-next', graph.outgoing.get(item.id).length + ' next');
      count.title = 'Possible next sessions';
      line.append(count);
    }
    line.append(el('time', null, date(item)));
    content.append(line);
    if (!focus.branch && !focus.folder && graph.projects.size > 1) content.append(projectLabel(item));
    if (item.pinned_at) content.append(el('small', 'constellation-pin', 'Pinned'));
    row.append(marker(item), content);
    return row;
  }
  function branchRow(members) {
    const item = members[0];
    const row = button('constellation-row constellation-branch', null, () => actions.branch(item.id));
    row.dataset.branch = item.id;
    const content = el('span');
    const line = el('span', 'constellation-line');
    line.append(el('strong', null, branch(item)), el('span', 'constellation-count', members.length));
    const meta = el('span', 'constellation-meta');
    if (!focus.folder && graph.projects.size > 1) meta.append(projectLabel(item));
    meta.append(el('time', null, date(item)));
    content.append(line, meta);
    row.append(marker(item), content);
    return row;
  }
  function list(container, items, makeRow, { returnIndex = -1, batch = 50, key } = {}) {
    function focusRow(row) {
      (row.querySelector('button, summary') || row).focus();
    }
    let start = Math.max(0, Math.floor(returnIndex / batch) * batch), end = start;
    const previous = button('text-button constellation-more', 'Show previous', () => {
      const before = Math.max(0, start - batch);
      const rows = items.slice(before, start).map(item => makeRow(item));
      previous.after(...rows);
      start = before;
      if (!start) previous.remove();
      focusRow(rows.at(-1));
    });
    const more = button('text-button constellation-more', 'Show more', () => append(true));
    function append(moveFocus) {
      more.remove();
      // Recreate only previously requested batches of this particular
      // disclosure. Restoring scroll alone would lose stops after page one.
      const saved = !moveFocus && key && focus.restore?.shown?.[key];
      const count = Number.isSafeInteger(saved) ? Math.max(batch, saved) : batch;
      const rows = items.slice(end, end + count).map(item => makeRow(item));
      container.append(...rows);
      end += rows.length;
      if (key && end > batch) shown[key] = end;
      if (end < items.length) container.append(more);
      if (moveFocus) focusRow(rows[0]);
      else if (returnIndex >= 0) rows[returnIndex - start].dataset.returnRow = '';
    }
    if (start) container.append(previous);
    append(false);
  }
  function overview() {
    const choices = el('div', 'constellation-tabs');
    const { sessions, groups, splits } = focus;
    for (const [key, rows] of [['branches', groups], ['sessions', sessions], ['splits', splits]]) {
      const tab = button('', tabs[key] + ' ' + rows.length, () => actions.tab(key));
      if (key === 'splits') tab.title = 'Sessions with two or more possible next sessions';
      tab.dataset.tab = key;
      tab.setAttribute('aria-pressed', String(state.tab === key));
      choices.append(tab);
    }
    if (focus.folder) {
      const scope = el('div', 'constellation-folder');
      scope.append(button('text-button constellation-back', '‹  All visible projects', actions.leaveFolder),
        el('div', null, folder(focus.folder)));
      panel.append(scope);
    } else if (graph.projects.size === 1) {
      panel.append(el('div', 'constellation-folder', folder(graph.sessions.values().next().value)));
    }
    panel.append(choices);
    if (!graph.sessions.size) return;
    if (!sessions.length) {
      panel.append(note(focus.folder ? 'No matches in this project.' : 'No matches in the visible projects.'),
        button('text-button constellation-more', 'Clear search', actions.clear));
    } else if (state.tab === 'splits' && !splits.length) {
      panel.append(note('No matching session has two or more possible next sessions.'),
        button('text-button constellation-more', 'See matching sessions', () => actions.tab('sessions')));
    } else if (state.tab !== 'branches') {
      const rows = state.tab === 'splits' ? splits : sessions;
      list(panel, rows, sessionRow, { returnIndex: rows.indexOf(focus.origin) });
    } else {
      list(panel, groups, branchRow, { returnIndex: groups.findIndex(group => group[0].key === focus.origin?.key) });
    }
  }
  function branchPanel() {
    const members = graph.branches.get(focus.branch);
    const item = members[0];
    const head = el('div', 'constellation-detail');
    head.append(button('text-button constellation-back', '‹  ' + tabs[state.tab], actions.back),
      el('h3', null, branch(item)), el('p', 'constellation-path', folder(item)),
      el('p', 'constellation-count', plural(members.length, 'session') + ' · Latest first'));
    if (actions.focusSelection) head.append(button('secondary-button', 'Focus branch', actions.focusSelection));
    panel.append(head);
    list(panel, members, sessionRow, { returnIndex: members.indexOf(focus.origin) });
  }

  function activityPanel(item) {
    const details = el('details', 'constellation-activity');
    const summary = el('summary', null, 'Observed activity');
    const body = el('div');
    details.append(summary, body);
    async function fetchTimes() {
      const request = new AbortController();
      activity = request;
      body.replaceChildren(note('Loading activity…'));
      try {
        const response = await fetch('/sessions/' + item.id + '/chart-activity', { signal: request.signal });
        if (!response.ok) throw new Error('Activity unavailable');
        const data = await response.json();
        if (activity !== request || data.session_id !== item.id) return;
        body.replaceChildren(note(plural(data.total_events, 'event') + ' · ' + data.undated_events + ' undated'));
        if (data.timestamps.length) {
          list(body, data.timestamps, at => el('time', null, stamp(at)));
        } else for (const entry of data.metadata_times) {
          body.append(note('Metadata · ' + entry.field + ' · ' + stamp(entry.at)));
        }
      } catch {
        if (request.signal.aborted) return;
        body.replaceChildren(note('Activity unavailable.'), button('text-button', 'Retry', fetchTimes));
      }
    }
    details.addEventListener('toggle', () => {
      if (details.open && !body.childElementCount && details.isConnected) fetchTimes();
    });
    return details;
  }

  function connectionMeta(item, selected = false) {
    const meta = el('span', 'constellation-byline');
    if (selected) {
      const group = button('text-button constellation-group-link', branch(item), () => actions.branch(item.id));
      group.prepend(marker(item));
      meta.append(group);
    } else meta.append(marker(item), el('span', null, branch(item)));
    if (item.pinned_at) meta.append(el('small', 'constellation-pin', 'Pinned'));
    const time = el('time', null, date(item));
    time.title = 'Last observed';
    meta.append(time);
    return meta;
  }

  function disclosure(node, id, sync) {
    node.dataset.disclosure = id;
    if (Array.isArray(focus.restore?.expanded) && focus.restore.expanded.includes(id)) {
      node.open = true;
      // Restore the route's content before assigning the saved scroll offset.
      sync?.();
    }
    if (sync) node.addEventListener('toggle', sync);
  }

  function questionLink(edge, item, label, reading, via) {
    const event = edge?.questions?.[item.id === edge.from ? 'from' : 'to'];
    if (typeof event !== 'string' || !/^[a-f0-9]{64}$/i.test(event)) return null;
    const link = el('a', 'constellation-question', label);
    link.href = actions.url(item.id) + '#event-' + event;
    link.dataset.reading = reading;
    const context = via ? ' via ' + branch(via) + ' · ' + title(via) : '';
    link.setAttribute('aria-label', label + ' · ' + title(item) + context);
    link.addEventListener('click', () => {
      // The same Session can appear under several arms. Save this exact
      // occurrence for both the history entry and the reader breadcrumb.
      link.focus({ preventScroll: true });
      actions.save();
    });
    return link;
  }

  function pathEnd(routes, end, first, shared) {
    function stopName(item) {
      const name = el('strong', 'constellation-stop-title', title(item));
      const context = [shared && item === end && 'Shared session', item.key !== first.key && branch(item)];
      if (context.some(Boolean)) name.prepend(el('small', null, context.filter(Boolean).join(' · ')));
      return name;
    }
    const path = el('details', 'constellation-end');
    const summary = el('summary');
    const steps = plural(routes.distance(end.id), 'link');
    const label = el('span', null, '+' + steps);
    const name = stopName(end);
    const last = el('time', null, date(end));
    summary.append(label, name, last);
    const stops = el('div');
    path.append(summary, stops);
    disclosure(path, 'path-' + first.id + '-' + end.id, () => {
      name.hidden = last.hidden = path.open;
      label.textContent = path.open ? 'Path · ' + steps + ' from ' + branch(first) : '+' + steps;
      if (!path.open || stops.childElementCount) return;
      const items = routes.steps(end.id);
      const route = items.map((item, i) => ({ item, via: (items[i - 1] || first).id }));
      list(stops, route, ({ item, via }) => {
        const stop = button('constellation-step', null, () => actions.select(item.id, stop, via));
        stop.dataset.session = item.id;
        stop.dataset.reading = path.dataset.disclosure + '-' + item.id;
        stop.append(marker(item), stopName(item), el('time', null, date(item)));
        stop.title = branch(item);
        stop.setAttribute('aria-label', [shared && item === end && 'Shared session', title(item), branch(item), date(item)]
          .filter(Boolean).join(' · '));
        return stop;
      }, { key: path.dataset.disclosure });
      if (graph.outgoing.get(end.id).length) path.append(note('Further links refer to other questions.'));
      const question = questionLink(routes.arrival(end.id), end, 'Open matching question',
        path.dataset.disclosure + '-question', shared && first);
      if (question) path.append(question);
    });
    return path;
  }

  function connection(item, edge, shared) {
    const row = el('article', 'constellation-connection');
    const link = button('constellation-neighbor', null, () => actions.select(item.id, link, state.selected));
    link.dataset.session = item.id;
    link.dataset.reading = 'neighbor-' + item.id;
    link.append(connectionMeta(item), el('strong', null, title(item)));
    const why = el('details', 'constellation-evidence');
    const summary = el('summary', null, evidenceSummary(edge));
    why.append(summary, el('p', null, explain(edge, item)), el('p', null, direction(edge)));
    const links = el('div', 'constellation-questions');
    const other = edge.kind === 'related' ? 'Related question' : edge.from === item.id ? 'Earlier question' : 'Next question';
    const current = questionLink(edge, graph.sessions.get(state.selected), 'This question', 'here-' + item.id);
    const match = questionLink(edge, item, other, 'there-' + item.id);
    if (current) links.append(current);
    if (match) links.append(match);
    if (links.childElementCount) why.append(links);
    disclosure(why, 'evidence-' + item.id, () => {
      summary.textContent = why.open ? 'Connection details' : evidenceSummary(edge);
    });
    row.append(link, why);
    if (shared?.has(item.id)) link.append(el('small', 'constellation-arrival', 'Shared session'));
    if (shared && graph.outgoing.get(item.id).length) {
      const routes = continuations(graph, state.selected, item.id);
      if (routes.arrival(item.id)) link.append(el('small', 'constellation-arrival', 'Further links refer to other questions.'));
      list(row, routes.ends, end => pathEnd(routes, end, item, shared.has(end.id)),
        { batch: 3, key: 'ends-' + item.id });
    }
    return row;
  }

  function selection(item) {
    const head = el('div', 'constellation-detail constellation-selection');
    const name = el('h3', null, title(item));
    name.tabIndex = -1;
    if (state.comparison) {
      head.append(name, connectionMeta(item));
      return head;
    }
    const context = el('div', 'constellation-context');
    const back = state.resume ? 'Back to split' : focus.branch ? 'Branch' : tabs[state.tab];
    context.append(button('text-button constellation-back', '‹  ' + back, actions.back), projectLabel(item));
    const question = questionLink(focus.path.arrival, item, 'Open question', 'arrival-' + item.id);
    const link = el('a', (question ? 'secondary-button' : 'primary-button') + ' button-link', 'Open session');
    link.dataset.openSession = item.id;
    link.href = actions.url(item.id);
    link.addEventListener('click', actions.save);
    const controls = el('div', 'constellation-actions');
    if (question) {
      question.className = 'primary-button button-link';
      controls.append(question);
    }
    controls.append(link);
    if (actions.focusSelection) {
      const focusButton = button('secondary-button', focus.path.ids.size > 1 ? 'Focus path' : 'Locate', actions.focusSelection);
      focusButton.dataset.focusPath = '';
      const release = button('secondary-button', 'Release position', () => {
        actions.release(item.id);
        focusButton.focus({ preventScroll: true });
      });
      release.dataset.releasePosition = '';
      release.hidden = true;
      controls.append(focusButton, release);
    }
    const info = el('details', 'constellation-record');
    disclosure(info, 'record');
    const provider = item.provider_kind === 'codex' ? 'Codex' : 'Claude';
    const source = [...new Set([provider, item.source_name].filter(Boolean))].join(' · ');
    info.append(el('summary', null, 'Details'), el('p', null, source), el('p', 'constellation-path', folder(item)),
      el('p', null, 'First observed · ' + (item.first_observed_at ? day(item.first_observed_at) : 'Undated')),
      el('p', null, 'Last observed · ' + date(item)), activityPanel(item));
    head.append(context, name, connectionMeta(item, true), info, controls);
    return head;
  }

  function detail() {
    const item = graph.sessions.get(state.selected);
    panel.append(selection(item));
    const { earlier, later, other: separate } = focus.path;
    const related = graph.related.get(item.id);
    if (!earlier.length && !later.length && !related.length) panel.append(note('No supported connections in this scope.'));
    else if (!later.length && focus.path.arrival?.to === item.id) panel.append(note('No later match on this path.'));
    const other = edge => graph.sessions.get(edge.from === item.id ? edge.to : edge.from);
    for (const [label, edges] of [['Previous', earlier], ['Possible next', later], ['Other questions', separate], ['Related', related]]) {
      if (!edges.length || (state.comparison && edges !== later)) continue;
      const shared = edges === later && focus.path.tips.length ? sharedEnds(graph, item.id, later) : null;
      const section = el('section');
      const heading = el('h4', null, label + ' · ' + edges.length);
      if (state.comparison && graph.projects.size > 1) heading.append(projectLabel(item));
      section.append(heading);
      const ordered = [...edges].sort((a, b) =>
        Number(b.reasons.handoff) - Number(a.reasons.handoff) || recent(other(a), other(b)));
      list(section, ordered, edge => connection(other(edge), edge, shared), { key: label });
      panel.append(section);
    }
  }
  function timeline() {
    const selected = graph.sessions.get(state.selected);
    const group = graph.branches.get(selected?.key || focus.branch);
    const chain = focus.path?.items.length > 1;
    const items = chain ? focus.path.items : group ? [...group].sort(chronological) : null;
    const open = focus.restore?.datesOpen ?? strip.classList.contains('is-open');
    strip.classList.remove('is-open');
    strip.replaceChildren();
    strip.hidden = !graph.sessions.size;
    if (strip.hidden) return;
    if (!items) {
      // Keep the field height stable while a query passes through zero
      // results. The inspector already explains the empty result.
      if (focus.matches?.size === 0) return;
      // A histogram of observed dates, never a duration or connection.
      const dates = [...graph.sessions.values()].filter(item =>
        item.time != null && (!focus.matches || focus.matches.has(item.id))).sort(chronological);
      const start = dates[0], end = dates.at(-1);
      if (!start) { strip.append(el('span', null, 'No dated sessions')); return; }
      const bins = Array(48).fill(0);
      for (const item of dates) bins[Math.round((item.time - start.time) * 47 / (end.time - start.time || 1))]++;
      const peak = Math.max(...bins);
      const history = el('div', 'constellation-history');
      history.setAttribute('role', 'img');
      history.setAttribute('aria-label', plural(dates.length, 'dated session') + ' by latest observation');
      for (const n of bins) {
        const mark = el('i');
        mark.style.height = (n ? 15 + Math.sqrt(n / peak) * 85 : 0) + '%';
        history.append(mark);
      }
      strip.append(el('span', 'constellation-bins', 'Sessions by last activity'),
        el('time', null, date(start)), history, el('time', null, date(end)));
      return;
    }
    const track = el('div', 'constellation-track');
    track.id = 'constellation-dates';
    const label = chain ? 'Last activity' : group[0].branch ? 'Branch activity' : 'Unassigned';
    const first = items[0], last = items.findLast(item => item.time != null);
    const range = last ? [...new Set([date(first), date(last)])].join(' – ') : 'Undated';
    const toggle = button('constellation-dates-toggle', null, () => {
      showDates(track.hidden);
      actions.save();
    });
    toggle.dataset.historyToggle = '';
    toggle.setAttribute('aria-controls', track.id);
    const show = el('span', 'constellation-show');
    toggle.title = 'Sessions by last activity across branches, independent of link order';
    toggle.append(el('strong', null, label), el('span', 'constellation-total', plural(items.length, 'session')),
      el('span', 'constellation-period', range), show);
    strip.append(toggle, track);
    const current = selected ? items.findIndex(row => row.id === selected.id) : items.length - 1;
    let savedWindow = focus.restore?.dates;
    function showDates(expanded) {
      show.textContent = expanded ? 'Hide dates' : 'Show dates';
      strip.classList.toggle('is-open', expanded);
      toggle.setAttribute('aria-expanded', String(expanded));
      track.hidden = !expanded;
      if (!expanded) return;
      const start = savedWindow ? items.findIndex(row => row.id === savedWindow.first) : -1;
      page(start >= 0 ? start : Math.max(0, Math.min(current - 20, items.length - 41)), 0);
      if (start >= 0 && Number.isFinite(savedWindow.left)) track.scrollLeft = savedWindow.left;
      savedWindow = null;
    }
    // Keep the chronological strip bounded without losing earlier or later
    // stops when a branch has hundreds of Sessions.
    function page(start, direction) {
      track.replaceChildren();
      if (start > 0) track.append(button('', '‹ Earlier', () => page(Math.max(0, start - 40), -1)));
      for (const item of items.slice(start, start + 41)) {
        const via = chain ? focus.path.viaById.get(item.id) : null;
        const stop = button('', '', () => actions.select(item.id, stop, via));
        stop.dataset.stop = item.id;
        stop.title = title(item) + ' · ' + branch(item);
        stop.setAttribute('aria-label', date(item) + ' · ' + stop.title);
        stop.append(el('time', null, date(item)), el('span', null, title(item)));
        stop.style.setProperty('--track-color', color(item));
        if (item === selected) stop.setAttribute('aria-current', 'true');
        track.append(stop);
      }
      if (start + 41 < items.length) track.append(button('', 'Later ›', () => page(start + 40, 1)));
      const stops = track.querySelectorAll('[data-stop]');
      const target = direction < 0 ? stops[stops.length - 1] : direction > 0 ? stops[0]
        : track.querySelector('[aria-current]') || track.lastElementChild;
      if (!target) return;
      if (direction) target.focus({ preventScroll: true });
      track.scrollLeft = target.offsetLeft - track.clientWidth / 2 + target.offsetWidth / 2;
    }
    showDates(open);
  }
  function cancel() {
    activity?.abort();
    pendingRestore?.abort();
  }
  function restorePosition(origin, { scroll, offset }) {
    function apply() {
      if (origin && Number.isFinite(offset)) {
        const row = origin.getBoundingClientRect(), box = panel.getBoundingClientRect();
        // A tall stop can start above the viewport while being read. Keep
        // that offset unless resizing would put the entire stop out of view.
        const outside = offset >= box.height || offset + row.height <= 0;
        const target = origin.dataset.reading && outside ? Math.max(0, Math.min(offset, box.height - row.height)) : offset;
        panel.scrollTop += row.top - box.top - target;
      } else if (Number.isFinite(scroll)) panel.scrollTop = scroll;
    }
    apply();
    // Fallback fonts can make the last rows too short to reach the saved
    // offset. Reconcile once after layout, unless the reader has taken over.
    if (document.fonts?.status !== 'loading' || (!origin && !scroll)) return;
    const controller = pendingRestore = new AbortController();
    const stop = () => controller.abort();
    for (const event of ['wheel', 'pointerdown', 'keydown']) {
      root.addEventListener(event, stop, { capture: true, passive: true, signal: controller.signal });
    }
    document.fonts.ready.then(() => {
      if (controller.signal.aborted) return;
      stop();
      apply();
    });
  }
  return {
    cancel,
    position(row = panel.querySelector('a[data-reading]:focus')) {
      const scroll = panel.scrollTop;
      const position = { scroll, datesOpen: strip.classList.contains('is-open') };
      const first = strip.querySelector('[data-stop]');
      if (position.datesOpen && first) {
        position.dates = { first: Number(first.dataset.stop), left: first.parentElement.scrollLeft };
        if (row?.dataset.stop) position.dates.stop = Number(row.dataset.stop);
      }
      if (state.selected) {
        if (row?.dataset.reading) {
          position.reading = row.dataset.reading;
          position.offset = row.getBoundingClientRect().top - panel.getBoundingClientRect().top;
        }
        position.expanded = [...panel.querySelectorAll('[data-disclosure][open]')].map(el => el.dataset.disclosure);
        if (Object.keys(shown).length) position.shown = { ...shown };
        return position;
      }
      if (!scroll && !panel.querySelector('[data-return-row]')) return position;
      // Reload recreates one batch. A pixel offset alone can land on a
      // different page after Show more, Back or a change in inventory.
      const bounds = panel.getBoundingClientRect();
      for (const row of panel.children) {
        const id = row.dataset.session || row.dataset.branch;
        if (!id) continue;
        const box = row.getBoundingClientRect();
        if (box.bottom > bounds.top + bounds.height / 2) {
          return { ...position, anchor: Number(id), offset: box.top - bounds.top };
        }
      }
      return position;
    },
    show(next, view, emphasis) {
      cancel();
      graph = next; state = view; focus = emphasis; shown = {};
      const move = panel.contains(document.activeElement) || strip.contains(document.activeElement);
      panel.replaceChildren();
      if (state.selected) detail();
      else if (focus.branch) branchPanel();
      else overview();
      timeline();
      panel.scrollTop = 0;
      const indexed = [...graph.sessions.values()].filter(item => item.has_passages).length;
      coverage.textContent = graph.sessions.size
        ? 'Inferred links · ' + indexed + ' of ' + graph.sessions.size + ' with indexed passages' : '';
      const reading = focus.restore?.reading &&
        [...panel.querySelectorAll('[data-reading]')].find(node => node.dataset.reading === focus.restore.reading);
      const origin = reading || panel.querySelector('[data-return-row]');
      if (focus.restore) {
        restorePosition(origin, focus.restore);
        const stop = focus.restore.dates?.stop;
        const target = reading || (Number.isSafeInteger(stop) && strip.querySelector('[data-stop="' + stop + '"]'));
        // The inspector already restored its row. Let the strip reveal the
        // focused date if fewer stops fit after a viewport change.
        if (target && target.getClientRects().length) target.focus({ preventScroll: !!reading });
        else if (state.resume && !state.comparison && !focus.restore.scroll &&
            document.activeElement === root.querySelector('[data-close]')) {
          // At the top of a restored arm the reader can return immediately.
          // Respect a deeper reading position or focus moved during loading.
          panel.querySelector('.constellation-back')?.focus({ preventScroll: true });
        } else if (move) panel.querySelector('h3[tabindex]')?.focus({ preventScroll: true });
      } else if (origin) {
        origin.scrollIntoView({ block: 'center', inline: 'nearest' });
        origin.focus({ preventScroll: true });
      } else if (move) {
        panel.querySelector('h3[tabindex], [aria-pressed="true"], .constellation-back')?.focus({ preventScroll: true });
      }
    },
  };
}
