import { applyPreset, arrowModes, axes, defaults, devices, dials, modes, presets } from './session-constellation-tuning.js';
import { axesFor } from './session-constellation-space.js';
import { spaceChoice } from './session-constellation-choice.js';

const choices = {
  axis: ['Depth axis', axes],
  arrows: ['Arrows', arrowModes],
  device: ['Input', devices],
};
const groups = [
  ['Forces', ['attraction', 'maxPull', 'gravity', 'cohesion', 'repulsion', 'length', 'friction'],
    'Pull limit caps how far neighbors follow an elastic drag. At zero only the grabbed star moves.'],
  ['Grouping', ['resolution'], 'Higher values favor smaller groups. Links define groups. Colors identify branches.'],
  ['Layout depth', ['axis', 'depthPull', 'spacing'], 'Each connected set starts at its most connected session. Steps count links in either direction.'],
  ['Lines & light', ['arrows', 'opacity', 'weight', 'glow', 'spread', 'blur']],
  ['Names & dots', ['size', 'labels', 'labelSize', 'groupLabels', 'groupSize'],
    'Group names and session names are separate. Crowded names may be skipped.'],
  ['Mouse & trackpad', ['device', 'speed'], 'Scroll a mouse to zoom. Swipe a trackpad to pan. Pinch or use ⌘ / Ctrl + scroll to zoom.'],
];
const units = { resolution: '', length: '', labels: '', groupSize: 'px', blur: 'px' };
const hints = {
  pull: 'Pull a star. Alt + drag moves its group.',
  group: 'Drag a star to move its group. Fixed neighbors stay put.',
  pin: 'Drag a star to pin its position. Shift + double-click to release.',
};

function node(tag, text) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  return el;
}
function button(text, run) {
  const el = node('button', text);
  el.type = 'button';
  el.addEventListener('click', run);
  return el;
}

