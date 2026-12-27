import assert from 'node:assert/strict';
import { test } from 'node:test';
import { browse, catalog, continuations, layout, sharedEnds, trace } from '../apps/web/static/session-constellation-layout.js';
import { direction, evidenceSummary, explain } from '../apps/web/static/session-constellation-inspector.js';

import { applyPreset, defaults, tuningFor } from '../apps/web/static/session-constellation-tuning.js';
import { makePainter, projectHeadings, shortName } from '../apps/web/static/session-constellation-paint.js';
import { wheelFactor, wheelIntent } from '../apps/web/static/session-constellation-gestures.js';
import {
  distanceInk, frontView, lensFor, place, projectScene, pullPlan, pullTargets, restoreSpace, springStep, turn,
} from '../apps/web/static/session-constellation-space.js';

const session = (id, git_branch = 'topic', project_key = '/shop') => ({
  id, project_key, git_branch, title: 'Session ' + id,
  observed_at: new Date(Date.UTC(2026, 0, id * 12)).toISOString(),
});
const flow = (from, to, kind = 'flow') => ({ from, to, kind });
const ids = rows => rows.map(row => row.id);

test('splits find same-branch work and narrow starting points without pruning the paths', () => {
  const rows = [session(1), session(2), session(3), session(4, 'main'),
    session(5, 'topic', '/two'), session(6, 'other', '/two'), session(7, 'main', '/two')];
  const links = [flow(1, 2), flow(1, 3), flow(2, 4), flow(2, 3, 'related'), flow(2, 5),
    flow(5, 6), flow(5, 7)];
  const graph = catalog(rows, links, new Set());
  assert.deepEqual([...graph.splits], [1, 5]);
  const all = browse(graph, { tab: 'splits', query: '' });
  assert.deepEqual([...all.matches], [5, 1]);
  assert.equal(all.sessions.length, 7);
  const focused = browse(graph, { tab: 'splits', query: 'TOPIC', project: '/shop' });
  assert.deepEqual([...focused.matches], [1]);
  assert.equal(focused.groups.length, 1);
  assert.deepEqual(ids(focused.sessions), [3, 2, 1]);
  const moved = catalog(rows.map(row => row.id === 3 ? { ...row, project_key: '/two' } : row), links, new Set());
  const restored = browse(moved, { tab: 'sessions', query: '', project: focused.folder.project_key });
  assert.deepEqual(ids(restored.sessions), [4, 2, 1]);
  assert.deepEqual(ids(moved.branches.get(focused.sessions[0].key)), [2, 1]);
  assert.deepEqual(ids(trace(graph, 1).tips), [4, 3]);
  const filtered = catalog(rows, links, new Set(['/two']));
  assert.deepEqual([...filtered.splits], [1]);
  const none = browse(filtered, { tab: 'splits', query: 'main' });
  assert.equal(none.matches.size, 0);
  assert.deepEqual(ids(none.sessions), [4]);
});

test('a shared destination includes a direct end and preserves each distinct witness', () => {
  const graph = catalog([1, 2, 3, 4, 5, 6].map(id => session(id)),
    [flow(1, 2), flow(1, 3), flow(1, 5), flow(2, 4), flow(4, 5), flow(3, 6),
      flow(3, 5, 'related'), flow(4, 1)], new Set());
  assert.deepEqual([...sharedEnds(graph, 1)], [5]);
  assert.deepEqual(ids(continuations(graph, 1, 2).steps(5)), [4, 5]);
  assert.deepEqual(ids(continuations(graph, 1, 5).ends), []);
  assert.deepEqual(ids(continuations(graph, 1, 3).ends), [6]);
  assert.deepEqual([...sharedEnds(graph, 4)], [5]);
  assert.equal(sharedEnds(graph, 2).size, 0);
});

