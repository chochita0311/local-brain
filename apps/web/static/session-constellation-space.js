// Graph Atlas's Space camera and elastic link model, in unzoomed field pixels.
// A unit quaternion rotates the scene in screen coordinates. A turn about
// the visible horizontal axis is still horizontal after crossing either pole.
// Neither a camera pose nor a displacement becomes part of the source graph.
export const frontView = () => ({ rotation: [1, 0, 0, 0] });

export function turn(space, dx, dy, roll = 0) {
  const degrees = Math.hypot(dx, dy, roll);
  if (!degrees) return space;
  const angle = degrees * Math.PI / 360, k = Math.sin(angle) / degrees;
  const [a, b, c, d] = space.rotation;
  const w = Math.cos(angle), x = -dy * k, y = dx * k, z = roll * k;
  const q = [w*a - x*b - y*c - z*d, w*b + x*a + y*d - z*c,
    w*c - x*d + y*a + z*b, w*d + x*c - y*b + z*a];
  const length = Math.hypot(...q) * (q[0] < 0 ? -1 : 1);
  const rotation = q.map(v => Math.abs(v) < 1e-12 ? 0 : v / length);
  return { rotation };
}

export function axesFor(space) {
  const [w,x,y,z] = space.rotation;
  return [1-2*(y*y+z*z), 2*(x*y-w*z), 2*(x*z+w*y),
    2*(x*y+w*z), 1-2*(x*x+z*z), 2*(y*z-w*x),
    2*(x*z-w*y), 2*(y*z+w*x), 1-2*(x*x+y*y)];
}

// Keep a measurable plan view at the front, including when the page is
// rolled flat. Lift a pointer delta at constant eye depth using R transpose.
export function lensFor(scene, space) {
  const { width, height } = scene;
  const [a,b,c,d,e,f,g,h,i] = axesFor(space);
  const tilt = Math.min(1, Math.hypot(g, h, 1 - i));
  const strength = tilt / (width * 1.19);
  function project(world) {
    const u = world.x - width / 2, v = world.y - height / 2, w = world.z;
    const depth = g*u + h*v + i*w;
    const factor = 1 / Math.max(.56, Math.min(1.7, 1 - strength * depth));
    return { x: width / 2 + (a*u+b*v+c*w)*factor, y: height / 2 + (d*u+e*v+f*w)*factor, factor, depth };
  }
  function lift(dx, dy, factor) {
    return { x: (a*dx + d*dy) / factor, y: (b*dx + e*dy) / factor, z: (c*dx + f*dy) / factor };
  }
  return { project, lift };
}

// Light falloff affects the drawing alone. Keep sight marks, lettering
// and labels at full contrast and give faraway records a visible floor.
export function distanceInk(z, width, power) {
  const signed = Math.tanh(3.9 * (z || 0) / width) * (power || 0) / 100;
  return { dot: 1 + Math.min(0, signed) * .46, light: 1 + signed * .78, link: 1 + Math.min(0, signed) * .6 };
}

