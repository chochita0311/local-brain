import { checkSpace } from './qa-constellation-controls.mjs';
import { checkComparison, checkHeadings, checkReadingRefresh, checkTextComparison } from './qa-constellation-comparison.mjs';
import {fixture} from './native-qa-fixture.mjs';
// Verify public desktop entries against an owned synthetic backend only.
// node scripts/qa-navigation-browser.mjs [outside-repository evidence directory]
import {spawn} from 'node:child_process';
import {mkdir, mkdtemp, readFile, writeFile, rm, rename, realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const repository = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const destination = process.argv[2] ? resolve(process.argv[2]) : tmpdir();
if (destination === repository || destination.startsWith(repository + '/')) throw new Error('Evidence must stay outside the repository');
if (typeof WebSocket === 'undefined') throw new Error('Browser QA requires Node with the built-in WebSocket API (Node 22+)');
await mkdir(destination, {recursive:true});
const output = await mkdtemp(join(destination, 'localbrain-ui-state-'));
const runtime = join(output, 'runtime'), profile = join(output, 'chrome-profile');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
const checks = [], exceptions = [], failedRequests = [];
let base;
const assert = (value, name) => {if (!value) throw new Error(name); checks.push(name);};
const backend = fixture(repository, runtime, 'desktop', 'navigation');
let backendError = '';
backend.stderr.on('data', chunk => {backendError = (backendError + chunk.toString()).slice(-4000);});
backend.on('error', error => {backendError = error.message;});
let chrome, socket, send, evaluate;
const pending = new Map();
async function stop(child, signal) {
  if (!child?.pid || child.exitCode !== null || child.signalCode !== null) return;
  const ended = new Promise(resolve => child.once('exit', resolve));
  child.kill(signal); await Promise.race([ended, delay(3000)]);
  if (child.exitCode === null && child.signalCode === null) {child.kill('SIGKILL'); await ended;}
}
try {
  let port;
  for (let i=0; i<200 && !port; i++) {
    try {port = JSON.parse(await readFile(join(runtime,'port.json'),'utf8')).port;} catch {}
    if (backend.exitCode !== null || backend.signalCode !== null) throw new Error('Synthetic backend failed: ' + backendError);
    if (!port) await delay(50);
  }
  if (!port) throw new Error('Synthetic backend did not start: ' + backendError);
  base = `http://127.0.0.1:${port}`;
  let marker;
  for (let i=0; i<200 && !marker; i++) {
    try {marker = await (await fetch(base + '/api/health',{headers:{Authorization:'Bearer synthetic-qa-token'}})).json();} catch {await delay(50);}
  }
  assert(marker?.edition === 'desktop', 'owned synthetic backend');
  chrome = spawn(process.env.LOCALBRAIN_CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', [
    '--headless=new','--disable-gpu','--disable-background-networking','--disable-component-update',
    '--no-first-run','--no-default-browser-check','--remote-debugging-port=0',`--user-data-dir=${profile}`,
    '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost','about:blank',
  ], {stdio:'ignore'});
  let browserError, debugPort;
  chrome.on('error', error => {browserError = error.message;});
  for (let i=0; i<150 && !debugPort; i++) {
    if (browserError) throw new Error(browserError);
    try {debugPort = Number((await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]);} catch {await delay(50);}
  }
  if (!debugPort) throw new Error('Chrome did not start');
  const target = await (await fetch(`http://127.0.0.1:${debugPort}/json/new?about:blank`,{method:'PUT'})).json();
  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve,reject) => {socket.addEventListener('open',resolve,{once:true}); socket.addEventListener('error',reject,{once:true});});
  let sequence = 0, failSetupScript = false, failProjectPreference = false;
  let holdUsagePath = null, heldUsageRequest = null;
  let committedDocument = null;
  const visibilityWrites = [], traversalSamples = [];
  send = (method, params={}) => new Promise((resolve,reject) => {
    const id = ++sequence, timer = setTimeout(() => {pending.delete(id); reject(new Error('CDP timeout: '+method));},20000);
    pending.set(id,{resolve,reject,timer}); socket.send(JSON.stringify({id,method,params}));
  });
  socket.addEventListener('message', event => {
    const value = JSON.parse(event.data);
    if (value.id) {
      const waiter = pending.get(value.id); if (!waiter) return;
      pending.delete(value.id); clearTimeout(waiter.timer);
      value.error ? waiter.reject(new Error(JSON.stringify(value.error))) : waiter.resolve(value.result);
    } else if (value.method === 'Page.frameNavigated' && !value.params.frame.parentId) committedDocument = value.params.frame.url;
    else if (value.method === 'Runtime.consoleAPICalled' && value.params.args?.[0]?.value === '__navigation_sample__') traversalSamples.push(JSON.parse(value.params.args[1].value));
    else if (value.method === 'Network.requestWillBeSent' && value.params.request.method === 'PUT' && value.params.request.url.includes('/sessions/chart/project-visibility')) visibilityWrites.push(value.params.request.url);
    else if (value.method === 'Runtime.exceptionThrown') exceptions.push(value.params.exceptionDetails.text);
    else if(value.method==='Network.responseReceived' && value.params.response.status>=400) failedRequests.push({url:value.params.response.url,status:value.params.response.status});
    else if (value.method === 'Fetch.requestPaused') {
      const requestId = value.params.requestId;
      if (new URL(value.params.request.url).pathname === holdUsagePath) {
        heldUsageRequest = requestId;
      } else if (failProjectPreference && value.params.responseStatusCode) {
        void (async () => {
          const response = await send('Fetch.getResponseBody', {requestId});
          const graph = JSON.parse(response.base64Encoded ? Buffer.from(response.body, 'base64').toString() : response.body);
          if (!graph.preference) throw new Error('Missing synthetic project preference');
          graph.preference = {available:false,hidden_projects:null};
          const body = JSON.stringify(graph);
          const responseHeaders = value.params.responseHeaders.filter(header => !['content-length','content-encoding'].includes(header.name.toLowerCase()));
          await send('Fetch.fulfillRequest', {requestId,responseCode:200,responseHeaders,body:Buffer.from(body).toString('base64')});
        })().catch(error => exceptions.push(error.message));
      } else {
        void send(failSetupScript ? 'Fetch.failRequest' : 'Fetch.continueRequest',
          failSetupScript ? {requestId,errorReason:'Failed'} : {requestId}).catch(() => {});
      }
    }
  });
  evaluate = async expression => {
    const response = await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
    return response.result.value;
  };
  const wait = async expression => {
    for (let i=0; i<250; i++) {if (await evaluate(expression)) return; await delay(30);}
    throw new Error('State timeout: '+expression);
  };
  const navigate = async path => {
    const old = await evaluate('window.__qa?.id ?? null');
    await send('Page.navigate',{url:base+path});
    await wait(`window.__qa && __qa.id!==${JSON.stringify(old)} && document.readyState==='complete' && !!document.querySelector('.app-shell')`);
  };
  const click = async selector => {
    const point = await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw new Error('Missing control');e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};})()`);
    await send('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
    await send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
    await send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
  };
  const capture = async name => {
    const image = await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});
    await writeFile(join(output,name+'.png'),Buffer.from(image.data,'base64'));
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Network.enable');
  await send('Network.setCacheDisabled',{cacheDisabled:true});
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await send('Network.setExtraHTTPHeaders',{headers:{Authorization:'Bearer synthetic-qa-token'}});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    window.__qa={id:Math.random(),holdDocument:null,releases:[]};
    const originalFetch=fetch.bind(window);
    window.fetch=async(...args)=>{
      const destination=new URL(String(args[0]),location.href);
      if(__qa.holdDocument && destination.pathname==='/context' && destination.searchParams.get('document')===__qa.holdDocument) {
        await new Promise((resolve,reject)=>{
          __qa.releases.push(resolve);
          const signal=args[1]?.signal;
          if(signal?.aborted)reject(new DOMException('Aborted','AbortError'));
          else signal?.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true});
        });
      }
      return originalFetch(...args);
    };
  `});
  const back=async(expected)=>{
    await click('[data-app-back]');
    await wait(`location.pathname+location.search+location.hash===${JSON.stringify(expected)} && document.readyState==='complete'`);
    await delay(160);
  };
  await navigate('/sessions?source=1');
  assert(await evaluate('document.querySelector("[data-app-back]").disabled'),'first deep link has no app predecessor');
  assert(await evaluate('(()=>{const b=document.querySelector("[data-app-back]");b.focus();return document.activeElement!==b;})()'),'disabled Back is excluded from keyboard focus');
  assert(await evaluate('!document.querySelector(".page-location") && !!document.querySelector("h1")'),'toolbar replaces location label and retains body heading');
  const sessionHref=await evaluate(`Array.from(document.querySelectorAll('a[href^="/sessions/"]')).find(a=>new URL(a.href).pathname==='/sessions/1').getAttribute('href')`);
  // A list title is an in-place editor, so open the Session from its path line, which belongs to the row link.
  await click(`a[href=${JSON.stringify(sessionHref)}] ~ .session-row-content .session-subline`);
  await wait('location.pathname==="/sessions/1" && document.readyState==="complete"');
  assert(await evaluate('!document.querySelector("[data-app-back]").disabled'),'detail can go back');
  await evaluate('document.querySelector("[data-app-back]").focus()');
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:'\r'});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
  await wait('location.pathname+location.search==="/sessions?source=1" && document.readyState==="complete"');
  assert(true,'keyboard Enter activates chronological Back');
  await evaluate('history.forward()');
  await wait('location.pathname==="/sessions/1" && document.readyState==="complete"');
  await evaluate('document.fonts.ready.then(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))');

  await evaluate('window.scrollTo(0,600)'); await delay(160);
  const detailScroll=await evaluate('scrollY');
  assert(detailScroll>300,'Session fixture supports real window scroll');
  await click('.lnb a[href="/context"]'); await wait('location.pathname==="/context" && document.readyState==="complete"');
  const contextStart=await evaluate('location.pathname+location.search');
  const documentLinks=await evaluate(`Array.from(document.querySelectorAll('[data-context-document-link]')).map(a=>({href:a.getAttribute('href'),id:new URL(a.href).searchParams.get('document')}))`);
  assert(documentLinks.length>=3,'fixture has multiple documents');
  const first=documentLinks[0], second=documentLinks[1];
  await click(`[data-context-document-link][href=${JSON.stringify(first.href)}]`);
  await wait(`new URL(location.href).searchParams.get('document')===${JSON.stringify(first.id)} && document.querySelector('[data-context-preview]').getAttribute('aria-busy')==='false'`);
  await evaluate(`document.querySelector('[data-context-preview]').scrollTop=480`);await delay(160);
  const paneScroll=await evaluate(`document.querySelector('[data-context-preview]').scrollTop`);
  assert(paneScroll>200,'preview fixture supports real pane scroll');
  await click(`[data-context-document-link][href=${JSON.stringify(second.href)}]`);
  await wait(`new URL(location.href).searchParams.get('document')===${JSON.stringify(second.id)} && document.querySelector('[data-context-preview]').getAttribute('aria-busy')==='false'`);
  await back(first.href);
  assert(await evaluate(`document.querySelector('[data-context-preview]').dataset.contextDocumentId===${JSON.stringify(first.id)}`),'Back restores selected preview');
  assert(Math.abs((await evaluate(`document.querySelector('[data-context-preview]').scrollTop`))-paneScroll)<3,'Back restores preview pane scroll');
  await back(contextStart);await back(sessionHref);
  assert(Math.abs((await evaluate('scrollY'))-detailScroll)<3,'cross-screen Back restores Session scroll');
  await back('/sessions?source=1');
  assert(await evaluate('document.querySelector("[data-app-back]").disabled'),'returned first app entry disables Back');
  await send('Page.reload');await wait('document.readyState==="complete" && !!document.querySelector("[data-app-back]")');await delay(150);
  assert(await evaluate('document.querySelector("[data-app-back]").disabled'),'reload adds no history point');
  await click('.lnb a[href="/context"]');await wait('location.pathname==="/context" && document.readyState==="complete"');
  await click('.lnb a[href="/help"]');await wait('location.pathname==="/help" && document.readyState==="complete"');
  assert(await evaluate('document.querySelector(".app-docs-tools .eyebrow").textContent==="목차"'),'Docs contents label replaces brand repetition');
  await back('/context');
  await click('.lnb a[href="/sessions-dashboard"]');await wait('location.pathname==="/sessions-dashboard" && document.readyState==="complete"');
  await back('/context');
  assert(await evaluate(`!JSON.parse(sessionStorage.getItem('localbrain:navigation:1')).entries.some(e=>e.href.endsWith('/help'))`),'new visit truncates forward branch');
  await evaluate('history.forward()');await wait('location.pathname==="/sessions-dashboard" && document.readyState==="complete"');
  assert(true,'browser Forward remains usable');
  await click('.lnb a[href="/sessions"]');await wait('location.pathname==="/sessions" && document.readyState==="complete"');
  await click('[data-inventory-view="projects"]');await wait('location.pathname==="/projects"');
  assert(await evaluate('!!history.state.inventory && !!history.state.localbrainNavigation'),'partial inventory preserves feature state and marker');
  await back('/sessions');
  assert(await evaluate('document.querySelector("[data-inventory-panel=sessions]").hidden===false'),'partial inventory Back renders correct pane');
  await navigate('/help?lang=en');
  assert(await evaluate('document.querySelector(".app-docs-tools .eyebrow").textContent==="Contents"'),'English contents label');
  await navigate(first.href);
  await evaluate(`__qa.holdDocument=${JSON.stringify(second.id)}`);
  await click(`[data-context-document-link][href=${JSON.stringify(second.href)}]`);
  await wait('document.querySelector("[data-context-preview]").getAttribute("aria-busy")==="true"');
  await click('.lnb a[href="/sessions"]');await wait('location.pathname==="/sessions" && document.readyState==="complete"');
  await back(first.href);
  await wait(`document.querySelector('[data-context-preview]').dataset.contextDocumentId===${JSON.stringify(first.id)} && document.querySelector('[data-context-preview]').getAttribute('aria-busy')==='false'`);
  await evaluate('__qa.holdDocument=null;__qa.releases.splice(0).forEach(resolve=>resolve())');await delay(180);
  assert(await evaluate('location.pathname+location.search')===first.href,'abandoned preview cannot commit after cross-screen Back');
  const readerHref=await evaluate(`document.querySelector('[data-context-preview] a[href^="/documents/"]').getAttribute('href')`);
  await click(`[data-context-preview] a[href=${JSON.stringify(readerHref)}]`);
  await wait(`location.pathname==='/documents/'+${JSON.stringify(first.id)} && document.readyState==='complete'`);
  const firstReaderUrl=await evaluate('location.pathname+location.search');
  const nextReader=await evaluate(`Array.from(document.querySelectorAll('[data-document-reader-link]')).find(a=>new URL(a.href).pathname==='/documents/'+${JSON.stringify(second.id)}).getAttribute('href')`);
  await click(`[data-document-reader-link][href=${JSON.stringify(nextReader)}]`);
  await wait(`document.querySelector('[data-document-reader-content]').dataset.documentId===${JSON.stringify(second.id)} && document.querySelector('[data-document-reader-content]').getAttribute('aria-busy')==='false'`);
  await back(firstReaderUrl);
  await wait(`document.querySelector('[data-document-reader-content]').dataset.documentId===${JSON.stringify(first.id)} && document.querySelector('[data-document-reader-content]').getAttribute('aria-busy')==='false'`);
  assert(true,'full reader partial Back restores its document');
  const dashboardAuth = { Authorization:'Bearer synthetic-qa-token' };
  const warmed = await fetch(base+'/sessions-dashboard/refresh',{headers:dashboardAuth});
  assert(warmed.ok,'default dashboard summary prepared');
  await warmed.arrayBuffer();
  const changed = await fetch(base+'/sessions/1/title',{
    headers:{...dashboardAuth,Origin:base}, method:'POST', redirect:'manual',
    body:new URLSearchParams({display_title:'Synthetic summary refresh',return_to:'/sessions'}),
  });
  assert(changed.status===303,'fixture write advances the database revision');
  holdUsagePath = '/sessions-dashboard/refresh';
  await send('Fetch.enable',{patterns:[{urlPattern:'*/sessions-dashboard/refresh'}]});
  await navigate('/sessions-dashboard');
  for (let i=0;i<100&&!heldUsageRequest;i++) await delay(25);
  assert(!!heldUsageRequest,'stale default schedules a separate refresh request');
  assert(await evaluate('!!document.querySelector("[data-usage-control=metric]")'),'last summary is visible while refresh is delayed');
  const usageHeadingText = 'document.querySelector(".usage-dashboard-heading").innerText';
  const staleHeadingText = await evaluate(usageHeadingText);
  assert(staleHeadingText.includes('등록된 로컬 AI 소스') && !staleHeadingText.includes('최신 사용량 확인 중'),'dashboard keeps its description while saved usage refreshes');
  await send('Emulation.setDeviceMetricsOverride',{width:480,height:880,deviceScaleFactor:1,mobile:false});
  const chartScroll = await evaluate('(()=>{const chart=document.querySelector(".usage-history-scroll");chart.scrollLeft=120;return chart.scrollLeft;})()');
  assert(chartScroll>0,'stale history is horizontally scrollable at a narrow viewport');
  const summaryTop = 'document.querySelector(".usage-summary").getBoundingClientRect().top + scrollY';
  const staleTop = await evaluate(summaryTop);
  await evaluate('Object.assign(__qa,{usageHeading:document.querySelector(".usage-dashboard-heading"),usageSummary:document.querySelector(".usage-summary")}); true');
  const dashboardHistory = await evaluate('history.length');
  await capture('dashboard-refresh-pending');
  holdUsagePath = null;
  await send('Fetch.continueRequest',{requestId:heldUsageRequest});
  await send('Fetch.disable');
  await wait('!document.querySelector("[data-usage-refresh-status]") && !!document.querySelector("[data-usage-control=metric]")');
  assert(await evaluate(usageHeadingText)===staleHeadingText,'dashboard description stays the same after the refresh');
  const summaryShift = (await evaluate(summaryTop)) - staleTop;
  assert(Math.abs(summaryShift) <= 1,`dashboard summary stays in place through refresh (shift ${summaryShift}px)`);
  assert(await evaluate('__qa.usageHeading===document.querySelector(".usage-dashboard-heading") && __qa.usageSummary===document.querySelector(".usage-summary")'),'refresh retains heading and unchanged summary nodes');
  assert(await evaluate(`document.querySelector(".usage-history-scroll").scrollLeft===${chartScroll}`),'background refresh preserves history horizontal scroll');
  assert(await evaluate(`history.length===${dashboardHistory} && location.pathname+location.search==='/sessions-dashboard'`),'automatic refresh keeps the active route and history');
  await capture('dashboard-refresh-ready');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  const usageStart=await evaluate('location.pathname+location.search');
  const metricHref=await evaluate(`Array.from(document.querySelectorAll('[data-usage-control="metric"]')).find(a=>!a.hasAttribute('aria-current')).getAttribute('href')`);
  await click(`[data-usage-control="metric"][href=${JSON.stringify(metricHref)}]`);
  await wait(`location.pathname+location.search===${JSON.stringify(metricHref)} && document.querySelector('[data-usage-dashboard]').getAttribute('aria-busy')==='false'`);
  assert(await evaluate('history.state.usageDashboard && !!history.state.localbrainNavigation'),'usage payload survives shared marker');
  await back(usageStart);
  await wait('document.querySelector("[data-usage-dashboard]").getAttribute("aria-busy")==="false"');
  assert(true,'Dashboard filter Back settles target view');
  await navigate(metricHref);
  await send('Emulation.setDeviceMetricsOverride',{width:480,height:430,deviceScaleFactor:1,mobile:false});
  await rm(join(runtime,'cache','sessions-dashboard.json'));
  const beforeCost = await evaluate(`(()=>{
    const control=document.querySelector('[data-usage-control="metric"][data-usage-value="cost"]');
    control.focus({preventScroll:true});
    window.scrollTo(0,180);
    return window.scrollY;
  })()`);
  await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:'\r'});
  await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13});
  await wait(`document.querySelector('[data-usage-control="metric"][data-usage-value="cost"][aria-current]') && document.querySelector('[data-usage-dashboard]').getAttribute('aria-busy')==='false'`);
  await delay(140);
  assert(await evaluate('document.activeElement?.dataset.usageValue==="cost"'),'keyboard metric switch restores focus without a saved default');
  assert(beforeCost>0 && await evaluate(`Math.abs(scrollY-${beforeCost})<=2`),'keyboard metric switch restores scroll without a saved default');

  await send('Emulation.setDeviceMetricsOverride',{width:480,height:880,deviceScaleFactor:1,mobile:false});
  await navigate('/sessions');
  await rm(join(runtime,'cache','sessions-dashboard.json'));
  const usageSampler = await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    if (location.pathname === '/sessions-dashboard' && !location.search) {
      __qa.usageFrames = [];
      function sampleUsage() {
        const heading = document.querySelector('.usage-dashboard-heading');
        if (heading && getComputedStyle(heading).display === 'flex') {
          __qa.usageFrames.push({
            description: heading.innerText.includes('등록된 로컬 AI 소스'),
            values: [...document.querySelectorAll('.usage-summary strong')].map(node => node.innerText.trim()),
            chart: !!document.querySelector('.usage-history-chart')?.getClientRects().length,
            placeholder: !!document.querySelector('[data-usage-loading], [data-usage-dashboard][aria-busy="true"]'),
          });
        }
        if (__qa.usageFrames.length < 12) requestAnimationFrame(sampleUsage);
      }
      requestAnimationFrame(sampleUsage);
    }
  `});
  heldUsageRequest = null;
  holdUsagePath = '/sessions-dashboard';
  await capture('dashboard-cold-before-click');
  await send('Fetch.enable',{patterns:[{urlPattern:'*/sessions-dashboard',resourceType:'Document'}]});
  await click('.lnb-nav a[href="/sessions-dashboard"]');
  for (let i=0;i<100&&!heldUsageRequest;i++) await delay(25);
  assert(!!heldUsageRequest,'a cold dashboard click requests its document');
  await delay(220);
  assert(committedDocument===base+'/sessions','Sessions remains the committed document while the cold dashboard request is delayed');
  holdUsagePath = null;
  await send('Fetch.continueRequest',{requestId:heldUsageRequest});
  await send('Fetch.disable');
  for (let i=0;i<100&&committedDocument!==base+'/sessions-dashboard';i++) await delay(25);
  assert(committedDocument===base+'/sessions-dashboard','complete dashboard replaces the Sessions document');
  await wait('__qa.usageFrames?.length === 12');
  const frames = await evaluate('__qa.usageFrames');
  assert(frames.every(frame => frame.description && frame.values.length===4 && frame.values.every(Boolean) && frame.chart && !frame.placeholder),'cold dashboard shows the description, four values and chart together in the first 12 styled samples');
  assert(await evaluate('!document.querySelector("[data-usage-dashboard]").hasAttribute("data-usage-refresh")'),'first complete dashboard needs no second refresh');
  await capture('dashboard-cold-ready');
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:usageSampler.identifier});

  const invalidated = await fetch(base+'/sessions/1/title',{
    headers:{...dashboardAuth,Origin:base},method:'POST',redirect:'manual',
    body:new URLSearchParams({display_title:'Synthetic refresh retry',return_to:'/sessions'}),
  });
  assert(invalidated.status===303,'fixture write prepares a refresh failure');
  heldUsageRequest = null;
  holdUsagePath = '/sessions-dashboard/refresh';
  await send('Fetch.enable',{patterns:[{urlPattern:'*/sessions-dashboard/refresh'}]});
  await navigate('/sessions-dashboard');
  for (let i=0;i<100&&!heldUsageRequest;i++) await delay(25);
  assert(!!heldUsageRequest,'saved dashboard starts a refresh before the injected failure');
  holdUsagePath = null;
  await send('Fetch.failRequest',{requestId:heldUsageRequest,errorReason:'Failed'});
  await send('Fetch.disable');
  await wait('!!document.querySelector("[data-usage-refresh-caption]:not([hidden]) a")?.getClientRects().length');
  assert(await evaluate(usageHeadingText)===staleHeadingText && await evaluate('!!document.querySelector(".usage-history-chart")'),'failed background refresh leaves heading and saved results readable');
  await click('[data-usage-refresh-retry]');
  await wait('location.search==="?refresh=1" && !!document.querySelector(".usage-history-chart") && !document.querySelector("[data-usage-refresh-caption]")');
  assert(true,'retry opens a complete dashboard and clears the notice');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  const graphReady = () => wait('!!document.querySelector("#session-constellation[open]:not(.is-loading) [data-inspector] button")');
  const graphView = () => evaluate('LocalBrainNavigation.getView("sessionConstellation")');
  await navigate('/sessions?page=3&source=1');
  const listDocument = await evaluate('__qa.id');
  const listLength = await evaluate('history.length');
  assert(await evaluate('!!document.querySelector("[data-session-row]") && !document.querySelector(".session-display-menu") && !document.querySelector("#session-constellation").open'), 'list remains the default');
  await click('[data-constellation-open]'); await graphReady();
  await checkHeadings({ send, evaluate, click, assert, wait, delay, graphView, visibilityWrites });
  await click('[data-tab="sessions"]');
  await click('[data-inspector] .constellation-more');
  const deepRow = await evaluate('document.querySelectorAll("[data-inspector] [data-session]")[55].dataset.session');
  await click(`[data-inspector] [data-session="${deepRow}"]`);
  await click('.constellation-back');
  assert(await evaluate(`document.activeElement.dataset.session==="${deepRow}" && document.querySelector("[data-inspector]").scrollTop>0`),'return to a session beyond the first page retains the result and focus');
  for (const type of ['keyDown','keyUp']) await send('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await wait('!document.querySelector("#session-constellation").open && document.activeElement.matches("[data-constellation-open]")');
  await click('[data-constellation-open]'); await graphReady();
  assert(await evaluate(`(()=>{
    const panel=document.querySelector('[data-inspector]');
    const box=panel.getBoundingClientRect();
    const row=panel.querySelector('[data-session="${deepRow}"]')?.getBoundingClientRect();
    return row && row.top>=box.top && row.bottom<=box.bottom && panel.scrollTop>0;
  })()`),'reopening preserves the visible result in a later batch');
  await click('[data-search]'); await send('Input.insertText', {text:'inventory'});
  await click('[data-session="2"]');
  await wait(`!!document.querySelector('[data-open-session="2"]')`);
  assert(await evaluate(`document.querySelector('[data-history-toggle]').getAttribute('aria-expanded')==='false'
    && document.querySelector('[data-inspector]').innerText.includes('Possible next · 2')
    && document.querySelectorAll('.constellation-end').length===2
    && [...document.querySelectorAll('.constellation-end')].every(end=>end.innerText.includes('integration'))
    && document.querySelectorAll('.constellation-evidence').length===2`),'both immediate continuations show their endings before opening dates');
  await click('.constellation-evidence summary');
  assert(await evaluate(`document.querySelector('.constellation-evidence').innerText.includes('Shared title terms')`),'direct edge has inspectable evidence');
  await click('.constellation-end summary');
  await wait(`!!document.querySelector('.constellation-step[data-session="5"]')`);
  await click('.constellation-end:not([open]) summary');
  await wait(`document.querySelectorAll('.constellation-step[data-session="5"]').length===2`);
  await click('.constellation-record summary');
  await click('.constellation-activity summary');
  await wait(`document.querySelector('.constellation-activity').innerText.includes('event')`);
  await click('.constellation-record summary');
  await checkSpace({ send, evaluate, click, capture, assert, delay, wait, graphView });
  await click('[data-focus-path]'); await delay(180);
  assert((await graphView()).camera.zoom>1, 'focus enlarges the selected path');
  await click('[data-fit]');
  await click('[data-zoom="1"]'); await delay(180);
  const selected = await graphView();
  assert(selected?.selected===2 && selected.camera.zoom>1 && selected.query==='inventory', 'selection, search and zoom saved');
  assert(await evaluate('history.length')===listLength && await evaluate('__qa.id')===listDocument,'opening and inspecting keep the current list entry');
  await capture('constellation-path');
  const beforeDates = await evaluate(`document.querySelector('[data-field] canvas').toDataURL()`);
  await click('[data-history-toggle]');
  await delay(150);
  assert(await evaluate(`document.querySelectorAll('[data-stop]').length===4 && document.querySelector('[data-stop="2"]').hasAttribute('aria-current')`)
    && beforeDates===await evaluate(`document.querySelector('[data-field] canvas').toDataURL()`),'dates include the selected and joined stops without rearranging the stars');
  await click('[data-open-session]');
  await wait('location.pathname==="/sessions/2" && document.readyState==="complete"');
  assert(await evaluate(`document.querySelector('.detail-backlinks .back-link').getAttribute('href')==='/sessions?display=constellation&source=1&page=3'`),'detail keeps scope and list page');
  await back('/sessions?page=3&source=1&display=constellation'); await graphReady();
  assert(await evaluate(`!!document.querySelector('[data-open-session="2"]') && document.querySelector('[data-zoom-level]').textContent==='125%' && document.querySelector('[data-search]').value==='inventory'`),'Back restores visible selection, search and camera');
  assert(await evaluate(`document.querySelector('[data-history-toggle]').getAttribute('aria-expanded')==='true'`),'detail return retains the expanded activity strip');
  assert(await evaluate(`document.querySelectorAll('.constellation-end[open] .constellation-step[data-session="5"]').length===2 &&
    !!document.querySelector('.constellation-evidence[open]')`),'detail return restores both paths and expanded evidence');
  await click('[data-stop="5"]');
  assert(await evaluate(`document.querySelector('[data-inspector]').innerText.includes('Previous · 2')`),'join exposes both incoming sessions');
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:false});
  await click('.constellation-back');
  assert(await evaluate(`(()=>{
    const stop=document.activeElement, r=stop.getBoundingClientRect(), track=stop.parentElement.getBoundingClientRect();
    return stop.dataset.stop==='5' && r.left>=track.left-1 && r.right<=track.right+1 &&
      stop.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)) &&
      !!document.querySelector('[data-open-session="2"]') && document.querySelectorAll('.constellation-end[open]').length===2 &&
      !!document.querySelector('.constellation-evidence[open]');
  })()`),'a date stop returns to the ordinary split with routes and a visible focused date after narrowing');
  await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
  await click('[data-close]');
  await wait('location.search==="?page=3&source=1" && document.activeElement.matches("[data-constellation-open]")');
  await click('[data-inventory-view="projects"]'); await wait('location.pathname==="/projects"');
  await back('/sessions?page=3&source=1');
  assert(await evaluate('!document.querySelector("#session-constellation").open'), 'closed modal stays closed across inventory traversal');
  await click('[data-inventory-view="projects"]'); await wait('location.pathname==="/projects"');
  await click('[data-inventory-view="sessions"]'); await wait('location.pathname==="/sessions"');
  assert(await evaluate('location.search==="?page=3&source=1"'),'inventory tabs keep the scope of the visible list');
  await navigate('/sessions?display=chart'); await graphReady();
  assert(await evaluate('!!document.querySelector("[data-inventory-switch]")'), 'legacy Chart link opens over the list');
  await checkComparison({ send, evaluate, click, capture, assert, delay, wait, back, graphReady });
  await click('[data-projects] summary');
  await wait('document.activeElement.matches("[data-project-search]")');
  for (const type of ['keyDown','keyUp']) await send('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
  await delay(120);
  assert(await evaluate('document.querySelector("#session-constellation").open && !document.querySelector("[data-projects]").open && document.activeElement.matches("[data-projects] summary")'),'Escape dismisses Projects before the dialog');

  // Press the label text with the mouse. Clicking the input directly skips
  // the intermediate focus change that used to crash the Chrome tab.
  await click('[data-projects] summary');
  await wait('document.activeElement.matches("[data-project-search]")');
  const projectPath = '[data-project-options] label span';
  await click(projectPath);
  assert(await evaluate(`document.querySelector('[data-projects]').open &&
    !document.querySelector('[data-project-options] input').checked && document.querySelector('[data-project-all]').indeterminate`),
    'pressing a project path from search hides the project and keeps the menu open');
  await click(projectPath);
  assert(await evaluate(`document.querySelector('[data-projects]').open &&
    document.querySelector('[data-project-options] input').checked && document.querySelector('[data-project-all]').checked`),
    'pressing the same path again restores the project without dismissing the menu');
  await evaluate("document.querySelector('[data-project-options] > :last-child button').focus()");
  for (const type of ['keyDown','keyUp']) await send('Input.dispatchKeyEvent',{type,key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  assert(await evaluate(`!document.querySelector('[data-projects]').open &&
    document.activeElement.matches('#session-constellation[open] [data-zoom]')`),
    'tabbing from the last project to the zoom controls dismisses only the menu');

  await click('[data-projects] summary');
  const hiddenProject = await evaluate("document.querySelector('[data-project-options] input').dataset.projectKey");
  await click('[data-project-options] input'); await delay(300);
  const visibilityKey = 'localbrain:session-chart:4:all:';
  assert(await evaluate(`JSON.parse(sessionStorage.getItem(${JSON.stringify(visibilityKey)})).hiddenProjects.includes(${JSON.stringify(hiddenProject)}) && !!LocalBrainNavigation.getView('sessionConstellation')`),'saved visibility and entry camera are separate');
  const writesBeforeFailure = visibilityWrites.length;
  const reloadGraph = async () => {
    const id = await evaluate('__qa.id'); await send('Page.reload');
    await wait(`window.__qa && __qa.id!==${JSON.stringify(id)} && document.readyState==='complete' && document.querySelectorAll('[data-project-options] input').length===2`);
    await graphReady(); await delay(180);
  };
  failProjectPreference = true;
  await send('Fetch.enable',{patterns:[{urlPattern:'*/api/sessions/constellation*',requestStage:'Response'}]});
  await reloadGraph();
  assert(await evaluate(`!document.querySelector('[data-preference-error]').hidden && [...document.querySelectorAll('[data-project-options] input')].filter(i=>!i.checked).map(i=>i.dataset.projectKey).includes(${JSON.stringify(hiddenProject)}) && JSON.parse(sessionStorage.getItem(${JSON.stringify(visibilityKey)})).hiddenProjects.includes(${JSON.stringify(hiddenProject)})`),'unavailable preference preserves scoped visibility beside entry camera');
  assert(visibilityWrites.length===writesBeforeFailure,'failed preference read never automatically writes visibility');
  failProjectPreference = false; await send('Fetch.disable'); await reloadGraph();
  await click('[data-projects] summary'); await click('[data-project-all]'); await delay(300);
  const staleVisibility = await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    const key=${JSON.stringify(visibilityKey)},value=JSON.parse(sessionStorage.getItem(key));
    value.hiddenProjects=[${JSON.stringify(hiddenProject)}];sessionStorage.setItem(key,JSON.stringify(value));
    __qa.incomingHiddenProjects=JSON.parse(sessionStorage.getItem(key)).hiddenProjects;
  `});
  await reloadGraph(); await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:staleVisibility.identifier});
  assert(await evaluate(`__qa.incomingHiddenProjects.includes(${JSON.stringify(hiddenProject)})`),'incoming graph sees a nonempty stale fallback');
  assert(await evaluate(`(async()=>{const data=await (await fetch('/api/sessions/constellation')).json();return data.preference.hidden_projects.length===0 && [...document.querySelectorAll('[data-project-options] input')].every(i=>i.checked);})()`),'authoritative empty DB visibility overrides stale fallback');

  await checkTextComparison({ send, evaluate, click, assert, wait, reloadGraph, graphView });
  await checkReadingRefresh({ send, evaluate, click, assert, wait, reloadGraph });
  const longPathUrl = '/sessions?display=constellation&workspace=1';
  await navigate(longPathUrl); await graphReady();
  await click('[data-search]'); await send('Input.insertText',{text:'relay1'});
  await click('[data-inspector] [data-session="6"]');
  assert(await evaluate(`document.querySelectorAll('.constellation-end').length===3`),'a long stem lists three reachable ends first');
  await click('.constellation-connection > .constellation-more');
  await click('.constellation-end:last-of-type summary');
  await wait(`document.querySelectorAll('.constellation-step').length===50`);
  await click('.constellation-end .constellation-more');
  await click('[data-history-toggle]');
  await click('.constellation-track button:last-child');
  const longPathState = () => evaluate(`(async()=>{
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const ends = document.querySelectorAll('.constellation-end');
    return {
      end:ends[3]?.open, steps:document.querySelectorAll('.constellation-step').length,
      first:document.querySelector('[data-stop]')?.dataset.stop,
      left:document.querySelector('.constellation-track')?.scrollLeft,
      top:document.querySelector('[data-inspector]').scrollTop,
    };
  })()`);
  await evaluate(`document.querySelector('.constellation-track').scrollLeft=250;
    document.querySelector('[data-inspector]').scrollTop=1e6;`);
  const readPosition = await longPathState();
  assert(readPosition.end && readPosition.steps>50 && Number(readPosition.first)>40 &&
    readPosition.left>0 && readPosition.top>0,'fourth ending, later stops and second date page are reachable');
  for (const via of ['back', 'breadcrumb']) {
    // Keep the scroll offset intact while activating the selected Session.
    await evaluate(`document.querySelector('[data-open-session]').click()`);
    await wait(`location.pathname==='/sessions/6' && !!document.querySelector('.detail-backlinks .back-link')`);
    if (via==='back') await back(longPathUrl);
    else await click('.detail-backlinks .back-link');
    await graphReady();
    const returned = await longPathState();
    assert(JSON.stringify(returned)===JSON.stringify(readPosition),
      'deep route and both scroll positions survive detail '+via+' '+JSON.stringify({readPosition,returned}));
  }

  // Hold a real response, not the debugger: outgoing-page timers must remain observable.
  const delayedEntry='/help?navigation_delay=1';
  await navigate(delayedEntry);await click('.lnb a[href="/sessions"]');
  await wait("location.pathname==='/sessions' && document.readyState==='complete'");
  await writeFile(join(runtime,'hold-navigation'),'owned synthetic delay');
  await evaluate(`(()=>{
    __qa.traversalCalls=0;const back=history.back.bind(history);history.back=()=>{__qa.traversalCalls++;return back();};
    setTimeout(()=>document.querySelector('[data-inventory-view=projects]').click(),300);
    setTimeout(()=>{const back=document.querySelector('[data-app-back]'),forward=document.querySelector('[data-app-forward]');const sample={url:location.pathname+location.search,backDisabled:back.disabled,forwardDisabled:forward.disabled};back.click();sample.calls=__qa.traversalCalls;console.log('__navigation_sample__',JSON.stringify(sample));},1300);
  })()`);
  await click('[data-app-back]');await delay(2200);await rm(join(runtime,'hold-navigation'),{force:true});
  await wait(`location.pathname+location.search===${JSON.stringify(delayedEntry)} && document.readyState==='complete'`);
  assert(traversalSamples.length===1&&traversalSamples[0].url==='/projects'&&traversalSamples[0].backDisabled&&traversalSamples[0].forwardDisabled&&traversalSamples[0].calls===1,'slow traversal stays locked across partial updates and cannot cross its retained boundary');
  await click('[data-app-forward]');await wait("location.pathname==='/sessions'&&document.readyState==='complete'");
  await writeFile(join(runtime,'hold-navigation'),'owned synthetic delay');
  await click('[data-app-back]');await delay(120);await send('Page.stopLoading');await rm(join(runtime,'hold-navigation'),{force:true});await delay(150);
  if(await evaluate('!!window.navigation'))assert(await evaluate("!document.querySelector('[data-app-back]').disabled"),'host cancellation releases only the current traversal');
  await click('.lnb a[href="/context"]');await wait("location.pathname==='/context'&&document.readyState==='complete'");
  assert(await evaluate("!document.querySelector('[data-app-back]').disabled"),'ordinary navigation remains a cancellation recovery path');
  await navigate('/natural-search?mode=keyword&q=navigation');
  const searchUrl=await evaluate('location.pathname+location.search');
  const searchResult=await evaluate(`Array.from(document.querySelectorAll('.search-result h2 a')).find(a=>new URL(a.href).pathname.startsWith('/sessions/'))?.getAttribute('href')`);
  assert(!!searchResult,'keyword query has a real Session result');
  await click(`.search-result h2 a[href=${JSON.stringify(searchResult)}]`);
  await wait('location.pathname.startsWith("/sessions/") && document.readyState==="complete"');
  await back(searchUrl);
  assert(await evaluate('document.querySelector("#global-query").value')==='navigation','Back preserves global search query');
  await navigate('/help?lang=en');
  for(let i=0;i<55;i++) {
    const topic=i%2?'search':'settings';
    await click('.app-docs-topic[href="/help/'+topic+'?lang=en"]');
    await wait(`location.pathname==='/help/${topic}' && document.readyState==='complete' && document.querySelector('#guide-title').textContent===${JSON.stringify(topic==='settings'?'Settings':'Search')}`);
  }
  const capped=await evaluate(`JSON.parse(sessionStorage.getItem('localbrain:navigation:1'))`);
  assert(capped.entries.length===50&&capped.cursor===49,'latest50 points bound includes current');
  const beforeReload=await evaluate('history.state.localbrainNavigation.id');
  await send('Page.reload');await wait('document.readyState==="complete" && !!window.LocalBrainNavigation');await delay(150);
  assert(await evaluate('history.state.localbrainNavigation.id')===beforeReload,'reload preserves entry identity');
  for(let i=0;i<49;i++) {
    const target=new URL(capped.entries[48-i].href);
    await back(target.pathname+target.search+target.hash);
  }
  assert(await evaluate('document.querySelector("[data-app-back]").disabled'),'oldest retained point disables Back at49 steps');
  const deniedScript=await send('Page.addScriptToEvaluateOnNewDocument',{source:`
    const get=Storage.prototype.getItem,set=Storage.prototype.setItem;
    Storage.prototype.getItem=function(key){if(key==='localbrain:navigation:1')throw new DOMException('Synthetic storage denial','SecurityError');return get.call(this,key)};
    Storage.prototype.setItem=function(key,value){if(key==='localbrain:navigation:1')throw new DOMException('Synthetic storage denial','SecurityError');return set.call(this,key,value)};
  `});
  await navigate('/sessions');
  await click('[data-inventory-view="projects"]');await wait('location.pathname==="/projects"');
  assert(await evaluate('document.querySelector("[data-inventory-panel=projects]").hidden===false'),'storage denial preserves partial navigation');
  await send('Page.removeScriptToEvaluateOnNewDocument',{identifier:deniedScript.identifier});
  await send('Fetch.enable',{patterns:[{urlPattern:'*/static/navigation.js*'}]});failSetupScript=true;
  await navigate('/sessions');await click('[data-inventory-view="projects"]');await wait('location.pathname==="/projects"');
  assert(await evaluate('!window.LocalBrainNavigation && document.querySelector("[data-inventory-panel=projects]").hidden===false'),'controller failure preserves legacy History fallback');
  failSetupScript=false;await send('Fetch.disable');
  const setupOwnsScreen = 'document.body.hasAttribute("data-onboarding") && !document.querySelector("#session-constellation").open && !performance.getEntriesByType("resource").some(r=>r.name.includes("/api/sessions/constellation"))';
  await navigate('/sessions?setup=1&display=chart');
  await wait('document.querySelector("#settings-dialog").open');
  assert(await evaluate(setupOwnsScreen), 'legacy graph link respects onboarding');
  await send('Fetch.enable',{patterns:[{urlPattern:'*/static/settings.js*'}]});failSetupScript=true;
  await navigate('/sessions?setup=1&display=constellation');
  assert(await evaluate(setupOwnsScreen+' && !!document.querySelector("[data-settings-startup] a")'), 'graph stays closed over setup recovery');
  failSetupScript=false;await send('Fetch.disable');
  for(const width of [1440,920,700,320]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:false});
    await navigate('/sessions');
    assert(await evaluate('document.documentElement.scrollWidth===document.documentElement.clientWidth'),'contained toolbar '+width);
    assert(await evaluate(`(()=>{const b=document.querySelector('[data-app-back]').getBoundingClientRect(),s=document.querySelector('#global-query').getBoundingClientRect();return b.width>0&&s.width>0&&b.right<=s.left;})()`),'Back and search remain separate/reachable '+width);
    await capture('navigation-'+width);
  }
  assert(exceptions.length===0,'no runtime exception');assert(failedRequests.length===0,'no unexpected request failure');
  await writeFile(join(output,'result.json'),JSON.stringify({result:'PASS',checks,exceptions,failedRequests},null,2));
  console.log(JSON.stringify({result:'PASS',checks:checks.length,evidence:output}));
} catch(error) {
  await writeFile(join(output,'failure.json'),JSON.stringify({error:error.message,checks,exceptions,failedRequests},null,2));throw error;
} finally {
  socket?.close();for(const waiter of pending.values())clearTimeout(waiter.timer);
  await stop(chrome,'SIGTERM');await stop(backend,'SIGINT');
  await rm(profile,{recursive:true,force:true});await rm(runtime,{recursive:true,force:true});
  if(!process.argv[2])await rm(output,{recursive:true,force:true});
}