test('shared ends count distinct first steps, not repeated visits from one arm or a cycle through the start', () => {
  const graph = catalog(Array.from({ length: 12 }, (_, i) => session(i + 1)), [
    flow(1, 2), flow(1, 3), flow(1, 4), flow(2, 5), flow(3, 5), flow(4, 5),
    flow(5, 6), flow(6, 7), flow(6, 8), flow(8, 5), flow(8, 1),
    flow(4, 9), flow(4, 10), flow(9, 11), flow(10, 11), flow(11, 12),
  ], new Set());
  assert.deepEqual([...sharedEnds(graph, 1)], [7]);
  assert.deepEqual([...sharedEnds(graph, 4)], [12]);
});

test('direction explanations distinguish timing from a resume request and conflicting evidence', () => {
  const describe = (kind, handoff) => direction({ kind, reasons: { handoff } });
  assert.match(describe('flow', true), /resume request/);
  assert.match(describe('flow', false), /inferred from activity/);
  assert.match(describe('related', true), /No direction.*conflict/);
  assert.match(describe('related', false), /No direction.*overlap/);
});

test('past and future of a split and join exclude siblings and ambiguous continuations', () => {
  const rows = [1, 2, 3, 4, 5, 6, 7].map(id => session(id));
  const graph = catalog(rows, [
    flow(1, 2), flow(1, 3), flow(2, 4), flow(3, 4), flow(4, 5), flow(2, 6, 'related'), flow(6, 7),
  ], new Set());
  assert.deepEqual(ids(trace(graph, 1).tips), [5]);
  assert.deepEqual(ids(trace(graph, 4).items), [1, 2, 3, 4, 5]);
  const path = trace(graph, 2);
  assert.deepEqual(ids(path.items), [1, 2, 4, 5]);
  assert.deepEqual([...path.adjacent], [6]);
  assert.equal(path.edges.size, 3);
  assert.deepEqual([...trace(graph, 6).adjacent], [2]);
  assert.equal(graph.degree(2), 3);
  assert.equal(trace(graph, 5).tips.length, 0);
});

test('project boundaries survive filtering, repeated names, missing paths and dangling links', () => {
  const rows = [session(1, 'main', '/one/shop'), session(2, 'main', '/two/shop'),
    session(3, 'HEAD', ''), session(4, '', ''), session(5, 'topic', '/one/shop')];
  rows[2].observed_at = null;
  const links = [flow(1, 2), flow(3, 4), flow(1, 9), flow(1, 5)];
  const all = catalog(rows, links, new Set());
  const some = catalog(rows, links, new Set(['/two/shop']));
  assert.deepEqual(all.links, [flow(1, 5)]);
  assert.equal(all.groups.length, 4);
  assert.equal(some.groups.length, 3);
  assert.equal(some.sessions.has(2), false);
  assert.deepEqual(all.colors, some.colors);
  assert.deepEqual(ids(some.branches.get(some.sessions.get(3).key)), [4, 3]);
  assert.deepEqual(ids(trace(some, 3).items), [3]);
  assert.equal(some.sessions.get(3).time, null);
  assert.equal(catalog(rows, links, new Set(['/one/shop', '/two/shop', ''])).sessions.size, 0);
});

test('a path with an explicit cycle terminates and never offers a fabricated last step', () => {
  const graph = catalog([session(1), session(2), session(3)],
    [flow(1, 2), flow(2, 3), flow(3, 1)], new Set());
  const path = trace(graph, 2);
  assert.deepEqual(ids(path.items), [1, 2, 3]);
  assert.deepEqual(path.tips, []);
  assert.deepEqual(continuations(graph, 2, 3).ends, []);
});

test('each arm owns only the reachable endings and its own shortest route into a join', () => {
  const graph = catalog(Array.from({length: 10}, (_, i) => session(i + 1)), [
    flow(1, 2), flow(1, 3), flow(1, 4), flow(2, 5), flow(5, 6), flow(2, 6), flow(6, 7),
    flow(3, 7), flow(3, 8), flow(2, 9, 'related'), flow(9, 10), flow(5, 1),
  ], new Set());
  const left = continuations(graph, 1, 2), right = continuations(graph, 1, 3);
  assert.deepEqual(ids(left.ends), [7]);
  assert.equal(left.distance(7), 2);
  assert.deepEqual(ids(left.steps(7)), [6, 7]);
  assert.deepEqual(ids(right.ends), [8, 7]);
  assert.equal(right.distance(7), 1);
  assert.deepEqual(ids(right.steps(7)), [7]);
  // A direct final Session already has a row and needs no duplicate summary.
  assert.deepEqual(continuations(graph, 1, 4).ends, []);
});

