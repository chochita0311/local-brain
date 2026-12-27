// Run inside qa-navigation-browser's synthetic Sessions scope. Exercise the
// actual controls and pointer capture, including cancellation mid-drag.
export async function checkSpace({ send, evaluate, click, capture, assert, delay, wait, graphView }) {
  const camera = async () => { await delay(175); return (await graphView()).camera; };
  const key = async (key, code, modifiers = 0) => {
    for (const type of ['keyDown', 'keyUp']) {
      await send('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: code, modifiers });
    }
  };
  const mouse = (type, x, y, modifiers) => send('Input.dispatchMouseEvent', {
    type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, modifiers, clickCount: 1,
  });
  const box = await evaluate(`document.querySelector('[data-field] canvas').getBoundingClientRect().toJSON()`);
  async function drag(x, y, dx, dy, modifiers = 0, cancel = false) {
    await mouse('mousePressed', x, y, modifiers);
    for (let i = 1; i <= 4; i++) {
      await mouse('mouseMoved', x + dx * i / 4, y + dy * i / 4, modifiers);
      await delay(19);
    }
    if (cancel) await key('Escape', 27);
    await mouse('mouseReleased', x + dx, y + dy, modifiers);
    return camera();
  }

  const picker = name => '[data-tune="' + name + '"]';
  const openBelow = async name => {
    await click(picker(name));
    assert(await evaluate(`(() => {
      const button = document.querySelector('${picker(name)}');
      const list = document.getElementById(button.getAttribute('aria-controls'));
      const a = button.getBoundingClientRect(), b = list.getBoundingClientRect();
      return button.matches('[role="combobox"][aria-expanded="true"]') && document.activeElement === button &&
        list.matches('[role="listbox"]:not([hidden])') && b.top > a.bottom && Math.abs(b.left - a.left) < 1 &&
        b.bottom <= innerHeight && list.querySelector('[aria-selected="true"]').dataset.value === button.value &&
        document.getElementById(button.getAttribute('aria-activedescendant')).hasAttribute('data-active');
    })()`), name + ' opens below the trigger with the current option active');
  };
  await openBelow('mode');
  await key('End', 35);
  assert(await evaluate(`document.querySelector('.constellation-choice [data-active]').dataset.value==='pin' &&
    document.querySelector('[data-tune="mode"]').value==='pull'`), 'moving to Pin has not selected it');
  await key('Escape', 27);
  assert(await evaluate(`document.querySelector('#session-constellation').open &&
    document.activeElement.matches('[data-tune="mode"][aria-expanded="false"]') &&
    !document.activeElement.hasAttribute('aria-activedescendant')`), 'Escape dismisses just the menu');
  await click('[data-turn="orbit"]');
  await openBelow('mode');
  await key('m', 77);
  await key('Enter', 13);
  assert((await camera()).tuning.mode === 'group' && await evaluate(`!document.querySelector('[data-turn][aria-pressed=true]')`),
    'typeahead and Enter select Move group and end the turn tool');
  await openBelow('mode');
  await click('#constellation-options-mode [data-value="pin"]');
  assert((await camera()).tuning.mode === 'pin', 'click commits Pin');
  await openBelow('mode');
  await click('[data-adjust]');
  assert(await evaluate(`!document.querySelector('.constellation-choice [role=listbox]:not([hidden])')`),
    'switching panes dismisses the open drag menu');
  const section = '[data-settings] details:has([data-tune="axis"]) summary';
  await click(section);
  await openBelow('axis');
  await key('End', 35);
  await key('Tab', 9);
  assert((await camera()).tuning.axis === 'outward' && await evaluate(`
    document.activeElement.matches('[data-tune="depthPull"]') && !document.activeElement.disabled`),
    'Tab commits the axis and moves to the enabled depth control');
  await click(section);
  await click('[data-reset-controls]');
  assert(await evaluate(`document.querySelector('[data-tune="mode"]').textContent === 'Elastic' &&
    document.querySelector('[data-tune="axis"]').textContent === 'Free' &&
    document.querySelector('[data-tune="depthPull"]').disabled`), 'reset synchronizes both menus and the dependent control');
  // The reset schedules a paint. Capture the restored field after that frame.
  await evaluate('document.querySelector("[data-settings]").scrollTop = 0; new Promise(resolve => requestAnimationFrame(() => resolve(true)))');
  const pixels = () => evaluate(`document.querySelector('[data-field] canvas').toDataURL()`);
  const before = await pixels();
  if (await evaluate(`!document.querySelector('[data-preview]').hidden`)) {
    await click('[data-preview]'); await delay(440);
    assert(before !== await pixels() && (await camera()).tuning.unfold === 0, 'preview leaves the chosen spread unchanged');
    await click('[data-preview]'); await delay(120);
    assert(before === await pixels(), 'stopping Preview restores the exact field');
  }
  await click('[data-vertical]');
  assert((await camera()).tuning.unfold === 100, 'vertical columns enabled');
  await click('[data-gather]');
  assert((await camera()).tuning.unfold === 0, 'gather restores the original spread');
  await click('[data-preset="islands"]');
  assert((await camera()).tuning.cohesion === 165, 'Adjust applies the Islands preset');
  await click('[data-preset="balanced"]');
  await click('[data-turn="orbit"]');
  await evaluate(`document.querySelector('[data-tune="attraction"]').focus()`);
  await key('ArrowRight', 39);
  assert((await camera()).tuning.attraction === 105, 'Link tension responds to the keyboard');
  assert(await evaluate(`document.querySelector('[data-turn="orbit"]').getAttribute('aria-pressed') === 'true'`),
    'ordinary sliders preserve the active rotation tool');
  await capture('constellation-adjust');
  await click('[data-reset-controls]');
  assert(await evaluate(`!document.querySelector('[data-turn][aria-pressed=true]') && document.querySelector('[data-tune="mode"]').value === 'pull'`),
    'Reset controls ends rotation and restores Elastic');
  await evaluate(`const limit = document.querySelector('[data-tune="maxPull"]');
    limit.value = 0; limit.dispatchEvent(new Event('input'));`);
  await wait(`!document.querySelector('[data-reset-layout]').disabled`);
  await click('[data-reset-layout]');
  assert((await camera()).tuning.maxPull===85, 'layout reset includes the elastic pull limit');
  await click('[data-undo-layout]');
  assert((await camera()).tuning.maxPull===0, 'layout undo restores the limit even when it alone changed');
  await click('[data-reset-controls]');
  await click('[data-explore]');
  await evaluate(`document.querySelector('[data-field] canvas').focus()`);
  await key('ArrowRight', 39, 8);
  const pinned = await camera();
  const [id, u, v, , fixed] = pinned.placements[0];
  assert(id === 2 && fixed && pinned.placements.length === 1, 'Shift + arrow pins the selected position only');
  const px = box.x + u * box.width, py = box.y + v * box.height;
  const cancelled = await drag(px, py, 63, 40, 0, true);
  assert(JSON.stringify(cancelled.placements) === JSON.stringify(pinned.placements) &&
    await evaluate('document.querySelector("#session-constellation").open'), 'Escape cancels a pull without closing');
  await click('[data-release-position]');
  assert(!(await camera()).placements.length, 'Release position removes placement, keeping the regular session selected');
  await mouse('mousePressed', box.x + 35, box.y + 45, 8);
  await mouse('mouseMoved', box.x + 110, box.y + 80, 8);
  await wait(`document.querySelector('[data-angle]').textContent.length>0`);
  await evaluate(`document.querySelector('[data-inspector]').dispatchEvent(new Event('scroll'))`);
  assert((await camera()).rotation[0] === 1, 'a pending save omits a partial orbit');
  await evaluate(`document.dispatchEvent(new CustomEvent('localbrain:content',{
    detail:{root:document.querySelector('[data-inventory-content]')}
  }))`);
  await wait(`document.querySelector('#session-constellation:not(.is-loading) [data-open-session="2"]')`);
  await mouse('mouseReleased', box.x + 110, box.y + 80, 8);
  assert((await camera()).rotation[0] === 1 && await evaluate(`!document.querySelector('[data-angle]').textContent`),
    'inventory refresh cancels a pending turn and restores the committed pose');
  const turned = await drag(box.x + 35, box.y + 45, 83, -24, 8);
  assert(turned.rotation[0] < 0.99 && !turned.placements.length && (await graphView()).selected === 2,
    'Shift drag orbits without selecting or moving a star');
  await capture('constellation-orbit');
  await click('[data-adjust]');
  await click('[data-vertical]');
  await evaluate(`for (const [key,value] of Object.entries({attraction:165,glow:70,speed:115})) {
    const input=document.querySelector('[data-tune="'+key+'"]');
    input.value=value;input.dispatchEvent(new Event('input'));
  }`);
  await click('[data-explore]');
  await evaluate(`document.querySelector('[data-field] canvas').focus()`);
  await key('ArrowRight', 39, 8);
  await click('[data-zoom="1"]');
  const changed = await camera();
  assert(changed.rotation[0]<0.99 && changed.placements[0]?.[4] && changed.tuning.unfold===100 &&
    changed.tuning.attraction===165 && changed.zoom===1.25, 'layout includes orbit, pin, spread, zoom and tension');
  await click('[data-reset-layout]');
  const reset = await camera();
  assert(reset.rotation[0]===1 && reset.placements.length===0 && reset.tuning.unfold===0 &&
    reset.tuning.attraction===100 && reset.zoom===1 && reset.tuning.glow===70 && reset.tuning.speed===115 &&
    (await graphView()).selected===2 && (await graphView()).query==='inventory',
    'layout reset restores physical settings and preserves reading state, glow and input');
  const reverted = await drag(box.x + 25, box.y + 45, 55, 35, 8, true);
  assert(reverted.rotation[0]===1 && await evaluate(`!!document.querySelector('[data-undo-layout]')`),
    'cancelling an orbit leaves layout undo available');
  await click('[data-undo-layout]');
  assert(JSON.stringify(await camera())===JSON.stringify(changed),'undo restores the exact prior layout');
  await click('[data-reset-layout]');
  await click('[data-quarter]');
  await wait(`!document.querySelector('[data-undo-layout]')`);
  await click('[data-front]'); await click('[data-quarter]');
  const quarter = await camera();
  assert(Math.abs(quarter.rotation[3] - Math.SQRT1_2) < 0.00001, 'quarter turn is planar');
  const point = await evaluate(`document.querySelector('[data-quarter]').getBoundingClientRect().toJSON()`);
  for (const type of ['mousePressed', 'mouseReleased']) await mouse(type, point.x + 5, point.y + 5, 8);
  assert((await camera()).rotation[0] === 1, 'Shift click reverses quarter turn');
  await click('[data-turn="roll"]');
  await key('ArrowRight', 39);
  await wait(`document.querySelector('[data-angle]').textContent.includes('12°')`);
  await click('[data-front]');
  await click('[data-adjust]'); await click('[data-preset="balanced"]'); await click('[data-explore]');
  assert((await camera()).tuning.attraction === 100 && (await graphView()).selected === 2,
    'returning to Explore retains the selected session');
}
