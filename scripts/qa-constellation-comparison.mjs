export async function checkHeadings({ send, evaluate, click, assert, wait, delay, graphView, visibilityWrites }) {
  // Use the positions actually painted by this browser, not fixed screen
  // coordinates or layout internals. Only instrument the synthetic canvas.
  await evaluate(`(()=>{
    const canvas=document.querySelector('[data-field] canvas'), ctx=canvas.getContext('2d');
    const clear=ctx.clearRect, draw=ctx.fillText;
    __qa.labels=[];
    ctx.clearRect=function(...args) { __qa.labels=[]; clear.apply(this,args); };
    ctx.fillText=function(name,x,y,...args) {
      const box=canvas.getBoundingClientRect();
      __qa.labels.push({name, x:x+box.left+this.measureText(name).width/2, y:y+box.top});
      draw.call(this,name,x,y,...args);
    };
  })()`);
  async function press(pattern) {
    const target = `__qa.labels.find(label=>${pattern}.test(label.name))`;
    await wait(`!!${target}`);
    const { name, x, y } = await evaluate(target);
    await send('Input.dispatchMouseEvent', { type:'mouseMoved', x, y });
    await delay(90);
    for (const type of ['mousePressed','mouseReleased']) {
      await send('Input.dispatchMouseEvent', { type, x, y, button:'left', clickCount:1 });
    }
    await delay(160);
    return name;
  }
  const writes = visibilityWrites.length;
  await click('[data-fit]');
  await press(/^long-syn/);
  const folder = await graphView();
  assert(folder.project && !folder.selected && !folder.group && await evaluate(`!!document.querySelector('.constellation-folder button')`),
    'project heading explores that folder, without opening the anchor session');
  const name = await press(/^(main|integration|feature\/stock|feature\/receipt)$/);
  const group = await graphView();
  assert(group.group && !group.selected && group.project === folder.project &&
    name === await evaluate(`document.querySelector('[data-inspector] h3').textContent`),
    'branch heading opens the corresponding branch inside the project');
  await click('.constellation-back');
  await click('.constellation-folder button');
  await delay(160);
  assert(!(await graphView()).project && visibilityWrites.length === writes &&
    await evaluate(`[...document.querySelectorAll('[data-project-options] input')].every(row=>row.checked)`),
    'temporary heading navigation leaves every saved project choice untouched');
  await evaluate(`(()=>{
    const ctx=document.querySelector('[data-field] canvas').getContext('2d');
    delete ctx.clearRect;delete ctx.fillText;delete __qa.labels;
  })()`);
}

