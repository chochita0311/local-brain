import { distanceInk } from './session-constellation-space.js';

const limit = (n, min, max) => Math.max(min, Math.min(max, n));
const overlaps = (a, b) => a.x < b.r && a.r > b.x && a.y < b.b && a.b > b.y;

// Count nearby light in screen pixels. Bringing a distant star into view
// must not dim the entire field. The star itself stays at full intensity.
function haloDensity(points, width) {
  const cell = 24, stride = Math.ceil(width / cell) + 8;
  const key = p => Math.floor(p.x / cell) + Math.floor(p.y / cell) * stride;
  const buckets = new Map();
  for (const p of points) {
    const index = key(p);
    if (!buckets.has(index)) buckets.set(index, []);
    buckets.get(index).push(p);
  }
  return p => {
    const center = key(p);
    let crowd = 0;
    for (let row = -1; row <= 1; row++) {
      for (let col = -1; col <= 1; col++) {
        const group = buckets.get(center + row * stride + col);
        if (!group) continue;
        for (const q of group) {
          if (p === q) continue;
          const d2 = (p.x - q.x) ** 2 + (p.y - q.y) ** 2;
          crowd += Math.max(0, 1 - d2 / (cell * cell));
          if (crowd >= 16) return 16;
        }
      }
    }
    return crowd;
  };
}

export function spacePalette(root) {
  const style = getComputedStyle(root);
  const token = name => style.getPropertyValue('--constellation-' + name).trim();
  const groups = token('groups').split(',').map(color => color.trim());
  return {
    groups, ground: token('ground'), ink: token('ink'), muted: token('muted'),
    edge: token('edge'), selected: token('selected'), flow: token('flow'),
    font: style.getPropertyValue('--type-body-font').trim(),
  };
}

// Cache each colored light once. Dense inventories use the same luminous
// points without allocating thousands of gradients on every pointer move.
function lamps(color) {
  function sprite(size, stops) {
    const source = document.createElement('canvas');
    source.width = source.height = size;
    const ctx = source.getContext('2d');
    const r = size / 2;
    const ink = ctx.createRadialGradient(r, r, 0, r, r, r);
    for (const [stop, value] of stops) ink.addColorStop(stop, value);
    ctx.fillStyle = ink;
    ctx.arc(r, r, r, 0, 2 * Math.PI);
    ctx.fill();
    return source;
  }
  const tint = amount => '#' + color.slice(1).match(/../g).map(pair => {
    const c = parseInt(pair, 16);
    return Math.round(c + (255 - c) * amount).toString(16).padStart(2, '0');
  }).join('');
  return {
    star: sprite(64, [[0, tint(0.87)], [0.22, tint(0.47)], [0.54, tint(0.05)],
      [0.77, color + 'e8'], [0.92, color + '8f'], [1, color + '14']]),
    glow: sprite(80, [[0, color], [0.32, color + '85'], [1, color + '00']]),
    halo: sprite(192, [[0, color], [0.42, color + '85'], [0.76, color + '1f'], [1, color + '00']]),
  };
}

// Long branch names frequently differ only by a ticket or version suffix.
export function shortName(text, width, measure) {
  if (measure(text) <= width) return text;
  const chars = Array.from(text);
  let min = 1, max = Math.min(64, chars.length - 1), result = '…';
  while (min <= max) {
    const count = (min + max) >> 1;
    const end = Math.ceil(count * 0.4);
    const label = chars.slice(0, count - end).join('') + '…' + chars.slice(-end).join('');
    if (measure(label) <= width) { result = label; min = count + 1; }
    else max = count - 1;
  }
  return result;
}

// A repeated project name has a distinguishing parent. Shortening the
// whole path can drop the parent's ticket or version at the slash.
function shortProjectName(text, width, measure) {
  const slash = text.indexOf('/');
  if (slash < 1 || measure(text) <= width) return shortName(text, width, measure);
  const parent = shortName(text.slice(0, slash), width * 0.48, measure) + '/';
  return parent + shortName(text.slice(slash + 1), width - measure(parent), measure);
}

// Keep the differing part of a long parent visible. If several siblings
// diverge together, preserve their first difference and split them again.
export function projectHeadings(titles, width, measure) {
  const labels = new Map();
  function abbreviate(names, prefix) {
    const groups = new Map(), room = width - measure(prefix);
    for (const [key, text] of names) {
      const label = prefix ? prefix + shortName(text, room, measure) : shortProjectName(text, width, measure);
      labels.set(key, label);
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(key);
    }
    for (const keys of groups.values()) {
      if (keys.length < 2) continue;
      const paths = keys.map(key => Array.from(names.get(key)));
      let start = 0;
      while (paths[0][start] && paths.every(path => path[start] === paths[0][start])) start++;
      if (!start || paths.every(path => path.length === start)) continue;
      const head = prefix ? prefix + paths[0][0] + (start > 1 ? '…' : '') : '…';
      if (measure(head + '…') > width) continue;
      abbreviate(new Map(keys.map((key, i) => [key, paths[i].slice(start).join('')])), head);
    }
  }
  abbreviate(titles, '');
  return labels;
}