export function spaceControls(root, { change, reset, preview, unpin }) {
  const panel = root.querySelector('[data-settings]');
  const browser = root.querySelector('.constellation-browser');
  const explore = root.querySelector('[data-explore]'), adjust = root.querySelector('[data-adjust]');
  const tools = root.querySelector('.constellation-tools');
  const hint = node('p'), inputs = new Map(), outputs = new Map(), pickers = new Map();
  let tuning = defaults, linked = false;

  function switchTo(settings) {
    browser.inert = settings;
    panel.hidden = !settings;
    explore.setAttribute('aria-pressed', String(!settings));
    adjust.setAttribute('aria-pressed', String(settings));
  }
  explore.addEventListener('click', () => switchTo(false));
  adjust.addEventListener('click', () => switchTo(true));

  function choice(key, name, items, pane) {
    const picker = spaceChoice(root, key, name, items, pane);
    inputs.set(key, picker.trigger);
    pickers.set(key, picker);
    return picker.element;
  }
  tools.prepend(choice('mode', 'Drag a star', modes));

  function control(key) {
    if (choices[key]) {
      const [name, items] = choices[key];
      const row = node('div');
      row.className = 'constellation-choice-row';
      row.append(node('span', name), choice(key, name, items, panel));
      return row;
    }
    const label = node('label');
    const input = node('input');
    input.dataset.tune = key;
    inputs.set(key, input);
    if (key === 'groupLabels') {
      input.type = 'checkbox';
      label.append(input, 'Show group names');
    } else {
      const [min, max, step, , name] = dials[key];
      Object.assign(input, { type: 'range', min, max, step });
      const value = node('span');
      value.setAttribute('aria-hidden', 'true');
      outputs.set(key, value);
      label.append(node('span', name), input, value);
    }
    return label;
  }
  const styles = node('div');
  styles.className = 'constellation-presets';
  for (const [key, preset] of Object.entries(presets)) {
    const control = button(preset.name, () => change(applyPreset(tuning, key)));
    control.dataset.preset = key;
    styles.append(control);
  }
  const formation = node('div');
  formation.className = 'constellation-presets constellation-formation';
  const gather = button('Gather', () => change({ ...tuning, unfold: 0 }));
  const vertical = button('Vertical', () => change({ ...tuning, unfold: 100 }));
  const play = button('Preview', preview);
  gather.dataset.gather = ''; vertical.dataset.vertical = ''; play.dataset.preview = '';
  formation.append(gather, vertical, play);
  hint.setAttribute('role', 'status');
  panel.append(formation, control('unfold'), control('atmosphere'), hint);
  for (const [title, keys, note] of groups) {
    const section = node('details');
    section.open = title === 'Forces' || title === 'Grouping';
    section.append(node('summary', title), ...keys.map(control));
    if (note) section.append(node('p', note));
    panel.append(section);
  }
  const resetPositions = button('Reset positions', reset);
  resetPositions.dataset.resetPositions = '';
  const restore = button('Reset controls', () => change({ ...defaults }, { reset: true }));
  restore.dataset.resetControls = '';
  const release = button('Release all', unpin);
  release.title = 'Release all fixed star positions and keep free adjustments';
  release.dataset.releaseAll = '';
  const actions = node('div');
  actions.className = 'constellation-presets';
  actions.append(restore, resetPositions, release);
  styles.classList.add('constellation-styles');
  panel.append(styles, actions, node('p', 'Positions apply to this map in this tab. Shift + arrows moves a selected star on the canvas. Shift + Delete releases it.'));

  for (const [key, el] of inputs) {
    el.addEventListener('input', () => {
      const value = el.type === 'checkbox' ? el.checked : el.type === 'range' ? el.valueAsNumber : el.value;
      change({ ...tuning, [key]: value });
    });
  }
  function sync(next, connected = linked) {
    linked = connected;
    tuning = next;
    for (const [key, el] of inputs) {
      if (pickers.has(key)) pickers.get(key).sync(tuning[key]);
      else if (el.type === 'checkbox') el.checked = tuning[key];
      else el.value = tuning[key];
      const value = outputs.get(key);
      if (value) {
        value.textContent = (key === 'resolution' ? tuning[key].toFixed(1) : tuning[key]) + (units[key] ?? '%');
        el.setAttribute('aria-valuetext', value.textContent);
        el.style.setProperty('--amount', (tuning[key] - el.min) * 100 / (el.max - el.min) + '%');
      }
    }
    inputs.get('depthPull').disabled = inputs.get('spacing').disabled = tuning.axis === 'free';
    inputs.get('groupSize').disabled = !tuning.groupLabels;
    inputs.get('spread').disabled = inputs.get('blur').disabled = !tuning.glow;
    inputs.get('labelSize').disabled = !tuning.labels;
    gather.disabled = vertical.disabled = inputs.get('unfold').disabled = !linked;
    gather.setAttribute('aria-pressed', String(tuning.unfold === 0));
    vertical.setAttribute('aria-pressed', String(tuning.unfold === 100));
    for (const el of styles.children) {
      const style = applyPreset(tuning, el.dataset.preset);
      el.setAttribute('aria-pressed', String(Object.keys(style).every(key => style[key] === tuning[key])));
    }
  }
  function playing(active, reduced) {
    play.hidden = !linked || reduced;
    play.textContent = active ? 'Stop' : 'Preview';
    play.setAttribute('aria-pressed', String(active));
    play.title = active ? 'Stop and return' : 'Preview the other arrangement and return';
    hint.textContent = active ? 'Previewing the other arrangement. Your positions will return.' :
      !linked ? 'Show two linked sessions to adjust their arrangement.' :
      hints[tuning.mode] + ' Shift + drag to orbit. Shift + click 90° to reverse.';
  }
  function positions(placements, selected) {
    const clear = root.querySelector('[data-release-position]');
    if (clear) clear.hidden = !placements.has(selected);
    resetPositions.disabled = !placements.size;
    let count = 0;
    for (const move of placements.values()) if (move.pinned) count++;
    release.disabled = !count;
    release.textContent = 'Release all (' + count + ')';
  }
  sync(defaults);
  return { sync, positions, playing, explore: () => switchTo(false) };
}

export function orientation(root, space) {
  const [a, b, c, d, e, f] = axesFor(space);
  const basis = [[a, d], [-b, -e], [c, f]];
  const sky = root.querySelector('[data-field]').style;
  sky.setProperty('--far-x', (6 * c + 4 * b + a - 1) + '%');
  sky.setProperty('--far-y', (7 * f + 3 * d + 2 * (e - 1)) + '%');
  sky.setProperty('--bank', (-14 + 17 * d + 6 * c - 6 * f) + 'deg');
  root.querySelectorAll('[data-turn="orbit"] line').forEach((line, i) => {
    line.setAttribute('x2', 12 + basis[i][0] * 9);
    line.setAttribute('y2', 12 + basis[i][1] * 9);
  });
  const [w, ...components] = space.rotation;
  const axis = components.filter(Boolean).length === 1 ? components.findIndex(Boolean) : -1;
  const radians = axis < 0 ? Math.acos(Math.min(1, Math.abs(w))) : Math.atan2(components[axis], w);
  const angle = (360 + Math.round(360 * radians / Math.PI)) % 360;
  root.querySelector('[data-angle]').textContent = angle ? (axis < 0 ? '' : ['↕ ', '↔ ', '↻ '][axis]) + angle + '°' : '';
}