// Build an acyclic outward traversal of the displayed links. Pinned points
// are anchors. Proximity and color cannot transfer force without a link.
export function pullPlan(scene, root, mode, tuning) {
  const plan = new Map();
  const stiffness = tuning.attraction / (tuning.attraction + 68);
  const bind = tuning.cohesion / (tuning.cohesion + 70);
  const limit = Math.min(145, scene.width * .12) * tuning.maxPull / 100;
  function add(p, hops) {
    const mass = Math.sqrt(1 + .14 * (p.degree - 1) + .004 * p.r ** 2);
    const local = p.group === root.group;
    const transmitted = (local ? .54 + .65 * bind : .44) * stiffness;
    const cap = limit * (local ? 1 : .54) / (mass * Math.max(1, hops));
    plan.set(p.item.id, { p, hops, parents: [], mass, cap,
      direct: !hops, permanent: local && (mode === 'pull' || !hops),
      transfer: transmitted / mass, slack: tuning.length * .12,
      recoil: mode !== 'pull' || p.pinned ? 0 : (.19 + .13 * stiffness + .07 * Math.min(1, mass - 1)) });
  }
  add(root, 0);
  if (mode === 'pin') return plan;
  if (mode === 'group') {
    for (const p of scene.points) if (p !== root && !p.pinned && p.group === root.group) add(p, 0);
  }
  // Map iteration visits newly added elements in insertion (breadth-first) order.
  for (const [id, entry] of plan) {
    if (entry.hops >= (mode === 'group' ? 1 : 3)) continue;
    for (const neighbor of entry.p.adjacent) {
      const p = scene.byId.get(neighbor);
      if (p.pinned) continue;
      if (!plan.has(p.item.id)) add(p, entry.hops + 1);
      const child = plan.get(p.item.id);
      if (child.hops !== entry.hops + 1) continue;
      const x = entry.p.x - p.x, y = entry.p.y - p.y;
      child.parents.push({ id, x, y, length: Math.hypot(x,y) });
    }
  }
  return plan;
}

// Each stretched link pulls along its new direction. Shortening a link
// transfers only a small sideways motion. Saturate the resultant once per
// follower so fan-in cannot pull a heavy hub as far as a single small leaf.
export function pullTargets(plan, dx, dy, release = false) {
  const shifts = new Map();
  const distance = Math.hypot(dx, dy);
  for (const [id, entry] of plan) {
    const { direct, recoil, transfer, slack, cap, parents, permanent } = entry;
    if (release && !permanent) { shifts.set(id, { x:0, y:0 }); continue; }
    if (direct) {
      const gain = release && distance ? 1 - Math.min(.88 * cap + 30, distance * recoil) / distance : 1;
      shifts.set(id, { x:dx * gain, y:dy * gain });
      continue;
    }
    let x = 0, y = 0;
    for (const link of parents) {
      const source = shifts.get(link.id);
      const u = link.x + source.x, v = link.y + source.y;
      const length = Math.hypot(u,v);
      const strain = Math.max(0, length - link.length - slack) / (length || 1);
      x += .20 * source.x + .80 * strain * u;
      y += .20 * source.y + .80 * strain * v;
    }
    const load = Math.hypot(x,y);
    const effort = transfer * load / Math.sqrt(parents.length);
    const k = cap && load ? cap * Math.tanh(effort / cap) / load : 0;
    shifts.set(id, { x:x * k, y:y * k });
  }
  return shifts;
}

export function springStep(body, goal, dt, rate, damping, limit) {
  const slices = Math.max(1, Math.ceil(dt * 120)), h = dt / slices;
  for (let i = 0; i < slices; i++) {
    body.vx += ((goal.x - body.x) * rate * rate - 2 * damping * rate * body.vx) * h;
    body.vy += ((goal.y - body.y) * rate * rate - 2 * damping * rate * body.vy) * h;
    body.x += body.vx * h;
    body.y += body.vy * h;
    // Under light damping the mass can overshoot a bounded target. While
    // held, clip only outward velocity and keep the tangential swing.
    if (limit?.cap == null) continue;
    const { p, cap } = limit;
    const dx = body.x - p.x, dy = body.y - p.y;
    const distance = Math.hypot(dx, dy);
    if (distance <= cap) continue;
    const x = dx / distance, y = dy / distance;
    body.x = p.x + x * cap;
    body.y = p.y + y * cap;
    const outward = Math.max(0, body.vx * x + body.vy * y);
    body.vx -= x * outward;
    body.vy -= y * outward;
  }
}