test('overview headings use just enough visible folder names to distinguish projects', () => {
  const rows = ['one/a/shop', 'two/a/shop', 'b/shop', 'one/api'].map((path, i) => ({
    ...session(i + 1, 'main', '/absolute/' + path), project_path: '~/' + path, project_name: path.split('/').at(-1),
  }));
  const all = catalog(rows, [], new Set());
  assert.deepEqual([...all.projectTitles.values()], ['one/a/shop', 'two/a/shop', 'b/shop', 'api']);
  const some = catalog(rows, [], new Set([rows[1].project_key, rows[2].project_key]));
  assert.deepEqual([...some.projectTitles.values()], ['shop', 'api']);
});

test('layout is stable under reordering and complete at narrow and crowded sizes', () => {
  const rows = Array.from({ length: 450 }, (_, i) => session(i, 'branch/' + (i % 9), '/folder/' + (i % 4)));
  const edges = rows.slice(4).map(({id}) => flow(id - 4, id));
  const render = input => layout(catalog(input, edges, new Set()), 960, 720);
  const first = render(rows);
  assert.deepEqual(first, render([...rows].reverse()));
  for (const count of [0, 1, 2, 6000]) {
    const groups = Array.from({ length: count }, (_, i) => session(i, '', '/repo/' + i));
    const points = layout(catalog(groups, [], new Set()), 320, 170);
    assert.equal(points.size, count);
    for (const { x, y } of points.values()) assert.ok(x > 0 && y > 0 && x < 320 && y < 170);
  }
  const dense = layout(catalog(Array.from({length: 3400}, (_, id) => session(id)), [], new Set()), 880, 480);
  assert.equal(dense.size, 3400);
  for (const { x, y } of dense.values()) assert.ok(x > 0 && y > 0 && x < 880 && y < 480);
});

test('text evidence distinguishes titled words from private context and indexed matches', () => {
  const reasons = { handoff: true, branch: true, terms: ['refund'], context: 2, targets: 1, semantic: true };
  const description = explain({ reasons }, { branch: 'shop' });
  assert.equal(description, 'Resume request with a session ID · Same branch shop · Shared title terms “refund” · 2 shared context terms · 1 shared reference · Similar indexed passages');
  const summary = (overrides = {}) => evidenceSummary({ reasons: { ...reasons, ...overrides } });
  assert.equal(summary(), 'Session ID in a resume request');
  assert.equal(summary({handoff:false}), '1 shared reference · refund');
  assert.equal(summary({handoff:false, targets:0}), 'In both titles · refund');
  assert.equal(summary({handoff:false, targets:0, terms:[]}), 'Similar indexed passages');
  assert.equal(summary({handoff:false, targets:0, terms:[], semantic:false}), '2 shared context terms');
});

test('a clipped title shows only its confirmed prefix and counts that clue once', () => {
  const reasons = { terms: ['fix/queue_ba…', 'queue'], context: 2 };
  assert.equal(evidenceSummary({ reasons }), 'Same identifier · fix/queue_ba…');
  assert.equal(explain({ reasons }, {}),
    'The request confirms the full identifier behind “fix/queue_ba…” · Shared title terms “queue” · 1 shared context term');
  assert.equal(evidenceSummary({ reasons: { ...reasons, handoff: true } }), 'Session ID in a resume request');
  assert.doesNotMatch(explain({ reasons: { ...reasons, context: 1 } }, {}), /context term/);
});

