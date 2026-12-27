import { frontView, pullPlan, turn } from './session-constellation-space.js';

// WheelEvent does not identify the device. Classify a burst once so that a
// fast swipe and its slowing tail cannot switch between zooming and panning.
export function wheelIntent(event, device, prior) {
  const unit = event.deltaMode; // Read before the deltas. Some browsers adjust units on access.
  const x = event.deltaX, y = event.deltaY;
  const modified = event.ctrlKey || event.metaKey;
  if (!x && !y) return 'scroll';
  if (modified) return y ? 'zoom' : 'scroll';
  if (device === 'trackpad' || !y || event.shiftKey) return 'pan';
  if (device === 'mouse' || unit !== 0) return 'zoom';
  if (prior && event.timeStamp >= prior.time && event.timeStamp - prior.time < 160) return prior.intent;
  return x || Math.abs(y) < 40 || !Number.isInteger(y) ? 'pan' : 'zoom';
}

export function wheelFactor(event, sensitivity, height) {
  const unit = event.deltaMode;
  const pixels = event.deltaY * (unit === 1 ? 16 : unit === 2 ? height : 1);
  // Normalize wheel detents and cap exceptional jumps irrespective of modifiers.
  return Math.exp(Math.max(-.5, Math.min(.5, -pixels * .002 * sensitivity)));
}

