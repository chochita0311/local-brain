// Stable, local geometry for the Graph Atlas Space constellation. Filtering
// changes the field. Inspecting, searching and panning never move its stars.
import { defaults } from './session-constellation-tuning.js';

const turn = Math.PI * (3 - Math.sqrt(5));
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

export const recent = (a, b) => (b.time ?? -Infinity) - (a.time ?? -Infinity) || b.id - a.id;
export const chronological = (a, b) => (a.time ?? Infinity) - (b.time ?? Infinity) || a.id - b.id;

// Resolve duplicate folder names once per visible scope. Do not expose
// hidden folders or use a representative branch color as project identity.
function projectTitles(projects) {
  const names = new Map();
  let folders = [...projects.values()].map(([item]) => item);
  for (let depth = 1; folders.length; depth++) {
    const counts = new Map();
    for (const item of folders) {
      const path = item.project_path || item.project_name || 'Unknown project';
      const name = depth === 1 && item.project_name ? item.project_name : path.split('/').slice(-depth).join('/');
      names.set(item.project_key, name);
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    folders = folders.filter(item => {
      const name = names.get(item.project_key);
      return counts.get(name) > 1 && item.project_path && name !== item.project_path;
    });
  }
  return names;
}

export function catalog(rows, edges, hidden) {
  const sessions = new Map(), projects = new Map(), branches = new Map();
  const incoming = new Map(), outgoing = new Map(), related = new Map();
  const keys = new Set();
  for (const row of rows) {
    const name = row.git_branch?.trim();
    const branch = name && name !== 'HEAD' ? name : '';
    const key = JSON.stringify([row.project_key, branch]);
    keys.add(key);
    if (hidden.has(row.project_key)) continue;
    const stamp = Date.parse(row.observed_at);
    const item = { ...row, branch, key, time: Number.isFinite(stamp) ? stamp : null };
    sessions.set(item.id, item);
    if (!projects.has(row.project_key)) projects.set(row.project_key, []);
    projects.get(row.project_key).push(item);
    if (!branches.has(key)) branches.set(key, []);
    branches.get(key).push(item);
    incoming.set(item.id, []);
    outgoing.set(item.id, []);
    related.set(item.id, []);
  }
  const links = [], switches = new Set();
  for (const edge of edges) {
    const a = sessions.get(edge.from), b = sessions.get(edge.to);
    if (!a || !b || !a.project_key || a.project_key !== b.project_key) continue;
    links.push(edge);
    if (edge.kind === 'flow') {
      outgoing.get(a.id).push(edge);
      if (edge.separate_from?.length) switches.add(a.id);
      incoming.get(b.id).push(edge);
    } else {
      related.get(a.id).push(edge);
      related.get(b.id).push(edge);
    }
  }
  for (const group of branches.values()) group.sort(recent);
  const groups = [...branches.values()].sort((a, b) => recent(a[0], b[0]));
  // The same palette index belongs to a branch everywhere in the dialog.
  const colors = new Map([...keys].sort().map((key, index) => [key, index]));
  const degree = id => incoming.get(id).length + outgoing.get(id).length + related.get(id).length;
  const splits = new Set();
  for (const [id, next] of outgoing) if (next.length > 1) splits.add(id);
  return { sessions, projects, projectTitles: projectTitles(projects), branches, groups, colors,
    links, incoming, outgoing, related, degree, splits, switches };
}

// Search narrows the starting points, never the evidence or destinations
// available after choosing one. Folder focus is independent of visibility.
export function browse(graph, { project, query, tab }) {
  const members = graph.projects.get(project);
  const folder = members?.[0];
  const text = query.trim().toLowerCase();
  const rows = members ?? graph.sessions.values();
  const sessions = [...rows].filter(item => !text ||
    [item.title, item.branch, item.project_name, item.project_path]
      .some(value => value?.toLowerCase().includes(text))).sort(recent);
  const splits = sessions.filter(item => graph.splits.has(item.id));
  const keys = new Set(sessions.map(item => item.key));
  const groups = graph.groups.filter(group => keys.has(group[0].key));
  const results = tab === 'splits' ? splits : sessions;
  const matches = folder || text || tab === 'splits' ? new Set(results.map(item => item.id)) : null;
  return { folder, sessions, groups, splits, matches };
}

// A Session may contain several tasks. A separate_from entry names an
// arrival that cannot use this exit. Apply the same rule in reverse.
function* walk(graph, selected, starts, { backward = false, compare = false } = {}) {
  const pending = starts.map(edge => ({ edge, arm: edge.to, depth: 0 }));
  const visited = new Map();
  for (const step of pending) {
    const { edge, arm } = step;
    const id = backward ? edge.from : edge.to;
    if (id === selected) continue;
    // Most nodes need just one visit. Only where routes diverge by
    // question does a different arrival change the possible next steps.
    const key = graph.switches.has(id) ? edge : id;
    if (visited.has(key)) {
      const previous = visited.get(key);
      if (!compare || previous === arm || previous === null) continue;
      // Two distinct arms suffice to prove a shared destination.
      visited.set(key, null);
    } else visited.set(key, arm);
    const exits = backward
      ? graph.incoming.get(id).filter(prev => !edge.separate_from?.includes(prev.from))
      : graph.outgoing.get(id).filter(next => !next.separate_from?.includes(edge.from));
    yield { id, step, exits };
    for (const next of exits) pending.push({ edge: next, arm, parent: step, depth: step.depth + 1 });
  }
}

export function trace(graph, selected, via) {
  const ids = new Set([selected]), edges = new Set(), ends = new Set();
  const viaById = new Map();
  const previous = graph.incoming.get(selected);
  const next = graph.outgoing.get(selected);
  const entry = previous.find(edge => edge.from === via);
  const exit = next.find(edge => edge.to === via);
  const earlier = [], later = [], other = [];
  const separated = (before, after) => after?.separate_from?.includes(before?.from);
  // On the arrival side, a different question or a disjoint set of
  // supported turns belongs in Other questions. A direct selection with
  // no arrival still shows every connection.
  function different(edge, arrival, side, across, blocked) {
    if (!arrival || arrival === edge) return false;
    const here = arrival.questions?.[side], there = edge.questions?.[side];
    if (here && there && here !== there) return true;
    return across.some(opposite => blocked(edge, opposite) !== blocked(arrival, opposite)) &&
      !across.some(opposite => !blocked(edge, opposite) && !blocked(arrival, opposite));
  }
  for (const edge of previous) {
    const separate = separated(edge, exit) || different(edge, entry, 'to', next, separated);
    (separate ? other : earlier).push(edge);
  }
  for (const edge of next) {
    const separate = separated(entry, edge) || different(edge, exit, 'from', previous, (a, b) => separated(b, a));
    (separate ? other : later).push(edge);
  }
  // Never turn back into a sibling when crossing a join.
  for (const backward of [false, true]) {
    const starts = backward ? earlier : later;
    // A date represents one Session. Never choose an arbitrary question
    // at a join where more than one route reaches that date.
    const include = edge => {
      edges.add(edge);
      const id = backward ? edge.from : edge.to;
      const from = backward ? edge.to : edge.from;
      if (id !== selected) viaById.set(id, !viaById.has(id) || viaById.get(id) === from ? from : null);
    };
    for (const edge of starts) include(edge);
    for (const { id, exits } of walk(graph, selected, starts, { backward })) {
      ids.add(id);
      for (const edge of exits) include(edge);
      if (!backward && !exits.length) ends.add(id);
    }
  }
  const items = [...ids].map(id => graph.sessions.get(id)).sort(chronological);
  const tips = [...ends].map(id => graph.sessions.get(id)).sort(recent);
  const adjacent = new Set(graph.related.get(selected).map(e => e.from === selected ? e.to : e.from));
  return { ids, edges, items, tips, adjacent, earlier, later, other, viaById, arrival: entry || exit };
}

// Keep the shortest supported route and its own arrival question, even
// when another arm reaches a different question in the very same Session.
export function continuations(graph, selected, first) {
  const starts = graph.outgoing.get(selected).filter(edge => edge.to === first);
  const endings = new Map();
  for (const { id, step, exits } of walk(graph, selected, starts)) {
    if (!exits.length && !endings.has(id)) endings.set(id, step);
  }
  return {
    ends: [...endings.keys()].filter(id => id !== first).map(id => graph.sessions.get(id)).sort(recent),
    arrival: id => endings.get(id)?.edge,
    distance: id => endings.get(id).depth,
    steps(id) {
      const items = [];
      for (let step = endings.get(id); step?.parent; step = step.parent) {
        items.push(graph.sessions.get(step.edge.to));
      }
      return items.reverse();
    },
  };
}

export function sharedEnds(graph, selected, starts = graph.outgoing.get(selected)) {
  const first = new Map(), shared = new Set();
  if (starts.length < 2) return shared;
  for (const { id, step, exits } of walk(graph, selected, starts, { compare: true })) {
    if (exits.length) continue;
    if (!first.has(id)) first.set(id, step.arm);
    else if (first.get(id) !== step.arm) shared.add(id);
  }
  return shared;
}

// Weighted recursive partitioning keeps different launch folders apart
// without inventing project nodes or links for empty space.
function partition(groups, x, y, w, h, place) {
  if (groups.length === 1) { place(groups[0], x, y, w, h); return; }
  const weight = group => Math.sqrt(group.length) + group.length * 0.4;
  const total = groups.reduce((sum, group) => sum + weight(group), 0);
  let count = 0, first = 0;
  while (count < groups.length - 1 && first < total / 2) first += weight(groups[count++]);
  const split = first / total;
  if (w > h) {
    partition(groups.slice(0, count), x, y, w * split, h, place);
    partition(groups.slice(count), x + w * split, y, w * (1 - split), h, place);
  } else {
    partition(groups.slice(0, count), x, y, w, h * split, place);
    partition(groups.slice(count), x, y + h * split, w, h * (1 - split), place);
  }
}

// One local modularity pass, repeated to a fixed point or a bounded iteration
// count. Use one undirected vote per distinct pair, ignoring self-links. The
// original directed evidence is used separately when drawing and navigating.
function communities(points, resolution) {
  const masses = points.map(p => p.degree);
  const total = masses.reduce((a, b) => a + b, 0);
  points.forEach((p, i) => { p.group = i; });
  for (let pass = 0; total && pass < 16; pass++) {
    let moved = false;
    for (const p of points) {
      const counts = new Map([[p.group, 0]]);
      for (const n of p.adjacent) counts.set(n.group, (counts.get(n.group) || 0) + 1);
      masses[p.group] -= p.degree;
      let best = p.group, score = -Infinity;
      for (const [key, count] of counts) {
        const next = count - resolution * masses[key] * p.degree / total;
        if (next > score + 1e-9) { best = key; score = next; }
      }
      moved ||= best !== p.group;
      p.group = best;
      masses[best] += p.degree;
    }
    if (!moved) break;
  }
  const members = new Map();
  for (const p of points) {
    if (!members.has(p.group)) members.set(p.group, []);
    members.get(p.group).push(p);
  }
  const groups = [...members.values()].sort((a, b) => b.length - a.length);
  groups.forEach((group, i) => {
    group.sort((a, b) => b.degree - a.degree);
    for (const p of group) p.group = i + 1;
  });
  return groups;
}

// Layout depth uses unordered shortest steps. Each disconnected component
// starts at its own highest-degree object, independent of the current selection.
function depthBands(points) {
  const roots = [...points].sort((a, b) => b.degree - a.degree);
  for (const root of roots) {
    if (root.layer !== undefined) continue;
    root.layer = 0;
    const queue = [root];
    for (const p of queue) {
      for (const n of p.adjacent) {
        if (n.layer !== undefined) continue;
        n.layer = p.layer + 1;
        queue.push(n);
      }
    }
    const mid = queue.at(-1).layer / 2;
    for (const p of queue) p.band = p.layer - mid;
  }
}

// Vertical spread uses group-local distance from a hub, independent of
// link direction and date. Preserve left-to-right order within each folder.
function columns(groups, width, height) {
  const linked = groups.filter(group => group[0].degree).map(members => ({
    members, x: members.reduce((sum, p) => sum + p.homeX, 0) / members.length,
    r: Math.sqrt(members.length) * 22 + 19,
  })).sort((a, b) => a.x - b.x);
  const total = linked.reduce((sum, g) => sum + g.r, 0);
  const span = Math.min(width * 0.94, width * (0.42 + 0.16 * linked.length));
  let left = -span / 2;
  for (const { members, r } of linked) {
    const width = span * r / total;
    const center = left + width / 2;
    left += width;
    const hub = members[0], distance = new Map([[hub, 0]]);
    for (const [p, level] of distance) {
      for (const q of p.adjacent) {
        if (p.group === q.group && !distance.has(q)) distance.set(q, level + 1);
      }
    }
    const order = [...members].sort((a, b) => (distance.get(a) ?? Infinity) - (distance.get(b) ?? Infinity)
      || b.degree - a.degree || a.item.id - b.item.id);
    const tall = height * Math.min(0.85, 0.18 + Math.sqrt(order.length) * 0.129);
    const drift = Math.sin(1.74 * hub.group) * (height - tall) * 0.28;
    order.forEach((p, rank) => {
      p.columnX = center + Math.cos((rank + p.group * 3) * turn) * Math.min(35, width * 0.25);
      p.columnY = drift + (rank - (order.length - 1) / 2) / Math.max(1, order.length - 1) * tall;
    });
  }
}

function relax(points, groups, springs, length, tuning) {
  const spread = tuning.unfold / 100;
  const { repulsion, attraction, gravity, cohesion, friction, axis, depthPull, spacing } = tuning;
  const depth = axis !== 'free' && depthPull > 0;
  if (depth) depthBands(points);
  const sign = axis === 'left' || axis === 'up' ? -1 : 1;
  const rest = length * tuning.length / 35;
  const inertia = 1 - friction / 100;
  // Only nearby points repel one another. Cap each cell's work even
  // during the first few passes through a dense, nearly coincident set.
  const passes = points.length > 3000 ? 8 : points.length > 500 ? 24 : 64;
  const cell = length * (0.6 + 0.75 * Math.sqrt(repulsion / 100)) * (1 - 0.42 * spread);
  for (let t = 0; t < passes; t++) {
    const grid = new Map();
    for (const members of groups) {
      let x = 0, y = 0;
      for (const p of members) { x += p.x; y += p.y; }
      x /= members.length; y /= members.length;
      for (const p of members) {
        p.dx = (p.homeX - p.x) * 0.023 - p.x * 0.00016 * gravity + (x - p.x) * 0.00048 * cohesion;
        p.dy = (p.homeY - p.y) * 0.023 - p.y * 0.00016 * gravity + (y - p.y) * 0.00048 * cohesion;
        if (spread && p.degree) {
          p.dx += (p.columnX - p.x) * 0.7 * spread;
          p.dy += (p.columnY - p.y) * 0.4 * spread;
        }
        if (depth && p.degree) {
          const step = length * spacing / 100, pull = depthPull * 0.0037;
          if (axis === 'outward') {
            const motion = (p.layer * step / (Math.hypot(p.x, p.y) || 1) - 1) * pull;
            p.dx += p.x * motion; p.dy += p.y * motion;
          } else if (axis === 'left' || axis === 'right') {
            p.dx += (p.band * sign * step - p.x) * pull;
          } else {
            p.dy += (p.band * sign * step - p.y) * pull;
          }
        }
      }
    }
    for (const p of points) {
      const x = Math.floor(p.x / cell), y = Math.floor(p.y / cell);
      for (let i = x - 1; i <= x + 1; i++) {
        for (let j = y - 1; j <= y + 1; j++) {
          const near = grid.get(i + j * 100000);
          if (!near) continue;
          for (const q of near) {
            const dx = p.x - q.x, dy = p.y - q.y;
            const d = Math.sqrt(dx * dx + dy * dy) || 0.001;
            if (d >= cell) continue;
            const k = (cell / d - 1) * 0.0016 * repulsion;
            p.dx += dx * k; p.dy += dy * k;
            q.dx -= dx * k; q.dy -= dy * k;
          }
        }
      }
      const key = x + y * 100000;
      if (!grid.has(key)) grid.set(key, []);
      if (grid.get(key).length < 16) grid.get(key).push(p);
    }
    for (const [p, q] of springs) {
      const dx = p.x - q.x, dy = p.y - q.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const stiffness = p.group === q.group ? 0.00135 * (1 - 0.75 * spread) : 0.00028 * (1 - 0.94 * spread);
      const k = (1 - rest / d) * stiffness * attraction * Math.min(1, 7 / Math.sqrt(p.degree * q.degree));
      p.dx -= dx * k; p.dy -= dy * k;
      q.dx += dx * k; q.dy += dy * k;
    }
    const limit = length * (0.16 * (1 - t / passes) + 0.01);
    for (const p of points) {
      p.vx = clamp(p.dx + inertia * p.vx, -limit, limit);
      p.vy = clamp(p.dy + inertia * p.vy, -limit, limit);
      p.x += p.vx; p.y += p.vy;
    }
  }
}

export function layout(graph, width, height, tuning = defaults) {
  let groupIndex = 0;
  const positions = new Map();
  const projects = [...graph.projects.values()].sort((a, b) =>
    b.length - a.length || a[0].project_key.localeCompare(b[0].project_key));
  if (!projects.length) return positions;
  partition(projects, 0, 0, width, height, (members, x, y, w, h) => {
    const branchKeys = [...new Set(members.map(item => item.key))].sort((a, b) =>
      graph.branches.get(b).length - graph.branches.get(a).length || a.localeCompare(b));
    const points = [], springs = [];
    const spacing = Math.sqrt(w * h / members.length) * 0.57;
    branchKeys.forEach((key, i) => {
      const group = graph.branches.get(key);
      const radius = branchKeys.length === 1 ? 0 : 0.38 * Math.sqrt((i + 0.45) / branchKeys.length);
      const cx = Math.cos(i * turn + 2.9) * w * radius, cy = Math.sin(i * turn + 2.9) * h * radius;
      const span = Math.sqrt(group.length / members.length) * 0.41;
      group.forEach((item, j) => {
        const phase = j * turn + i * 1.7 - 0.4;
        const r = group.length === 1 ? 0 : span * Math.sqrt((j + 0.3) / group.length);
        const homeX = cx + w * r * Math.cos(phase), homeY = cy + h * r * Math.sin(phase);
        const p = { item, x: homeX, y: homeY, homeX, homeY, vx: 0, vy: 0, adjacent: new Set() };
        positions.set(item.id, p);
        points.push(p);
      });
    });
    for (const p of points) {
      const id = p.item.id;
      for (const edge of [...graph.outgoing.get(id), ...graph.related.get(id)]) {
        if (edge.from !== id || edge.to === id) continue;
        const q = positions.get(edge.to);
        if (p.adjacent.has(q)) continue;
        p.adjacent.add(q); q.adjacent.add(p);
        springs.push([p, q]);
      }
    }
    for (const p of points) p.degree = p.adjacent.size;
    const groups = communities(points, tuning.resolution);
    if (tuning.unfold) columns(groups, w, h);
    if (points.length > 1) relax(points, groups, springs, spacing, tuning);
    // Give even isolated sessions a distinct group. A drag cannot cross
    // launch folders just because they have groups with the same local rank.
    for (const group of groups) {
      groupIndex++;
      for (const p of group) {
        p.group = groupIndex;
      }
    }
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of points) {
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    const fraction = 0.8 - 0.5 / Math.sqrt(points.length);
    const scaleX = w * fraction / Math.max(x1 - x0, w * 0.78);
    const scaleY = h * fraction / Math.max(y1 - y0, h * 0.78);
    for (const p of points) {
      positions.set(p.item.id, {
        item: p.item, degree: p.degree, group: p.group,
        adjacent: [...p.adjacent].map(n => n.item.id),
        x: x + w / 2 + (p.x - (x0 + x1) / 2) * scaleX,
        y: y + h / 2 + (p.y - (y0 + y1) / 2) * scaleY,
        z: (0.167 * Math.sin(p.group * 2.4) + 0.087 * Math.sin(p.item.id * 1.58 + p.group)) * width,
      });
    }
  });
  return positions;
}
