import { layout } from './session-constellation-layout.js';
import { frontView, place, projectScene, pullTargets, restoreSpace, springStep } from './session-constellation-space.js';
import { defaults, tuningFor } from './session-constellation-tuning.js';
import { makePainter } from './session-constellation-paint.js';
import { orientation, spaceControls } from './session-constellation-controls.js';
import { installGestures } from './session-constellation-gestures.js';

const limit = (n, min, max) => Math.max(min, Math.min(max, n));
const geometry = ['unfold', 'resolution', 'gravity', 'repulsion', 'length', 'cohesion', 'attraction', 'friction',
  'axis', 'depthPull', 'spacing'];
// Pull limit belongs to Forces but only affects gestures, not the resting layout.
const layoutKeys = [...geometry, 'maxPull'];
const initial = { x: 0, y: 0, zoom: 1 };
const minZoom = 0.1, maxZoom = 12;

// The controller owns the camera and display-only placements. A new
// selection only updates emphasis. Rotation never runs the force layout.
export function makeField(root, palette, select, save) {
  const container = root.querySelector('[data-field]');
  const canvas = container.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    canvas.hidden = true;
    root.querySelector('.constellation-camera').hidden = true;
    root.querySelector('.constellation-tools').hidden = true;
    // Compare and Done belong to the reader, even without a canvas.
    root.querySelector('[data-explore]').hidden = true;
    root.querySelector('[data-adjust]').hidden = true;
    root.querySelector('.constellation-legend').textContent = 'Graph unavailable. Use the session explorer.';
    let lastCamera = initial;
    return {
      camera: () => lastCamera,
      show(_graph, _focus, saved) { if (saved) lastCamera = saved; },
      stop() {}, explore() {},
    };
  }
  const painter = makePainter(ctx, palette);
  const hint = root.querySelector('[data-hover]');
  const level = root.querySelector('[data-zoom-level]');
  const resetLayout = root.querySelector('[data-reset-layout]');
  const resetTitle = resetLayout.title;
  const legend = root.querySelector('.constellation-legend');
  const flowLabel = legend.querySelector('[data-flow-label]');
  const relatedLabel = legend.querySelector('[data-related-label]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let graph, focus, width = 0, height = 0, positions, scene;
  let tuning = defaults, camera = initial, pose = frontView(), placements = new Map();
  let undoLayout = null;
  let frame = 0, hovered = null, headingAnchor = null, motion, fitted = false;
  const controls = spaceControls(root, { change, reset: resetPositions, preview, unpin });
  reduce.addEventListener('change', () => {
    stopMotion();
    controls.playing(false, reduce.matches);
    schedule();
  });
  const gestures = installGestures(root, canvas, {
    state: () => ({ camera, pose, fitted, tuning, scene, selected: focus?.selected }),
    hit: painter.hit, hover, rotate, stretch, drop, release, pan, zoom, fit, save,
    select(id, heading) {
      if (id || focus?.selected || focus?.branch || focus?.folder) select(id === focus.selected ? null : id, heading);
    },
    catchPoint(id) {
      const body = motion?.bodies.get(id);
      if (!body) return;
      return { x: body.x, y: body.y };
    },
    revert(start) { rotate(start.pose); apply({ ...start.camera, fitted: start.fitted }, false); },
  });

  function schedule() {
    if (!frame && root.open) frame = requestAnimationFrame(draw);
  }
  function draw(time) {
    frame = 0;
    if (!root.open || !scene) return;
    if (motion) advance(time);
    updateLayoutButton();
    painter.draw(scene, graph, focus, camera, tuning, hovered, motion?.bodies);
  }
  function updateLegend() {
    const directed = tuning.arrows === 'all' || (tuning.arrows === 'focus' && !!(focus.selected || focus.branch || hovered));
    legend.classList.toggle('has-directions', directed);
    flowLabel.textContent = directed ? 'Estimated flow' : 'Inferred connections';
    relatedLabel.hidden = !focus.path?.adjacent.size && !graph.related.get(hovered)?.length;
    legend.hidden = flowLabel.parentElement.hidden && relatedLabel.hidden;
  }
  function hover(id, heading) {
    // A group caption is anchored on a star. Highlighting that one Session
    // would reorder captions under the pointer and imply an individual pick.
    if (heading ? headingAnchor === id : hovered === id && headingAnchor === null) return;
    headingAnchor = heading ? id : null;
    hovered = heading ? null : id;
    updateLegend();
    const star = scene?.byId.get(id);
    canvas.classList.toggle('on-star', !!star);
    hint.hidden = !star;
    if (star) {
      const { item } = star;
      const x = width * (0.5 + camera.x) + (star.x - width / 2) * camera.zoom;
      const y = height * (0.5 + camera.y) + (star.y - height / 2) * camera.zoom;
      if (heading === 'project') hint.textContent = 'Explore project · ' + (item.project_path || item.project_name);
      else if (heading === 'branch') hint.textContent = 'Explore branch · ' + (item.branch || 'No recorded branch');
      else hint.textContent = [item.title, item.branch, window.LocalBrainTime.stamp(item.observed_at, { time: false }),
        star.pinned && 'Position pinned'].filter(Boolean).join(' · ');
      hint.style.left = limit(x + 14, 5, width - hint.offsetWidth - 5) + 'px';
      hint.style.top = limit(y - hint.offsetHeight - 14, 5, height - hint.offsetHeight - 5) + 'px';
    }
    schedule();
  }
  function project() {
    if (!positions) return;
    scene = projectScene(positions, width, height, pose, placements, tuning.size);
    controls.positions(placements, focus.selected);
    hover(null);
    schedule();
  }
  function rebuild() {
    stopMotion();
    positions = layout(graph, width, height, tuning);
    project();
  }
  function resize() {
    if (!graph || !root.open) return;
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    if (positions && width === w && height === h && canvas.width === Math.round(w * ratio)) return;
    const refit = positions && fitted;
    gestures.cancel();
    width = w; height = h;
    canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    rebuild();
    if (refit) fit();
  }
  new ResizeObserver(resize).observe(canvas);

  function change(next, { reset = false } = {}) {
    if (reset) gestures.stop();
    else gestures.cancel();
    const previous = tuning, before = scene;
    stopMotion();
    tuning = next;
    updateLegend();
    controls.sync(tuning);
    controls.playing(false, reduce.matches);
    container.style.setProperty('--distance', String(tuning.atmosphere / 100));
    if (geometry.some(key => tuning[key] !== previous[key])) {
      rebuild();
      if (before && previous.unfold !== tuning.unfold && !reduce.matches) transition(before);
    } else if (tuning.size !== previous.size) project();
    else schedule();
    save();
  }
  function apply(next, persist = true) {
    fitted = !!next.fitted;
    const zoom = limit(next.zoom, minZoom, maxZoom);
    const span = Math.max(0.5, (placements.size ? 100 : 2) * zoom);
    camera = { x: limit(next.x, -span, span), y: limit(next.y, -span, span), zoom };
    level.textContent = Math.round(zoom * 100) + '%';
    root.querySelector('[data-zoom="-1"]').disabled = zoom <= minZoom;
    root.querySelector('[data-zoom="1"]').disabled = zoom >= maxZoom;
    container.style.setProperty('--drift-x', limit(camera.x, -1, 1) * 5 + '%');
    container.style.setProperty('--drift-y', limit(camera.y, -1, 1) * 5 + '%');
    hover(null); schedule();
    if (persist) save();
  }
  function pan(dx, dy, from) {
    const base = from || camera;
    apply({ zoom: base.zoom, x: base.x + dx / width, y: base.y + dy / height }, !from);
  }
  function zoom(factor, x = width / 2, y = height / 2, dx = 0, dy = 0) {
    if (!width || !height) return;
    const next = limit(camera.zoom * factor, minZoom, maxZoom);
    const scale = next / camera.zoom;
    apply({
      x: (x / width - 0.5) * (1 - scale) + camera.x * scale + dx / width,
      y: (y / height - 0.5) * (1 - scale) + camera.y * scale + dy / height,
      zoom: next,
    });
  }
  function rotate(next) {
    pose = next;
    fitted = false;
    stopMotion();
    orientation(root, pose);
    project();
  }
  function fit(selection = false) {
    if (!scene) return;
    if (!selection && pose.rotation[0] === 1 && !placements.size) return apply(initial);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const [id, p] of scene.byId) {
      if (selection && (focus.path ? !focus.path.ids.has(id) && !focus.path.adjacent.has(id)
        : p.item.key !== focus.branch)) continue;
      x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x);
      y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y);
    }
    if (!Number.isFinite(x0)) return apply(initial);
    const scale = limit(Math.min(width * (selection ? 0.68 : 0.86) / (x1 - x0),
      height * (selection ? 0.63 : 0.78) / (y1 - y0)), minZoom, selection ? maxZoom : 1);
    apply({
      x: (0.5 - (x0 + x1) / (2 * width)) * scale,
      y: (0.5 - (y0 + y1) / (2 * height)) * scale,
      zoom: scale, fitted: !selection,
    });
  }

  function stopMotion() {
    if (motion?.demo) controls.playing(false, reduce.matches);
    motion = null;
  }
  function transition(other, demo = false) {
    const bodies = new Map();
    for (const p of scene.points) {
      const target = other.byId.get(p.item.id);
      if (p.pinned || !target) continue;
      const dx = target.x - p.x, dy = target.y - p.y;
      bodies.set(p.item.id, {
        x: demo ? 0 : dx, y: demo ? 0 : dy, vx: 0, vy: 0,
        goal: demo ? { x: dx, y: dy } : { x: 0, y: 0 },
      });
    }
    const time = performance.now();
    motion = { bodies, demo, time, start: time, formation: true };
    if (demo) controls.playing(true, false);
    schedule();
  }
  function preview() {
    const active = motion?.demo;
    gestures.cancel();
    stopMotion();
    if (active || !scene || reduce.matches) { schedule(); return; }
    const other = layout(graph, width, height, { ...tuning, unfold: tuning.unfold < 50 ? 100 : 0 });
    transition(projectScene(other, width, height, pose, placements, tuning.size), true);
  }

  // Held offsets are transient. Commit the relaxed targets on release,
  // then animate the difference. Closing mid-spring saves the final pose.
  function stretch(plan, dx, dy) {
    if (motion?.plan !== plan) {
      stopMotion();
      const bodies = new Map();
      for (const id of plan.keys()) bodies.set(id, { x: 0, y: 0, vx: 0, vy: 0 });
      motion = { bodies, plan, time: performance.now() };
    }
    const targets = pullTargets(plan, dx, dy);
    for (const [id, body] of motion.bodies) {
      const entry = plan.get(id);
      body.goal = targets.get(id);
      if (entry.direct || reduce.matches) Object.assign(body, body.goal);
    }
    schedule();
  }
  function advance(time) {
    if (reduce.matches) {
      if (!motion.plan) stopMotion();
      else for (const body of motion.bodies.values()) Object.assign(body, body.goal);
      return;
    }
    const dt = limit((time - motion.time) / 1000, 0.001, 0.055);
    motion.time = time;
    const held = !!motion.plan;
    const speed = Math.sqrt(0.25 + tuning.attraction / 110);
    const rate = held ? 12 * Math.sqrt(0.25 + tuning.attraction / 100)
      : (motion.demo ? 6 : motion.formation ? 11 : 14) * speed;
    const damping = held ? 0.28 + tuning.friction * 0.005
      : motion.formation ? 0.52 + tuning.friction * 0.006 : 0.22 + tuning.friction * 0.0042;
    if (motion.demo && !motion.returning && time > motion.start + 700 + 11000 / rate) {
      motion.returning = true;
      for (const body of motion.bodies.values()) body.goal = { x: 0, y: 0 };
    }
    let moving = motion.demo && !motion.returning;
    for (const [id, body] of motion.bodies) {
      const entry = motion.plan?.get(id);
      if (entry?.direct) continue;
      const limit = entry && { p: { x: 0, y: 0 }, cap: entry.cap };
      springStep(body, body.goal, dt, rate / Math.sqrt(entry?.mass || 1), damping, limit);
      if (Math.hypot(body.x - body.goal.x, body.y - body.goal.y, body.vx / rate, body.vy / rate) > 0.1) moving = true;
    }
    if (moving) schedule();
    else if (!held) stopMotion();
  }
  function drop(plan, dx, dy, mode) {
    const shifts = place(scene, placements, plan, dx, dy, mode);
    if (motion?.plan === plan && !reduce.matches) {
      for (const [id, body] of motion.bodies) {
        const target = shifts.get(id);
        body.x -= target.x; body.y -= target.y;
        body.goal = { x: 0, y: 0 };
      }
      motion.plan = null;
    } else stopMotion();
    project();
    save();
  }
  function release(id) {
    if (!placements.delete(id)) return;
    stopMotion();
    project();
    save();
  }
  function unpin() {
    gestures.cancel();
    stopMotion();
    for (const [id, move] of placements) if (move.pinned) placements.delete(id);
    project();
    save();
  }
  function resetPositions() {
    gestures.stop();
    stopMotion();
    placements.clear();
    project();
    fit();
  }
  function updateLayoutButton() {
    // A cancelled drag restores the pre-gesture camera and must not spend undo.
    if (gestures.snapshot()) return;
    const changed = placements.size || pose.rotation[0] !== 1 || camera.zoom !== 1 || camera.x || camera.y ||
      layoutKeys.some(key => tuning[key] !== defaults[key]);
    if (changed) undoLayout = null;
    if (resetLayout.hasAttribute('data-undo-layout') !== !!undoLayout) {
      resetLayout.toggleAttribute('data-undo-layout', !!undoLayout);
      resetLayout.textContent = undoLayout ? 'Undo reset' : 'Reset layout';
      resetLayout.title = undoLayout ? 'Restore the previous layout and camera' : resetTitle;
    }
    const disabled = !undoLayout && !changed;
    if (resetLayout.disabled !== disabled) resetLayout.disabled = disabled;
  }
  resetLayout.addEventListener('click', () => {
    gestures.stop();
    stopMotion();
    const previous = undoLayout;
    // Swap the whole placement map. Fixed positions in temporarily hidden
    // projects are part of the same map. Session pins live elsewhere.
    undoLayout = previous ? null : { camera, pose, fitted, placements, tuning };
    placements = previous?.placements ?? new Map();
    pose = previous?.pose ?? frontView();
    const layoutSettings = previous?.tuning ?? defaults;
    tuning = { ...tuning };
    for (const key of layoutKeys) tuning[key] = layoutSettings[key];
    controls.sync(tuning);
    orientation(root, pose);
    rebuild();
    apply(previous ? { ...previous.camera, fitted: previous.fitted } : initial);
    updateLayoutButton();
  });
  root.querySelectorAll('[data-zoom]').forEach(button =>
    button.addEventListener('click', () => zoom(button.dataset.zoom === '1' ? 1.25 : 0.8)));
  root.querySelector('[data-fit]').addEventListener('click', () => fit());
  return {
    camera() {
      // A debounced inspector save can fire while the pointer is down.
      // Only a completed drag may replace the stored orientation or pan.
      const start = gestures.snapshot();
      return { ...(start?.camera || camera), fitted: start?.fitted ?? fitted,
        rotation: (start?.pose || pose).rotation, tuning,
        placements: [...placements].map(([id, p]) => [id, p.x, p.y, p.z, p.pinned]) };
    },
    release, explore: controls.explore, focusSelection: () => fit(true),
    stop() {
      gestures.stop();
      stopMotion();
      cancelAnimationFrame(frame);
      frame = 0;
    },
    show(next, emphasis, saved) {
      const changed = next !== graph;
      gestures.cancel();
      stopMotion();
      graph = next; focus = emphasis;
      if (changed) {
        undoLayout = null;
        positions = scene = null;
        flowLabel.parentElement.hidden = !graph.links.some(link => link.kind === 'flow');
        if (saved) {
          ({ pose, placements } = restoreSpace(saved));
          tuning = tuningFor(saved.tuning);
        }
        controls.sync(tuning, graph.links.some(link => link.from !== link.to));
        controls.playing(false, reduce.matches);
        container.style.setProperty('--distance', String(tuning.atmosphere / 100));
        orientation(root, pose);
        apply(saved && [saved.x, saved.y, saved.zoom].every(Number.isFinite) ? saved : initial, false);
        resize();
        updateLegend();
        return;
      }
      controls.positions(placements, focus.selected);
      updateLegend();
      schedule();
      const p = scene?.byId.get(focus.selected);
      if (!p) return;
      const x = width * (0.5 + camera.x) + (p.x - width / 2) * camera.zoom;
      const y = height * (0.5 + camera.y) + (p.y - height / 2) * camera.zoom;
      if (x < 12 || y < 12 || x > width - 12 || y > height - 12) pan(width / 2 - x, height / 2 - y);
    },
  };
}