export function installGestures(root, canvas, api) {
  const controls = [...root.querySelectorAll('[data-turn]')];
  const pointers = new Map();
  let mode = '', drag, burst, gesture;
  function setMode(next) {
    mode = next;
    for (const el of controls) el.setAttribute('aria-pressed', String(mode === el.dataset.turn));
    canvas.classList.toggle('is-turning', !!mode);
  }
  const local = e => {
    const box = canvas.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  function cancel() {
    const active = !!pointers.size;
    if (drag?.moved) api.revert(drag.start);
    drag = burst = gesture = null;
    for (const id of pointers.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    pointers.clear();
    canvas.classList.remove('is-dragging');
    api.hover(null);
    return active;
  }
  canvas.addEventListener('pointerdown', e => {
    const start = api.state();
    if (e.button !== 0 || !start.scene || pointers.size >= 2) return;
    const point = local(e);
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, point);
    api.hover(null);
    if (pointers.size > 1) {
      // A second finger turns a pending tap or pull into a pinch. It must
      // never commit a star displacement or select on the last finger up.
      if (drag?.moved) api.revert(drag.start);
      drag = null;
      return;
    }
    const { id, heading } = api.hit(point, e.pointerType === 'touch' ? 22 : 13);
    const star = start.scene.byId.get(id);
    const type = star && e.altKey ? 'point' : e.shiftKey ? (e.altKey ? 'roll' : 'orbit') :
      mode || (star ? 'point' : 'pan');
    const how = e.altKey ? 'group' : start.tuning.mode;
    const prior = api.catchPoint(id);
    drag = { start, point, type, how, id, heading, prior, modified: e.shiftKey || e.altKey };
  });
  function move(point) {
    const { start, type, how } = drag;
    const { width, height } = start.scene;
    const dx = point.x - drag.point.x, dy = point.y - drag.point.y;
    if (!drag.moved) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.moved = true;
      canvas.classList.add('is-dragging');
      if (type === 'point') drag.plan = pullPlan(start.scene, start.scene.byId.get(drag.id), how, start.tuning);
    }
    if (type === 'point') {
      drag.dx = dx / start.camera.zoom + (drag.prior?.x || 0);
      drag.dy = dy / start.camera.zoom + (drag.prior?.y || 0);
      api.stretch(drag.plan, drag.dx, drag.dy);
    } else if (type === 'pan') {
      api.pan(dx, dy, start.camera);
    } else {
      const k = 240 / Math.max(280, Math.min(width, height, 640));
      api.rotate(type === 'roll' ? turn(start.pose, 0, 0, dx * k) : turn(start.pose, dx * k, dy * k));
    }
  }
  canvas.addEventListener('pointermove', e => {
    const point = local(e);
    const previous = pointers.get(e.pointerId);
    if (!previous) {
      if (!pointers.size && e.pointerType !== 'touch') {
        const { id, heading } = api.hit(point, 12);
        api.hover(id, heading);
      }
      return;
    }
    pointers.set(e.pointerId, point);
    if (pointers.size > 1) {
      if (gesture) return;
      const other = [...pointers].find(([id]) => id !== e.pointerId)[1];
      const length = p => Math.hypot(other.x - p.x, other.y - p.y);
      const scale = length(previous) > 1 ? length(point) / length(previous) : 1;
      api.zoom(scale ** (api.state().tuning.speed / 100), (previous.x + other.x) / 2, (previous.y + other.y) / 2,
        (point.x - previous.x) / 2, (point.y - previous.y) / 2);
    } else if (drag) move(point);
  });
  canvas.addEventListener('pointerup', e => {
    if (!pointers.delete(e.pointerId) || pointers.size) return;
    if (!drag) { canvas.classList.remove('is-dragging'); return; }
    move(local(e));
    const item = drag;
    drag = null;
    canvas.classList.remove('is-dragging');
    if (item.moved) {
      if (item.plan) api.drop(item.plan, item.dx, item.dy, item.how);
      else api.save();
    } else if (!item.modified) api.select(item.id, item.heading);
  });
  for (const name of ['pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(name, e => { if (pointers.has(e.pointerId)) cancel(); });
  }
  canvas.addEventListener('pointerleave', () => api.hover(null));
  canvas.addEventListener('dblclick', e => {
    if (e.shiftKey) api.release(api.hit(local(e), 13).id);
  });
  window.addEventListener('blur', cancel);
  root.addEventListener('keydown', e => {
    if (e.key === 'Escape' && cancel()) {
      e.preventDefault();
      e.stopPropagation();
    }
  });
  canvas.addEventListener('wheel', e => {
    const { scene, tuning } = api.state();
    if (!scene || pointers.size || !e.cancelable) return;
    const intent = wheelIntent(e, tuning.device, burst);
    if (intent === 'scroll') return;
    e.preventDefault();
    burst = e.ctrlKey || e.metaKey ? null : { intent, time: e.timeStamp };
    if (intent === 'pan') {
      const factor = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? scene.height : 1;
      if (e.shiftKey && !e.deltaX) api.pan(-e.deltaY * factor, 0);
      else api.pan(-e.deltaX * factor, -e.deltaY * factor);
    } else if (!gesture) {
      const p = local(e);
      api.zoom(wheelFactor(e, tuning.speed / 100, scene.height), p.x, p.y);
    }
  }, { passive: false });
  // Safari can deliver a trackpad pinch as a series of relative scales.
  canvas.addEventListener('gesturestart', e => { e.preventDefault(); gesture = 1; }, { passive: false });
  canvas.addEventListener('gesturechange', e => {
    if (!gesture || !(e.scale > 0) || drag) return;
    e.preventDefault();
    const p = local(e);
    api.zoom((e.scale / gesture) ** (api.state().tuning.speed / 100), p.x, p.y);
    gesture = e.scale;
  }, { passive: false });
  canvas.addEventListener('gestureend', () => { gesture = null; });

  function keys(e) {
    const { scene, selected, pose, tuning } = api.state();
    if (!scene || e.ctrlKey || e.metaKey || e.altKey || pointers.size) return;
    const direction = { ArrowUp: [0, -12], ArrowDown: [0, 12], ArrowLeft: [-12, 0], ArrowRight: [12, 0] }[e.key];
    const action = e.currentTarget.dataset.turn || mode;
    const point = scene.byId.get(selected);
    if (e.currentTarget === canvas && e.shiftKey && point && ['Delete', 'Backspace'].includes(e.key)) {
      api.release(selected);
    } else if (direction) {
      if (action === 'roll') api.rotate(turn(pose, 0, 0, direction[0] || direction[1]));
      else if (action === 'orbit') api.rotate(turn(pose, ...direction));
      else if (e.shiftKey && point) api.drop(pullPlan(scene, point, 'pin', tuning), ...direction, 'pin');
      else if (e.shiftKey) api.rotate(turn(pose, ...direction));
      else api.pan(-direction[0] * scene.width / 150, -direction[1] * scene.height / 150);
    } else if (['+', '='].includes(e.key)) api.zoom(1.25);
    else if (e.key === '-') api.zoom(0.8);
    else if (e.key === '0') api.fit();
    else return;
    api.save();
    e.preventDefault();
  }
  canvas.addEventListener('keydown', keys);
  for (const el of controls) {
    el.addEventListener('click', () => setMode(mode === el.dataset.turn ? '' : el.dataset.turn));
    el.addEventListener('keydown', keys);
  }
  root.querySelector('[data-quarter]').addEventListener('click', e => {
    cancel(); setMode('');
    api.rotate(turn(api.state().pose, 0, 0, e.shiftKey ? -90 : 90));
    api.fit();
  });
  root.querySelector('[data-front]').addEventListener('click', () => {
    cancel(); setMode(''); api.rotate(frontView()); api.fit();
  });
  root.querySelector('[data-tune="mode"]').addEventListener('input', () => setMode(''));
  return { cancel, snapshot: () => drag?.start, stop() { cancel(); setMode(''); } };
}