test('a supported continuation in the third slot remains a reachable tip', () => {
  const graph = catalog([1, 2, 3, 4, 5].map(id => session(id)),
    [flow(1, 2), flow(2, 3), flow(1, 4), flow(1, 5)], new Set());
  assert.deepEqual(ids(trace(graph, 1).tips), [5, 4, 3]);
  assert.deepEqual(ids(trace(graph, 5).items), [1, 5]);
});
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' should be close to ' + b);
const field = { width: 1000, height: 600 };

test('the 351st visible star leaves distant lights alone and only softens nearby halos', t => {
  const prior = globalThis.document;
  t.after(() => {
    if (prior === undefined) delete globalThis.document;
    else globalThis.document = prior;
  });
  globalThis.document = { createElement: () => ({
    getContext: () => ({ createRadialGradient: () => ({ addColorStop() {} }), arc() {}, fill() {} }),
  }) };
  const lights = [];
  const painter = makePainter({
    clearRect() {},
    drawImage(sprite, x, y, width) {
      if (Math.abs(x + width / 2 - 500) < 0.01 && Math.abs(y + width / 2 - 300) < 0.01) {
        lights.push({ radius: width / 2, alpha: this.globalAlpha });
      }
    },
  }, { groups: ['#8beaff'], selected: '#ffd67e' });
  const graph = catalog(Array.from({length: 351}, (_, i) => session(i + 1)), [], new Set());
  const byId = new Map([...graph.sessions].map(([id, item]) =>
    [id, { item, x: 20 + (id % 23) * 13, y: 15 + Math.floor(id / 23) * 35, r: 1.6, factor: 1, depth: 0, degree: 0 }]));
  Object.assign(byId.get(1), {x:500, y:300});
  function render(x, zoom = 1, size = defaults.size) {
    lights.length = 0;
    Object.assign(byId.get(351), {x, y:300});
    painter.draw({...field, byId}, graph, {}, {x:0, y:0, zoom}, {...defaults, size, labels:0, groupLabels:false});
    return [...lights];
  }
  const isolated = render(1600);
  assert.deepEqual(render(800), isolated);
  const nearby = render(510);
  assert.ok(nearby[0].alpha < isolated[0].alpha);
  assert.deepEqual(nearby.slice(1), isolated.slice(1));
  const [, glow, core] = render(800, 0.4);
  assert.ok(glow.radius >= 8 && glow.alpha >= 0.4 && core.radius >= 2);
  assert.ok(render(800, 0.4, 50).at(-1).radius < core.radius);
});

test('orbit crosses the poles, roll stays planar, and drag lifts at constant eye depth', () => {
  let pose = frontView();
  for (let i = 0; i < 30; i++) pose = turn(pose, 0, 12);
  assert.deepEqual(pose.rotation, frontView().rotation);
  const world = { x: 355, y: 174, z: 178 };
  const rolled = lensFor(field, turn(pose, 0, 0, 90)).project(world);
  near(rolled.x, 626); near(rolled.y, 155); near(rolled.factor, 1);
  const lens = lensFor(field, turn(turn(pose, 143, -93), 0, 0, 90));
  const p = lens.project(world), delta = lens.lift(180, -70, p.factor);
  const end = lens.project({ x: world.x + delta.x, y: world.y + delta.y, z: world.z + delta.z });
  near(end.x, p.x + 180); near(end.y, p.y - 70); near(end.depth, p.depth);
  assert.deepEqual(distanceInk(-900, 1000, 0), { dot: 1, light: 1, link: 1 });
  assert.ok(distanceInk(-400, 1000, 65).light < distanceInk(400, 1000, 65).light);
});

function chain() {
  const items = Array.from({ length: 8 }, (_, id) => ({
    item: session(id), x: 650 - id * 50, y: 290, z: id * 13, r: id === 6 ? 19 : 5,
    group: id === 2 || id === 3 || id === 4 ? 2 : 1, adjacent: [], pinned: id === 5,
  }));
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [0, 6], [5, 7]]) {
    items[a].adjacent.push(b); items[b].adjacent.push(a);
  }
  for (const p of items) p.degree = p.adjacent.length;
  return { ...field, points: items, byId: new Map(items.map(p => [p.item.id, p])) };
}