// A pin is absolute. A free displacement follows its computed home when
// the field is resized or retuned. Both are relative to the field dimensions.
export function restoreSpace(saved) {
  const pose = frontView();
  const q = saved?.rotation;
  if (Array.isArray(q) && q.length === 4 && q.every(Number.isFinite) && Math.abs(Math.hypot(...q) - 1) < 1e-6) {
    pose.rotation = [...q];
  }
  const placements = new Map();
  if (Array.isArray(saved?.placements)) {
    for (const entry of saved.placements) {
      if (!Array.isArray(entry) || entry.length !== 5) continue;
      const [id, x, y, z, pinned] = entry;
      if (Number.isSafeInteger(id) && [x, y, z].every(n => Number.isFinite(n) && Math.abs(n) <= 100) &&
          typeof pinned === 'boolean') placements.set(id, { x, y, z, pinned });
    }
  }
  return { pose, placements };
}

export function projectScene(layout, width, height, pose, placements, size) {
  const lens = lensFor({ width, height }, pose);
  const density = Math.min(1, Math.max(0.42, Math.sqrt(width * height / Math.max(1, layout.size)) / 95));
  const byId = new Map();
  for (const [id, home] of layout) {
    const move = placements.get(id), pinned = !!move?.pinned;
    const world = move ? {
      x: move.x * width + (pinned ? 0 : home.x),
      y: move.y * height + (pinned ? 0 : home.y),
      z: move.z * width + (pinned ? 0 : home.z),
    } : home;
    const r = Math.min(9, Math.max(1.6, (4.1 + Math.sqrt(home.degree) * 1.65) * density)) * size / 90;
    byId.set(id, { ...home, home, world, pinned, r, ...lens.project(world) });
  }
  return { width, height, lens, byId, points: [...byId.values()] };
}

// Resolve a drop in the viewing plane. Move a bunch as a rigid body so it
// can pass another group without changing its shape or moving an anchor.
function clearDrop(scene, plan, shifts) {
  const moving = [], fixed = new Map();
  const cell = 32;
  const key = (x, y) => Math.floor(x / cell) + Math.floor(y / cell) * 100000;
  for (const p of scene.points) {
    const id = p.item.id;
    if (plan.get(id)?.direct) {
      moving.push([p, shifts.get(id)]);
    } else {
      const delta = shifts.get(id);
      const x = p.x + (delta?.x || 0), y = p.y + (delta?.y || 0);
      const k = key(x, y);
      if (!fixed.has(k)) fixed.set(k, []);
      fixed.get(k).push({ x, y, r: p.r * p.factor });
    }
  }
  if (!fixed.size) return;
  let dx = 0, dy = 0;
  for (let pass = 0; pass < 8; pass++) {
    let contact = false;
    for (const [p, step] of moving) {
      const x = p.x + step.x + dx, y = p.y + step.y + dy;
      const center = key(x, y);
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const nearby = fixed.get(center + i + 100000 * j);
          if (!nearby) continue;
          for (const q of nearby) {
            const distance = Math.hypot(x - q.x, y - q.y);
            const gap = Math.min(cell, p.r * p.factor + q.r + 3) - distance;
            if (gap <= 0.01) continue;
            dx += distance ? (x - q.x) * gap / distance : gap;
            dy += distance ? (y - q.y) * gap / distance : 0;
            contact = true;
            break;
          }
          if (contact) break;
        }
        if (contact) break;
      }
      if (contact) break;
    }
    if (!contact) break;
  }
  for (const [, step] of moving) { step.x += dx; step.y += dy; }
}

export function place(scene, placements, plan, dx, dy, mode) {
  const shifts = pullTargets(plan, dx, dy, true);
  clearDrop(scene, plan, shifts);
  for (const [id, { p, direct, permanent }] of plan) {
    const step = shifts.get(id);
    if (!permanent || (!step.x && !step.y)) continue;
    const delta = scene.lens.lift(step.x, step.y, p.factor);
    const pinned = direct && (mode === 'pin' || p.pinned);
    placements.set(id, {
      x: (p.world.x + delta.x - (pinned ? 0 : p.home.x)) / scene.width,
      y: (p.world.y + delta.y - (pinned ? 0 : p.home.y)) / scene.height,
      z: (p.world.z + delta.z - (pinned ? 0 : p.home.z)) / scene.width,
      pinned,
    });
  }
  return shifts;
}
