// Graph Atlas's Space settings, restricted to the regular Session graph.
// Input preferences are independent of styling and stay put across presets.
export const dials = {
  speed: [25, 200, 5, 100, 'Zoom sensitivity'],
  unfold: [0, 100, 1, 0, 'Vertical spread'],
  atmosphere: [0, 100, 5, 65, 'Depth cues'],
  resolution: [0.1, 5, 0.1, 1, 'Group resolution'],
  repulsion: [10, 300, 5, 100, 'Node repulsion'],
  attraction: [10, 200, 5, 100, 'Link tension'],
  length: [10, 140, 5, 35, 'Link length'],
  gravity: [0, 220, 5, 100, 'Center pull'],
  cohesion: [0, 200, 5, 60, 'Group pull'],
  friction: [10, 100, 5, 65, 'Damping'],
  maxPull: [0, 200, 5, 85, 'Pull limit'],
  depthPull: [0, 200, 5, 100, 'Depth strength'],
  spacing: [20, 220, 5, 100, 'Depth spacing'],
  size: [50, 170, 5, 90, 'Dot size'],
  opacity: [10, 150, 5, 85, 'Link visibility'],
  weight: [50, 200, 5, 100, 'Stroke width'],
  labels: [0, 60, 1, 14, 'Maximum names'],
  labelSize: [75, 150, 5, 100, 'Name size'],
  groupSize: [10, 22, 1, 14, 'Group name size'],
  blur: [0, 25, 1, 3, 'Glow softness'],
  glow: [0, 100, 5, 55, 'Halo intensity'],
  spread: [40, 200, 5, 100, 'Halo spread']
};
export const axes = {
  free: 'Free', up: 'Up ↑', down: 'Down ↓',
  left: 'Left ←', right: 'Right →', outward: 'Outward'
};
export const arrowModes = {
  all: 'Always', focus: 'On selection', off: 'Off'
};
export const defaults = Object.freeze({
  ...Object.fromEntries(Object.entries(dials).map(([key, spec]) => [key, spec[3]])),
  axis: 'free', arrows: 'focus', groupLabels: true, device: 'auto', mode: 'pull'
});

export const presets = {
  balanced: { name: 'Balanced', values: {} },
  islands: { name: 'Islands', values: { repulsion: 180, cohesion: 165, gravity: 35,
    length: 65, attraction: 65, arrows: 'focus', labels: 9, opacity: 65, glow: 80 } },
  trace: { name: 'Trace', values: { axis: 'right', depthPull: 165, spacing: 155,
    cohesion: 20, opacity: 120, weight: 120, labels: 24, size: 80, glow: 15 } },
  quiet: { name: 'Quiet', values: { labels: 6, arrows: 'focus', opacity: 45,
    size: 75, weight: 85, glow: 20, groupLabels: false } }
};

export const devices = { auto: 'Auto', mouse: 'Mouse', trackpad: 'Trackpad' };
export const modes = { pull: 'Elastic', group: 'Move group', pin: 'Pin' };
const choices = { axis: axes, arrows: arrowModes, device: devices, mode: modes };

export function tuningFor(saved) {
  const tuning = { ...defaults };
  for (const [key, [min, max, step]] of Object.entries(dials)) {
    const value = saved?.[key], offset = (value - min) / step;
    if (Number.isFinite(value) && min <= value && value <= max &&
        Math.abs(offset - Math.round(offset)) < 1e-7) tuning[key] = value;
  }
  for (const [key, items] of Object.entries(choices)) {
    const value = saved?.[key];
    if (typeof value === 'string' && Object.hasOwn(items, value)) tuning[key] = value;
  }
  if (typeof saved?.groupLabels === 'boolean') tuning.groupLabels = saved.groupLabels;
  return tuning;
}

export function applyPreset(previous, name) {
  const { device, speed, mode } = previous;
  return { ...defaults, ...presets[name].values, device, speed, mode };
}