test('elastic strain crosses at most three links, respects pins, mass and limit, and bridges return', () => {
  const scene = chain();
  const plan = options => pullPlan(scene, scene.points[0], 'pull', { ...defaults, ...options });
  const active = plan();
  assert.deepEqual([...active.keys()], [0, 1, 6, 2, 3]);
  const normal = pullTargets(active, 120, 0), released = pullTargets(active, 120, 0, true);
  assert.ok(normal.get(1).x > normal.get(6).x && normal.get(2).x > 0 && normal.get(3).x > 0);
  near(released.get(2).x, 0);
  assert.ok(released.get(1).x < released.get(0).x && released.get(0).x < 120);
  assert.ok(pullTargets(plan({ attraction: 10 }), 120, 0).get(1).x < normal.get(1).x);
  assert.ok(pullTargets(plan({ length: 140 }), 120, 0).get(1).x < normal.get(1).x);
  assert.ok(pullTargets(active, 2200, 0).get(1).x <= active.get(1).cap);
  const zero = pullTargets(plan({ maxPull: 0 }), 2200, 0);
  for (const [id, shift] of zero) near(shift.x, id === 0 ? 2200 : 0);
  const body = { x: 0, y: 0, vx: 0, vy: 0 };
  for (let i = 0; i < 90; i++) {
    springStep(body, { x: 90, y: 120 }, 1 / 60, 18, 0.28, { p: { x: 0, y: 0 }, cap: 20 });
    assert.ok(Math.hypot(body.x, body.y) <= 20.00001);
  }
  near(Math.hypot(body.x, body.y), 20);
});

test('a group carries free members equally while pins and the next group stay put', () => {
  const scene = chain();
  const group = pullPlan(scene, scene.points[0], 'group', defaults);
  const down = pullTargets(group, 53, 18);
  const up = pullTargets(group, 53, 18, true);
  for (const id of [0, 1, 6, 7]) assert.deepEqual(up.get(id), { x: 53, y: 18 });
  assert.ok(down.get(2).x > 0); near(up.get(2).x, 0);
  assert.ok(!up.has(3) && !up.has(5));
  assert.deepEqual([...pullPlan(scene, scene.points[0], 'pin', defaults).keys()], [0]);
});

test('a pin made after orbit survives resize and tuning, then releases back to its computed home', () => {
  const graph = catalog([session(1), session(2), session(3)], [flow(1, 2)], new Set());
  const original = layout(graph, 1000, 600);
  const tilted = turn(frontView(), 45, -27), moves = new Map();
  const before = projectScene(original, 1000, 600, tilted, moves, 90);
  const p = before.byId.get(1);
  place(before, moves, pullPlan(before, p, 'pin', defaults), -25, 22, 'pin');
  const after = projectScene(original, 1000, 600, tilted, moves, 90).byId.get(1);
  near(after.x, p.x - 25); near(after.y, p.y + 22);
  const changed = layout(graph, 500, 400, applyPreset(defaults, 'trace'));
  const resized = projectScene(changed, 500, 400, frontView(), moves, 90).byId.get(1);
  near(resized.x, after.world.x / 2); near(resized.y, after.world.y * 2 / 3);
  moves.delete(1);
  near(projectScene(changed, 500, 400, frontView(), moves, 90).byId.get(1).x, changed.get(1).x);
  assert.equal(moves.size, 0);
});