export async function checkComparison({ send, evaluate, click, capture, assert, delay, wait, back, graphReady }) {
  let entry = await evaluate('location.pathname+location.search+location.hash');
  const read = (expression) => evaluate(`(()=>{const panel=document.querySelector('[data-inspector]');return ${expression};})()`);
  const resize = async (width, height) => {
    await send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor:1, mobile:false});
    await delay(160);
  };
  await click('[data-tab="splits"]');
  const height = await evaluate(`document.querySelector('[data-field] canvas').clientHeight`);
  await click('[data-search]');
  await send('Input.insertText', {text:'no-such-split'});
  assert(await read(`!panel.querySelector('[data-session]') && panel.querySelector('[data-tab="splits"][aria-pressed="true"]') &&
    document.querySelector('[data-field] canvas').clientHeight===${height}`),
    'an empty split search keeps the field height and active filter');
  await click('[data-inspector] .constellation-more');
  assert(await read(`!!panel.querySelector('[data-session="2"] .constellation-next') &&
    !panel.querySelector('[data-session="5"]') && [...panel.querySelectorAll('[data-session]')].every(row=>row.querySelector('.constellation-next'))`),
    'splits expose the starting point without needing a search or mixing in the shared end');
  await capture('constellation-splits');
  await click('[data-session="2"]');
  await click('.constellation-record summary');
  await click('[data-compare]');
  assert(await read(`panel.querySelector('h3').innerText==='Checkout receipt inventory reservation' &&
    panel.querySelector('.constellation-byline').innerText.includes('main') &&
    panel.querySelectorAll('.constellation-connection').length===2 &&
    [...panel.querySelectorAll('.constellation-end')].every(end=>end.innerText.includes('Shared session')) &&
    panel.querySelectorAll('.constellation-end').length===2 && !document.querySelector('[data-search]').getClientRects().length`),
    'comparison retains the full starting title and branch, with the shared destination on both arms');
  await capture('constellation-compare');
  await click('[data-tune="mode"]');
  for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
  assert(await evaluate(`document.querySelector('#session-constellation[open]').classList.contains('is-comparing') &&
    document.activeElement.matches('[data-tune="mode"][aria-expanded="false"]')`),
    'Escape dismisses the drag menu before leaving comparison');
  await resize(1715, 638);
  const fieldWidth = await evaluate(`document.querySelector('[data-field] canvas').clientWidth`);
  assert(fieldWidth > 900 && await read(`panel.clientWidth > 600 && panel.scrollWidth === panel.clientWidth &&
    [...panel.querySelectorAll('h3, .constellation-byline, .constellation-evidence summary, .constellation-end summary')]
      .every(node=>node.getBoundingClientRect().top >= panel.getBoundingClientRect().top &&
        node.getBoundingClientRect().bottom <= panel.getBoundingClientRect().bottom)`),
    'a wide shallow window fits the starting point, both reasons and both shared ends beside the graph');
  await capture('constellation-compare-landscape');
  await click('[data-compare]');
  assert(await evaluate(`document.querySelector('[data-field] canvas').clientWidth === ${fieldWidth} &&
    !!document.querySelector('.constellation-record[open]')`),
    'leaving the comparison restores Details without moving the field');
  await click('[data-compare]');
  await resize(390, 844);
  assert(await read(`!document.querySelector('[data-field]').getClientRects().length &&
    panel.clientHeight > 550 && panel.scrollWidth===panel.clientWidth && !document.querySelector('[data-adjust]').hidden`),
    'phone comparison gives the available height to reading without horizontal overflow');
  await capture('constellation-compare-phone');
  await click('[data-adjust]');
  assert(await evaluate(`document.querySelector('[data-field] canvas').clientHeight>0 &&
    document.querySelector('[data-settings]').clientHeight>0`),'Adjust brings back the map while comparing on a phone');
  await click('[data-explore]');
  await resize(390, 610);
  await click('.constellation-evidence summary');
  await wait(`document.querySelector('.constellation-evidence summary').innerText==='Connection details'`);
  const here = '.constellation-evidence[open] [data-reading="here-4"]';
  const question = await evaluate(`document.querySelector('${here}').hash`);
  await click(here);
  await wait(`location.pathname==='/sessions/2' && location.hash==='${question}' && document.readyState==='complete'`);
  await delay(250);
  const currentQuestion = () => evaluate(`document.querySelector('[data-reader-jump][aria-current="location"]')?.hash === location.hash`);
  assert(await currentQuestion() && await evaluate(`document.querySelector(location.hash).innerText.includes('inventory reservation') &&
    !document.querySelector('.reader-jump-list li:last-child [aria-current]')`),
    'a short conversation keeps the chosen question current even when its last message is visible');
  await click('.reader-jump-list li:first-child a');
  await wait(`location.hash !== '${question}' && !!document.querySelector('.reader-jump-list li:first-child [aria-current]')`);
  assert(await currentQuestion() && await evaluate(`document.querySelector('.event-row.is-located') === document.querySelector(location.hash)`),
    'choosing another question moves the target and the list together');
  await back(entry);
  await graphReady();
  await wait(`document.activeElement === document.querySelector('${here}')`);
  await click('.constellation-end summary');
  // Opening a route renders its stops in the native disclosure's toggle
  // event. Use the second summary's location only after that reflow.
  await wait(`!!document.querySelector('.constellation-step[data-session="5"]')`);
  await click('.constellation-end:not([open]) summary');
  const step = '.constellation-connection:last-child .constellation-step[data-session="5"]';
  await wait(`!!document.querySelector('${step}')`);
  for (const [arm, line, phrase] of [[3, 1, 'printed copy'], [4, 51, 'stock runs low']]) {
    const selector = '[data-reading="path-' + arm + '-5-question"]';
    const target = 'event-' + '5'.padStart(32, '0') + line.toString(16).padStart(32, '0');
    assert(await read(`panel.querySelector('${selector}').getAttribute('aria-label').includes('via feature/${arm === 3 ? 'receipt' : 'stock'}')`),
      'the shared destination names its own arm for assistive reading ' + arm);
    const failure = arm === 4 && await send('Page.addScriptToEvaluateOnNewDocument', {source:`{
      const original = window.fetch;
      window.fetch = (...args) => {
        const url = new URL(String(args[0]), location.href);
        if (url.pathname === '/sessions/5/conversation') {
          (__qa.pages ??= []).push(url.searchParams.get('until'));
          if (__qa.pages.length === 1) return Promise.resolve(new Response(null, { status: 503 }));
        }
        return original(...args);
      };
    }`});
    await evaluate(`document.querySelector('${selector}').focus()`);
    for (const type of ['keyDown', 'keyUp']) {
      await send('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    }
    if (failure) {
      await wait(`location.pathname==='/sessions/5' && !!document.querySelector('[data-conversation-retry]:not([hidden])')`);
      await send('Page.removeScriptToEvaluateOnNewDocument', failure);
      await click('[data-conversation-retry]');
      await wait('__qa.pages.length >= 2');
      assert(await evaluate(`__qa.pages[0] === '${target.slice(6)}' && __qa.pages[1] === __qa.pages[0]`),
        'retry asks for the same deep question after a failed reader request');
    }
    await wait(`location.pathname==='/sessions/5' && location.hash==='#${target}' &&
      document.getElementById('${target}')?.innerText.includes('${phrase}')`);
    await wait(`(() => {
      const box = document.getElementById('${target}').getBoundingClientRect();
      return box.top >= 0 && box.top < innerHeight - 60;
    })()`);
    assert(await currentQuestion(), 'the reader marks the question from arm ' + arm);
    await capture('constellation-question-' + arm);
    if (arm === 4) {
      assert(await evaluate(`(() => {
        const row = document.getElementById('${target}');
        return Math.abs(row.getBoundingClientRect().top - parseFloat(getComputedStyle(row).scrollMarginTop)) < 2;
      })()`), 'retrying a distant question lands below the toolbar without a second animated scroll');
      await send('Input.dispatchMouseEvent', {type:'mouseWheel', x:175, y:333, deltaX:0, deltaY:-4000});
      await wait(`window.scrollY === 0 && !!document.querySelector('.reader-jump-list li:first-child [aria-current]')`);
      assert(!await evaluate(`!!document.querySelector('.event-row.is-located')`),
        'the first upward wheel movement releases the question and follows the reading position');
      await evaluate(`document.querySelector('.detail-backlinks a.back-link').scrollIntoView({block:'nearest'})`);
      await wait(`(() => {
        const link = document.querySelector('.detail-backlinks a.back-link');
        const box = link.getBoundingClientRect();
        return link.contains(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2));
      })()`);
      await capture('constellation-reader-return');
      await click('.detail-backlinks a.back-link');
      entry = '/sessions?display=constellation';
      await wait(`location.pathname+location.search==='${entry}' && document.readyState==='complete'`);
    } else await back(entry);
    await graphReady();
    await delay(160);
    assert(await read(`panel.querySelectorAll('.constellation-end[open]').length===2 &&
      document.activeElement===panel.querySelector('${selector}') &&
      panel.clientWidth===panel.scrollWidth`),
      'keyboard opens the correct question and returns to the exact arm ' + arm);
  }
  await evaluate(`document.querySelector('${step}').scrollIntoView({block:'end'})`);
  await delay(120);
  const position = await read(`panel.scrollTop`);
  assert(position>0 && await read(`panel.querySelector('.constellation-evidence').innerText.includes('inferred from activity')`),
    'expanded evidence distinguishes order from keyword relevance in a scrollable view');
  await click(step);
  assert(await read(`panel.querySelector('[data-reading="arrival-5"]')?.hash.endsWith('0001')`),
    'inspecting a shared stop retains the question reached from this arm');
  const scrolled = await read(`(() => {
    panel.querySelector('[data-open-session="5"]').scrollIntoView({block:'nearest'});
    return panel.scrollTop;
  })()`);
  await click('[data-open-session="5"]');
  await wait('location.pathname==="/sessions/5" && document.readyState==="complete"');
  await back(entry);
  await graphReady();
  assert(scrolled>0 && await read(`panel.querySelector('.constellation-back').innerText.includes('Back to split') &&
    Math.abs(panel.scrollTop-${scrolled})<=2 && document.activeElement!==panel.querySelector('.constellation-back')`),
    'returning from the original preserves a scrolled candidate without forcing focus to the top');
  await click('.constellation-back');
  await delay(180);
  assert(await read(`panel.querySelectorAll('.constellation-end[open]').length===2 &&
    !!panel.querySelector('.constellation-evidence[open]') && Math.abs(panel.scrollTop-${position})<=2 &&
    document.activeElement===panel.querySelector('${step}')`),
    'both routes, evidence, scroll and focus on the second copy of the shared stop return together');
  await capture('constellation-compare-return');
  await click('.constellation-neighbor[data-session="4"]');
  assert(await read(`!!panel.querySelector('[data-open-session="4"]') && !panel.querySelector('[data-session="3"]')`),
    'the other arm is reachable and does not inherit its sibling as a continuation');
  await resize(390, 844);
  await click('[data-open-session="4"]');
  await wait('location.pathname==="/sessions/4" && document.readyState==="complete"');
  await back(entry);
  await graphReady();
  assert(await read(`panel.scrollTop===0 && document.activeElement===panel.querySelector('.constellation-back')`),
    'the return to the split has focus after reading the original at the top of a candidate');
  await click('[data-history-toggle]');
  await click('[data-stop="5"]');
  assert(await read(`!!panel.querySelector('[data-open-session="5"]') && panel.querySelector('.constellation-back').innerText.includes('Back to split')`),
    'moving from a candidate through dates keeps the return to its split');
  assert(await read(`panel.querySelector('[data-reading="arrival-5"]')?.hash.endsWith('0033') &&
    panel.innerText.includes('No later match on this path.') &&
    [...panel.querySelectorAll('section')].some(section=>section.querySelector('h4')?.innerText.startsWith('Other questions') &&
      section.querySelector('[data-session="3"]'))`),
    'the stock date opens its own question and keeps the receipt arm outside the active path');
  await click('.constellation-back');
  assert(await read(`document.activeElement.dataset.reading==='neighbor-4' && !!panel.querySelector('.constellation-evidence[open]')`),
    'a date detour restores the chosen arm and open evidence');
  for (const type of ['keyDown','keyUp']) {
    await send('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  }
  assert(await read(`!!panel.querySelector('.constellation-record[open]') && !!document.querySelector('[data-field] canvas').clientWidth &&
    document.activeElement.matches('[data-compare]')`),
    'Escape exits comparison first and restores the original inspector and map');
  await resize(1440,900);
  await click('.constellation-back');
  assert(await read(`panel.querySelector('[data-tab="splits"]').getAttribute('aria-pressed')==='true' &&
    document.activeElement.dataset.session==='2'`),'leaving the selection restores the split results and focused row');
  await click('[data-tab="sessions"]');
}

export async function checkTextComparison({ send, evaluate, click, assert, wait, reloadGraph, graphView }) {
  await click('[data-tab="splits"]');
  await click('[data-session="2"]');
  await click('[data-zoom="1"]');
  await click('[data-compare]');
  await wait('!!LocalBrainNavigation.getView("sessionConstellation")?.comparison');
  const { camera } = await graphView();
  const fallback = await send('Page.addScriptToEvaluateOnNewDocument', {source:`{
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(...args) {
      return this.closest('[data-field]') ? null : original.apply(this, args);
    };
  }`});
  await reloadGraph();
  await send('Page.removeScriptToEvaluateOnNewDocument', {identifier:fallback.identifier});
  assert(await evaluate(`document.querySelector('[data-field] canvas').hidden &&
    document.querySelector('.is-comparing [data-compare]')?.getClientRects().length &&
    document.querySelector('[data-adjust]').hidden`),
    'Done stays available when a comparison is restored without a canvas');
  await click('[data-compare]');
  await wait('!LocalBrainNavigation.getView("sessionConstellation").comparison');
  assert(await evaluate(`!!document.querySelector('[data-open-session="2"]') && !document.querySelector('[data-focus-path]')`),
    'the text reader can leave comparison and open the original without drawing controls');
  await reloadGraph();
  assert(camera.zoom > 1 && (await graphView()).camera.zoom === camera.zoom &&
    await evaluate(`!!document.querySelector('[data-field] canvas').clientWidth`),
    'reading without a canvas preserves the previous zoom on recovery');
}

// The fixture's importer keeps Session IDs across metadata corrections.
// Vary the displayed projection on reload while keeping the native routes.
export async function checkReadingRefresh({ send, evaluate, click, assert, wait, reloadGraph }) {
  await click('.constellation-group-link');
  const corrected = await send('Page.addScriptToEvaluateOnNewDocument', {source:`{
    const request = window.fetch;
    window.fetch = async (...args) => {
      const response = await request(...args);
      if (!String(args[0]).startsWith('/api/sessions/constellation')) return response;
      const data = await response.json();
      data.sessions.find(row=>row.id===2).git_branch = 'feature/later';
      data.sessions.find(row=>row.id===5).title = '통합 테스트에서 결제 취소와 재고 복원 확인 '.repeat(24);
      return new Response(JSON.stringify(data), {headers:{'content-type':'application/json'}});
    };
  }`});
  await reloadGraph();
  await send('Page.removeScriptToEvaluateOnNewDocument', {identifier:corrected.identifier});
  assert(await evaluate(`document.querySelector('[data-inspector] h3').textContent==='main' &&
    !document.querySelector('[data-inspector] [data-session="2"]')`),
    'a branch stays on its original members when its representative moves on reimport');
  await click('.constellation-back');
  await click('[data-session="2"]');
  await click('[data-compare]');
  await send('Emulation.setDeviceMetricsOverride',{width:320,height:568,deviceScaleFactor:1,mobile:false});
  // The long title can exceed the panel height. Bring its click point into view.
  const end = '.constellation-connection:last-child .constellation-end summary';
  await evaluate(`document.querySelector('${end}').scrollIntoView({block:'center'})`);
  await click(end);
  const step = '.constellation-connection:last-child .constellation-step[data-session="5"]';
  await wait(`!!document.querySelector('${step}')`);
  const original = await evaluate(`(()=>{
    const n=document.querySelector('${step}'), panel=document.querySelector('[data-inspector]');
    n.scrollIntoView({block:'center'});
    const r=n.getBoundingClientRect(), box=panel.getBoundingClientRect();
    return {scroll:panel.scrollTop, offset:r.top-box.top, x:r.left+r.width/2, y:box.top+box.height/2};
  })()`);
  assert(original.offset < -5, 'the second shared stop starts above the phone viewport');
  for (const type of ['mousePressed','mouseReleased']) {
    await send('Input.dispatchMouseEvent',{type,x:original.x,y:original.y,button:'left',clickCount:1});
  }
  await click('.constellation-back');
  assert(await evaluate(`document.activeElement===document.querySelector('${step}') &&
    Math.abs(document.querySelector('[data-inspector]').scrollTop-${original.scroll})<=2`),
    'return preserves the visible portion of a tall shared stop');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
}