export function makePainter(ctx, palette) {
  const lights = new Map([...palette.groups, palette.selected].map(color => [color, lamps(color)]));
  let hit = [], labelsHit = [];

  function arrow(from, to, color, strength, directed, highlighted, tuning) {
    const dx = to.x - from.x, dy = to.y - from.y, distance = Math.hypot(dx, dy);
    if (distance < from.r + to.r + 3) return;
    const ux = dx / distance, uy = dy / distance;
    const x = to.x - ux * (to.r + 2), y = to.y - uy * (to.r + 2);
    ctx.beginPath();
    ctx.moveTo(from.x + ux * (from.r + 1), from.y + uy * (from.r + 1));
    ctx.lineTo(x, y);
    ctx.lineWidth = (strength ? 1.9 : 1.1) * tuning.weight / 100;
    ctx.strokeStyle = color;
    ctx.stroke();
    const size = (strength ? 7 : 4.5) * Math.sqrt(tuning.weight / 100);
    if (tuning.arrows === 'off' || (tuning.arrows === 'focus' && !highlighted)) return;
    if (!directed || distance < 3 * size) return;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - size * (ux + uy * 0.47), y - size * (uy - ux * 0.47));
    ctx.lineTo(x - size * (ux - uy * 0.47), y - size * (uy + ux * 0.47));
    ctx.fillStyle = color;
    ctx.fill();
  }

  function shine(source, p, radius, intensity) {
    ctx.globalAlpha = limit(intensity, 0, 1);
    ctx.drawImage(source, p.x - radius, p.y - radius, radius * 2, radius * 2);
  }
  function illuminate(p, crowd, scale, tuning) {
    const light = lights.get(p.color);
    const power = tuning.glow / 100 * (0.55 + 0.45 * p.ink.light) * (p.dim ? 0.12 : p.bright ? 1.17 : 1);
    const halo = Math.max(15, 38 * scale, 3 * p.r) * tuning.spread / 100;
    const density = 1 / (1 + crowd * 0.28);
    // Keep the core bright between close neighbors, with enough dark
    // space around it to distinguish stars at high local density.
    const near = Math.max(8.8 - Math.max(0, crowd - 4) * 0.25, 2.25 * p.r);
    const soften = tuning.blur * 0.66;
    shine(light.halo, p, halo + soften, power * 0.45 * density * halo / (halo + soften));
    shine(light.glow, p, near + soften, power * 1.19 * near / (near + soften));
  }
  function star(p, hovered) {
    const { x, y, r, selected, item } = p;
    shine(lights.get(p.color).star, p, r, p.dim ? 0.32 : p.ink.dot);
    if (p.pinned) {
      const d = r + 6;
      ctx.beginPath();
      ctx.moveTo(x, y - d); ctx.lineTo(x + d, y); ctx.lineTo(x, y + d); ctx.lineTo(x - d, y);
      ctx.closePath();
      ctx.lineWidth = 1; ctx.strokeStyle = palette.ink; ctx.stroke();
    }
    if (selected || item.pinned_at || item.id === hovered) {
      ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2);
      ctx.lineWidth = selected ? 2 : 1;
      ctx.strokeStyle = selected ? palette.selected : palette.ink;
      ctx.stroke();
    }
  }
  function labels(graph, focus, camera, tuning, width, height) {
    labelsHit = [];
    const groups = new Set();
    const candidates = hit.filter(p => !p.dim).sort((a, b) => b.rank - a.rank || a.item.id - b.item.id);
    const capacity = Math.max(3, Math.floor(width * height / 41000));
    const large = width > 560;
    const overview = tuning.groupLabels && !focus.selected && !focus.branch &&
      (!focus.matches || focus.folderOverview) && camera.zoom <= 1.6;
    const multi = graph.projects.size > 1 && !focus.folder;
    const cap = Math.min(large ? 186 : 116, width * 0.44);
    const measure = value => ctx.measureText(value).width;
    let projects;
    const named = new Set();
    ctx.textBaseline = 'middle';
    // Project and branch headings have their own budget. Quiet suppresses
    // these headings without removing the ordinary Session names.
    if (overview) {
      const anchors = headingAnchors();
      if (multi) {
        ctx.font = '600 ' + tuning.groupSize + 'px ' + palette.font;
        const titles = new Map();
        for (const {item} of anchors) titles.set(item.project_key, graph.projectTitles.get(item.project_key));
        projects = projectHeadings(titles, cap, measure);
      }
      captions(anchors, true, Math.min(20, Math.ceil(capacity / 2)));
    }
    captions(candidates.slice(0, 180), false, Math.min(tuning.labels, overview ? 1 : capacity - labelsHit.length));

    // Try the outer stars of every visible group. Sampling the first few
    // hundred highly connected stars can omit entire smaller projects.
    function headingAnchors() {
      const bounds = new Map();
      for (const p of candidates) {
        const key = multi ? p.item.project_key : p.item.key;
        if (!bounds.has(key)) bounds.set(key, { left: p, right: p, top: p, bottom: p });
        const box = bounds.get(key);
        if (p.x < box.left.x) box.left = p;
        if (p.x > box.right.x) box.right = p;
        if (p.y < box.top.y) box.top = p;
        if (p.y > box.bottom.y) box.bottom = p;
      }
      return [...bounds.values()].slice(0, 45).flatMap(box =>
        [...new Set(Object.values(box))].sort((a, b) => b.rank - a.rank));
    }

    function captions(anchors, heading, limit) {
      const start = labelsHit.length;
      for (const p of anchors) {
        if (labelsHit.length - start >= limit) break;
        const { item, color, selected } = p;
        const group = multi ? item.project_key : item.key;
        if (named.has(item.id) || (heading && groups.has(group))) continue;
        if (!heading && overview && !p.bright) continue;
        if (focus.selected && ((!p.bright && candidates.length > 7) || (camera.zoom < 1.1 && !p.immediate))) continue;
        const text = heading ? item.branch || 'No recorded branch' : item.title || 'Untitled';
        const size = heading ? tuning.groupSize : ((large ? 13 : 11) + (selected ? 1 : 0)) * tuning.labelSize / 100;
        ctx.font = (selected ? '700 ' : '600 ') + size + 'px ' + palette.font;
        const name = heading && multi ? projects.get(group) : shortName(text, cap, measure);
        const length = measure(name);
        const side = p.x > width / 2 ? 1 : -1;
        const dy = p.y > height / 2 ? 1 : -1;
        for (const [sx, sy] of [[side, dy], [-side, dy], [side, -dy], [-side, -dy], [side, 0], [-side, 0]]) {
          const x = p.x + sx * (large ? 30 : 18), y = p.y + sy * (large ? 29 : 19);
          const left = x - (sx < 0 ? length : 0);
          const box = { x: left - 5, r: left + length + 5, y: y - size * 0.8, b: y + size * 0.8 };
          if (box.x < 4 || box.r > width - 4 || box.y < 4 || box.b > height - 4) continue;
          if (labelsHit.some(other => overlaps(other, box))) continue;
          if (hit.some(q => q !== p && q.x > box.x - q.r && q.x < box.r + q.r &&
            q.y > box.y - q.r && q.y < box.b + q.r && (q.active || !p.active))) continue;
          ctx.beginPath();
          ctx.setLineDash([2, 3]);
          ctx.moveTo(p.x + sx * (p.r + 2), p.y + sy * (p.r + 2));
          ctx.lineTo(x - sx * 5, y);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
          ctx.lineJoin = 'round'; ctx.lineWidth = 4; ctx.strokeStyle = palette.ground;
          ctx.strokeText(name, left, y);
          ctx.fillStyle = selected ? palette.selected : heading && !multi ? color : heading || p.active ? palette.ink : palette.muted;
          ctx.fillText(name, left, y);
          labelsHit.push({ ...box, id: item.id, heading: heading ? (multi ? 'project' : 'branch') : null });
          named.add(item.id);
          if (heading) groups.add(group);
          break;
        }
      }
    }
  }
  function draw(scene, graph, focus, camera, tuning, hovered, motion) {
    const { width, height, byId: positions } = scene;
    ctx.clearRect(0, 0, width, height);
    const drawn = new Map();
    const { selected, path, branch, matches } = focus;
    // Give direct neighbors priority when a long trace fills the field.
    const direct = new Set();
    if (path) {
      for (const edge of path.earlier) direct.add(edge.from);
      for (const edge of path.later) direct.add(edge.to);
    }
    const targetCount = path?.ids.size || graph.branches.get(branch)?.length || matches?.size || 0;
    const crowded = targetCount > Math.max(12, width * height * camera.zoom / 5200);
    hit = [];
    for (const [id, point] of positions) {
      const { item } = point;
      const current = id === selected;
      const adjacent = path?.adjacent.has(id);
      const active = current || id === hovered || path?.ids.has(id) || adjacent ||
        (!path && branch && item.key === branch) || matches?.has(id);
      const dim = !!(path || branch || matches) && !active;
      const bright = active && (!crowded || current || id === hovered || adjacent || direct.has(id));
      const degree = point.degree;
      const ink = distanceInk(point.depth, width, tuning.atmosphere);
      const r = Math.max(current ? 7 : bright ? 4.7 : (tuning.glow ? 2.3 : 1.4) * tuning.size / 90,
        point.r * point.factor * limit(Math.sqrt(camera.zoom), 0.9, 1.55));
      const offset = motion?.get(id);
      const x = width * (0.5 + camera.x) + (point.x + (offset?.x || 0) - width / 2) * camera.zoom;
      const y = height * (0.5 + camera.y) + (point.y + (offset?.y || 0) - height / 2) * camera.zoom;
      const color = current ? palette.selected : palette.groups[graph.colors.get(item.key) % palette.groups.length];
      const p = { x, y, ink, r, pinned: point.pinned, item, color, selected: current, active, bright, dim,
        immediate: current || id === hovered || direct.has(id),
        rank: (current ? 10000 : id === hovered ? 5000 : direct.has(id) ? 1000 : active ? 500 : 0) +
          (item.pinned_at ? 25 : 0) + degree + Math.min(20, graph.branches.get(item.key).length) };
      drawn.set(id, p);
      if (p.x >= -r && p.x <= width + r && p.y >= -r && p.y <= height + r) hit.push(p);
    }
    if (tuning.glow) {
      // A shrinking projection packs the same lights into fewer pixels.
      // Keep the background translucent even when many halos overlap.
      const spacing = Math.sqrt(width * height / Math.max(1, positions.size)) * camera.zoom;
      const scale = limit(spacing / 87, 0.32, 1.25);
      const densityAt = haloDensity(hit, width);
      for (const p of hit) illuminate(p, densityAt(p), scale, tuning);
    }
    const opacity = (a, b, amount) => Math.min(1, amount * tuning.opacity / 85 * Math.min(a.ink.link, b.ink.link));
    const highlighted = [];
    const density = limit(Math.sqrt(width * height / Math.max(1, hit.length)) / 46, 0.28, 1);
    let remaining = Math.max(180, Math.round(width * height / 850 * density));
    for (const edge of graph.links) {
      const a = drawn.get(edge.from), b = drawn.get(edge.to);
      if (Math.max(a.x, b.x) < 0 || Math.min(a.x, b.x) > width ||
          Math.max(a.y, b.y) < 0 || Math.min(a.y, b.y) > height) continue;
      const directed = edge.kind === 'flow';
      const atSelection = (a.selected || b.selected) && (!directed || path?.edges.has(edge));
      const near = atSelection || (hovered !== selected && (a.item.id === hovered || b.item.id === hovered));
      if (near || path?.edges.has(edge)) { highlighted.push([a, b, directed, near]); continue; }
      if (!directed || remaining-- <= 0) continue;
      ctx.globalAlpha = opacity(a, b, (a.dim || b.dim ? 0.13 : 0.55) * density);
      arrow(a, b, palette.edge, false, true, !!branch && a.active && b.active, tuning);
    }
    for (const [a, b, directed, near] of highlighted) {
      ctx.globalAlpha = opacity(a, b, near ? 1.2 : 0.76);
      arrow(a, b, directed ? palette.flow : palette.muted, near, directed, true, tuning);
    }
    for (const p of hit) if (!p.active) star(p, hovered);
    for (const p of hit) if (p.active && !p.selected) star(p, hovered);
    for (const p of hit) if (p.selected) star(p, hovered);
    ctx.globalAlpha = 1;
    labels(graph, focus, camera, tuning, width, height);
  }
  function nearest(point, radius) {
    let found = null, best = radius, inside = null, closest = Infinity;
    for (const p of hit) {
      const d = Math.hypot(p.x - point.x, p.y - point.y);
      if (d <= p.r + 2 && d < closest) { closest = d; inside = p; }
      if (d < best) { best = d; found = p; }
    }
    if (!inside) {
      const label = labelsHit.find(box => point.x >= box.x && point.x <= box.r && point.y >= box.y && point.y <= box.b);
      if (label) return { id: label.id, heading: label.heading };
    }
    return { id: (inside || found)?.item.id ?? null, heading: null };
  }
  return { draw, hit: nearest };
}