test('force settings alter positions without changing links, branch colors, or launch folder boundaries', () => {
  const rows = Array.from({ length: 16 }, (_, i) => session(i + 1, 'shared', i < 8 ? '/a' : '/b'));
  const edges = [flow(1,2), flow(2,3), flow(3,4), flow(4,5), flow(4,6), flow(9,10), flow(10,11)];
  const graph = catalog(rows, edges, new Set());
  const base = layout(graph, 1024, 720);
  const colors = [...graph.colors];
  assert.notEqual(base.get(1).group, base.get(9).group);
  assert.notEqual(base.get(7).group, base.get(8).group);
  for (const key of ['attraction', 'repulsion', 'length', 'gravity', 'cohesion', 'friction']) {
    const changed = layout(graph, 1024, 720, { ...defaults, [key]: 10 });
    assert.ok([...changed].some(([id, p]) => Math.abs(p.x - base.get(id).x) > 0.001), key);
  }
  const fine = layout(graph, 1024, 720, { ...defaults, resolution: 5 });
  assert.ok(new Set([...fine.values()].map(p => p.group)).size > new Set([...base.values()].map(p => p.group)).size);
  assert.deepEqual(graph.links, edges); assert.deepEqual([...graph.colors], colors);
});
test('presets keep input preferences and restore only valid tab state', () => {
  const settings = { ...defaults, speed: 160, device: 'trackpad', mode: 'pin' };
  const islands = applyPreset(settings, 'islands');
  assert.equal(islands.cohesion, 165);
  assert.equal(applyPreset(islands, 'trace').axis, 'right');
  assert.equal(applyPreset(islands, 'quiet').groupLabels, false);
  assert.deepEqual(applyPreset(islands, 'balanced'), settings);
  assert.deepEqual(tuningFor({ attraction: 201, mode: 'move', axis: 'constructor', glow: 42,
    labels: '0', device: '__proto__', maxPull: 0, groupLabels: false }), { ...defaults, maxPull: 0, groupLabels: false });
  const state = restoreSpace({ rotation: [1, 4, 3, 0], placements: [[4, 0.1, 0.2, 0, true],
    null, [5, 0.7, 0.1, 0, 'false'], [6, 0.5, Infinity, 0, false]] });
  assert.deepEqual(state.pose.rotation, frontView().rotation);
  assert.deepEqual([...state.placements], [[4, { x: 0.1, y: 0.2, z: 0, pinned: true }]]);
});

test('wheel heuristics retain the tail of a burst, let users override it and respect pinch', () => {
  const swipe = { timeStamp: 180, deltaMode: 0, deltaX: 0, deltaY: 9 };
  assert.equal(wheelIntent(swipe, 'auto'), 'pan');
  assert.equal(wheelIntent(swipe, 'mouse'), 'zoom');
  assert.equal(wheelIntent(swipe, 'auto', { time: 100, intent: 'zoom' }), 'zoom');
  assert.equal(wheelIntent(swipe, 'auto', { time: 20, intent: 'zoom' }), 'pan');
  assert.equal(wheelIntent({ ...swipe, deltaY: 77 }, 'trackpad'), 'pan');
  assert.equal(wheelIntent({ ...swipe, ctrlKey: true }, 'trackpad'), 'zoom');
  assert.equal(wheelIntent({ ...swipe, metaKey: true }, 'trackpad'), 'zoom');
  assert.ok(wheelFactor(swipe, 2, 360) < wheelFactor(swipe, 1, 360));
  near(wheelFactor({ ...swipe, deltaMode: 1 }, 1, 360), wheelFactor({ ...swipe, deltaY: 144 }, 1, 360));
});

test('dropping on another star preserves distinct hit targets without moving a pinned neighbor', () => {
  const graph = catalog([session(1), session(2)], [flow(1, 2)], new Set());
  const homes = layout(graph, 800, 500);
  const moves = new Map([[2, { x: 0.22, y: 0.3, z: 0, pinned: true }]]);
  const scene = projectScene(homes, 800, 500, frontView(), moves, 90);
  const first = scene.byId.get(1), target = scene.byId.get(2);
  place(scene, moves, pullPlan(scene, first, 'pin', defaults), target.x - first.x, target.y - first.y, 'pin');
  const after = projectScene(homes, 800, 500, frontView(), moves, 90);
  near(after.byId.get(2).x, target.x); near(after.byId.get(2).y, target.y);
  assert.ok(Math.hypot(after.byId.get(1).x - target.x, after.byId.get(1).y - target.y) > target.r + first.r);
});

test('a long shared prefix leaves the distinguishing branch or session suffix visible', () => {
  const measure = text => Array.from(text).length;
  const branch = shortName('feature/checkouts/retry-payments-v15', 17, measure);
  assert.equal(measure(branch), 17);
  assert.ok(branch.startsWith('feature/') && branch.endsWith('v15'));
  assert.ok(shortName('재고와 주문서 내역 동기화 🛒 2026', 14, measure).endsWith('2026'));
  assert.equal(shortName('main', 4, measure), 'main');
});

test('project labels keep both trailing and embedded worktree versions distinguishable', () => {
  const measure = text => Array.from(text).length;
  for (const suffix of ['/customer-experience-dashboard', '-customer-experience-dashboard/shop']) {
    const prefix = 'release-2026-12-27-inventory-reconciliation-snapshot-';
    const names = new Map([[1, prefix + 1 + suffix], [2, prefix + 2 + suffix]]);
    for (const width of [14, 24]) {
      const headings = projectHeadings(names, width, measure);
      assert.notEqual(headings.get(1), headings.get(2));
      for (const [version, label] of headings) {
        assert.ok(measure(label) <= width && label.includes(String(version)));
      }
    }
  }
});

test('a third folder cannot hide an earlier distinction between sibling worktrees', () => {
  const measure = text => Array.from(text).length;
  const names = new Map();
  for (const area of ['reconciliation', 'fulfillment']) {
    for (const version of [1, 2]) {
      names.set(area + version, `release-2026-inventory-${area}-migration-${version}-customer-experience-dashboard/shop`);
    }
  }
  for (const width of [14, 24]) {
    const labels = [...projectHeadings(names, width, measure).values()];
    assert.equal(new Set(labels).size, names.size);
    for (const label of labels) assert.ok(measure(label) <= width);
  }
});

test('Gather, intermediate spread and Vertical move the same two groups without changing links', () => {
  const rows = Array.from({length: 12}, (_, i) => session(i + 1));
  const edges = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12].map(id => flow(id < 7 ? 1 : 7, id));
  const graph = catalog(rows, edges, new Set());
  const at = unfold => [...layout(graph, 900, 600, { ...defaults, unfold }).values()];
  const gathered = at(0), midway = at(45), vertical = at(100);
  const assignment = items => items.map(p => [p.item.id, p.group, p.adjacent]);
  assert.deepEqual(assignment(gathered), assignment(vertical));
  assert.deepEqual(assignment(midway), assignment(vertical));
  for (const group of [1, 2]) {
    const width = points => {
      const x = points.filter(p => p.group === group).map(p => p.x);
      return Math.max(...x) - Math.min(...x);
    };
    assert.ok(width(gathered) > width(midway) && width(midway) > width(vertical));
  }
  assert.deepEqual(at(0), gathered);
  assert.deepEqual(graph.links, edges);
});

test('a switch of questions ends a path in both directions but preserves both direct connections', () => {
  const first = flow(1, 2);
  const next = { ...flow(2, 3), separate_from: [1] };
  const graph = catalog([session(1), session(2), session(3)], [first, next], new Set());
  assert.deepEqual(ids(trace(graph, 1).tips), [2]);
  assert.deepEqual(ids(trace(graph, 3).items), [2, 3]);
  assert.deepEqual([...trace(graph, 1).edges], [first]);
  assert.deepEqual(ids(trace(graph, 2).items), [1, 2, 3]);
  const forward = trace(graph, 2, 1);
  assert.equal(forward.arrival, first);
  assert.deepEqual(forward.other, [next]);
  assert.deepEqual(forward.later, []);
  assert.deepEqual(ids(forward.items), [1, 2]);
  const backward = trace(graph, 2, 3);
  assert.equal(backward.arrival, next);
  assert.deepEqual(backward.other, [first]);
  assert.deepEqual(backward.earlier, []);
  assert.deepEqual(ids(trace(graph, 2, 99).items), [1, 2, 3]);
  const route = continuations(graph, 1, 2);
  assert.equal(route.arrival(2), first);
  assert.deepEqual(route.ends, []);
});

test('each arm of a split reaches its own question in a shared Session', () => {
  const left = { ...flow(2, 4), questions: { to: 'a'.repeat(64) } };
  const right = { ...flow(3, 4), questions: { to: 'b'.repeat(64) } };
  const edges = [flow(1, 2), flow(1, 3), left, right];
  const build = extra => catalog([1, 2, 3, 4, 5].map(id => session(id)), [...edges, ...extra], new Set());
  const graph = build([]);
  assert.deepEqual([...sharedEnds(graph, 1)], [4]);
  assert.equal(trace(graph, 1).viaById.get(4), null);
  assert.equal(trace(graph, 2).viaById.get(4), 2);
  assert.equal(trace(graph, 2).viaById.get(1), 2);
  assert.deepEqual(ids(trace(graph, 4, 3).items), [1, 3, 4]);
  assert.deepEqual(trace(graph, 4, 3).other, [left]);
  assert.equal(continuations(graph, 1, 2).arrival(4), left);
  assert.equal(continuations(graph, 1, 3).arrival(4), right);
  const mixed = build([{ ...flow(4, 5), separate_from: [2] }]);
  assert.deepEqual(ids(trace(mixed, 1).tips), [5, 4]);
  assert.deepEqual(ids(trace(mixed, 5).items), [1, 3, 4, 5]);
  assert.deepEqual(ids(continuations(mixed, 1, 2).ends), [4]);
  assert.deepEqual(ids(continuations(mixed, 1, 3).ends), [5]);
  assert.deepEqual([...sharedEnds(mixed, 1)], []);
  assert.deepEqual([...sharedEnds(build([flow(4, 5)]), 1)], [5]);
});

test('entering a multi-topic Session keeps both sides of the chosen route in Focus path', () => {
  const graph = catalog([1, 2, 3, 4, 5].map(id => session(id)), [
    flow(1, 3), flow(2, 3),
    { ...flow(3, 4), separate_from: [2] }, { ...flow(3, 5), separate_from: [1] },
  ], new Set());
  assert.deepEqual(ids(trace(graph, 3).items), [1, 2, 3, 4, 5]);
  for (const via of [1, 4]) {
    const path = trace(graph, 3, via);
    assert.deepEqual(ids(path.items), [1, 3, 4]);
    assert.equal(path.other.length, 2);
  }
  assert.equal(trace(graph, 1).viaById.get(4), 3);
  assert.equal(trace(graph, 4).viaById.get(1), 3);
});

test('a blocked short path does not suppress a longer supported arrival', () => {
  const graph = catalog([1, 2, 3, 4, 5, 6].map(id => session(id)), [
    flow(1, 2), flow(1, 6), flow(2, 4), flow(2, 3), flow(3, 4),
    { ...flow(4, 5), separate_from: [2] }, flow(6, 5),
  ], new Set());
  const left = continuations(graph, 1, 2);
  assert.deepEqual(ids(left.steps(5)), [3, 4, 5]);
  assert.deepEqual(ids(left.steps(4)), [4]);
  assert.deepEqual([...sharedEnds(graph, 1)], [5]);
  assert.deepEqual([...sharedEnds(graph, 1, [graph.outgoing.get(1)[0]])], []);
});

test('question-based evidence never implies zero reasons or repeats a similarity count', () => {
  const edge = { reasons: { terms: [], targets: 0, context: 0 } };
  for (const question of ['ticket', 'identifier', 'title', 'repeated', 'branch', 'passage', 'terms', 'closest']) {
    edge.reasons.question = question;
    edge.reasons.semantic = ['closest', 'passage'].includes(question);
    assert.doesNotMatch(evidenceSummary(edge), /0 shared/);
    assert.doesNotMatch(explain(edge, {}), /0 shared|Similar indexed passages/);
  }
  assert.match(evidenceSummary(edge), /both directions/);
  assert.match(explain(edge, {}), /distinctive term/);
});
