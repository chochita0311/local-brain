'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {shellStatus} = require('../crates/runtime/engine/status.cjs');

test('a quiet live shell and ordinary output do not establish command state', () => {
  const status = shellStatus();
  assert.deepEqual(status.activity, {state: 'unknown', exitCode: null, completion: 0});
  for (const message of ['done', '', 'D;0', 'D', 'D;-1', 'D;256', 'D;0;extra', 'A;command=text']) status.accept(message);
  assert.deepEqual(status.activity, {state: 'unknown', exitCode: null, completion: 0});
});

test('reported execution and completion survive the following prompt without double counting', () => {
  const status = shellStatus();
  status.accept('A'); status.accept('B');
  assert.equal(status.activity.state, 'prompt');
  status.accept('C');
  assert.equal(status.activity.state, 'running');
  status.accept('D;7'); status.accept('D;0');
  assert.deepEqual(status.activity, {state: 'finished', exitCode: 7, completion: 1});
  status.accept('A'); status.accept('B');
  assert.deepEqual(status.activity, {state: 'prompt', exitCode: 7, completion: 1});
  status.accept('C'); status.accept('D;0');
  assert.deepEqual(status.activity, {state: 'finished', exitCode: 0, completion: 2});
});

test('aborted command line is not completion and omitted exit result stays unknown', () => {
  const status = shellStatus();
  status.accept('A'); status.accept('B'); status.accept('D;0');
  assert.deepEqual(status.activity, {state: 'prompt', exitCode: null, completion: 0});
  status.accept('C'); status.accept('D');
  assert.deepEqual(status.activity, {state: 'finished', exitCode: null, completion: 1});
  status.accept('C'); assert.equal(status.accept('D;999'), false);
  assert.equal(status.activity.state, 'running');
});

test('shell descriptions preserve missing signals, process exit and unseen versus seen completion', async () => {
  const {terminalStatus} = await import('../apps/web/static/terminal-state.js');
  const live = {state: 'running', activity: {state: 'unknown', completion: 0, exitCode: null}};
  assert.equal(terminalStatus(live).key, 'unknown');
  assert.equal(terminalStatus(live).icon, 'circle');
  assert.match(terminalStatus(live).label, /미확인/);
  const reported = {...live, activity: {state: 'prompt', completion: 2, exitCode: 0}};
  assert.equal(terminalStatus(reported, 1).key, 'done');
  assert.equal(terminalStatus(reported, 2).key, 'idle');
  assert.equal(terminalStatus(reported, 2).icon, 'circle');
  assert.equal(terminalStatus({...reported, activity: {...reported.activity, state: 'running'}}, 1).key, 'working');
  assert.equal(terminalStatus({...reported, state: 'exited', exitCode: 0}, 1).key, 'exited');
  assert.equal(terminalStatus({...reported, error: 'termination unconfirmed'}, 1).key, 'error');
  const missingResult = {...reported, activity: {...reported.activity, exitCode: null}};
  assert.equal(terminalStatus(missingResult, 1).label.includes('미확인'), true);
  assert.equal(terminalStatus(missingResult, 1).icon, 'circle');
  assert.equal(terminalStatus({...missingResult, activity:{...missingResult.activity,state:'finished'}}, 2).icon, 'circle');
});

test('program title frames stay independent of shell running and do not consume ordinary title text', async () => {
  const {programTitle, terminalStatus} = await import('../apps/web/static/terminal-state.js');
  const running = {state:'running',activity:{state:'running',completion:0}};
  const frames = ['⠋ Synthetic Agent', '⠙ Synthetic Agent', 'Synthetic Agent'];
  assert.deepEqual(frames.map(name=>programTitle(name)), [
    {indicator:'⠋',title:'Synthetic Agent'}, {indicator:'⠙',title:'Synthetic Agent'}, {indicator:'',title:'Synthetic Agent'}
  ]);
  for (const name of frames) assert.equal(terminalStatus({...running,name}).key, 'working');
  for (const name of ['ordinary title','title ⠋ in text','⠋joined title','']) assert.deepEqual(programTitle(name), {indicator:'',title:name});
});

test('unselected marks require reported prompt/running and aggregate mixed panes without inventing idle', async () => {
  const {terminalIndicator} = await import('../apps/web/static/terminal-state.js');
  const term = activity => ({state:'running',activity:{state:activity}});
  const unknown=term('unknown'), prompt=term('prompt'), running=term('running');
  assert.equal(terminalIndicator([unknown]).icon, null);
  assert.equal(terminalIndicator([prompt]).icon, 'view_ring');
  assert.equal(terminalIndicator([running]).icon, 'view_dot');
  assert.equal(terminalIndicator([prompt,prompt]).icon, 'view_ring');
  assert.equal(terminalIndicator([prompt,unknown]).icon, null);
  assert.equal(terminalIndicator([unknown,running,prompt]).icon, 'view_dot');
  assert.equal(terminalIndicator([{...running,state:'exited'},prompt]).icon, null);
  assert.equal(terminalIndicator([term('finished')]).icon, null);
  assert.equal(terminalIndicator([]).icon, null);
});

test('selection/hidden marks take precedence while program title activity remains independent', async () => {
  const {terminalIndicator,programTitle} = await import('../apps/web/static/terminal-state.js');
  for (const state of ['unknown','prompt','running','finished']) {
    const terms=[{state:'running',name:'⠋ Agent',activity:{state}}];
    assert.equal(terminalIndicator(terms,{current:true}).icon, 'check');
    assert.equal(terminalIndicator(terms,{hidden:true,current:true}).icon, 'view_diamond');
    assert.equal(programTitle(terms[0].name).indicator, '⠋');
  }
});

test('confirmed shell cleanup retires every exit code, preserving genuine faults', async () => {
  const {cleanShellExit} = await import('../apps/web/static/terminal-state.js');
  const exited = {state:'exited',exitCode:0};
  for (const exitCode of [0,7,null]) assert.equal(cleanShellExit({...exited,exitCode}), true);
  for (const change of [{state:'running'}, {closing:true}, {error:'unknown child'}, {inputError:'partial input'}]) {
    assert.equal(cleanShellExit({...exited,...change}), false);
  }
});

test('view order survives new/removed tabs without changing manager arrays', async () => {
  const {orderedTabs} = await import('../apps/web/static/terminal-state.js');
  const tabs = [{id:'a'},{id:'b'},{id:'new'}];
  assert.deepEqual(orderedTabs(tabs,['gone','b','a']).map(tab=>tab.id), ['b','a','new']);
  assert.deepEqual(tabs.map(tab=>tab.id), ['a','b','new']);
});

test('workspace membership keeps empty groups and different-root hidden tabs in view order', async () => {
  const {workspaceGroups} = await import('../apps/web/static/terminal-state.js');
  const tabs = [{id:'a', cwd:'/demo/a', terminals:['one']}, {id:'b', cwd:'/demo/a', hidden:true, terminals:['two']}, {id:'c', cwd:'/demo/b', terminals:['three']}];
  const workspaces = {items:[{id:'mixed', name:'Mixed', cwd:'', tabs:['c','a','b']}, {id:'empty', name:'Later', cwd:'/demo/a', tabs:[]}]};
  const groups = workspaceGroups(workspaces, tabs);
  assert.deepEqual(groups.map(group => [group.id, group.tabs.map(tab => tab.id)]), [['mixed',['a','b','c']],['empty',[]]]);
  assert.equal(groups[0].cwd, '');
});

test('a delayed list response cannot regress newer stream status within one generation', async () => {
  const {latestTerminal} = await import('../apps/web/static/terminal-state.js');
  const stream = {id:'one',seq:12,activity:{state:'running',completion:2}};
  const stale = {id:'one',seq:11,activity:{state:'prompt',completion:2}};
  assert.equal(latestTerminal(stream,stale), stream);
  const exit = {id:'one',seq:13,state:'exited'};
  assert.equal(latestTerminal(stream,exit), exit);
  assert.equal(latestTerminal(undefined,stale), stale);
});

test('OSC 7501 root reports become program state; queries answer with the fixed support reply', () => {
  const {programStatus, PROGRAM_QUERY_REPLY} = require('../crates/runtime/engine/status.cjs');
  const program = programStatus();
  assert.equal(program.report(), null);
  assert.equal(program.accept('?'), 'query');
  assert.equal(program.accept(' ? '), 'query');
  assert.equal(PROGRAM_QUERY_REPLY, '\x1b]7501;?:states=idle,working,done,blocked,error:kinds=permission,question,auth\x1b\\');
  assert.equal(program.accept('state=working:app=make:msg=QnVpbGRpbmcgZG9jcw=='), true);
  const working = program.report();
  assert.deepEqual({...working, change: 0}, {state: 'working', kind: null, app: 'make', change: 0, ended: false});
  assert.equal(program.accept('state=blocked:kind=question:app=make:msg=T3ZlcndyaXRlIGNvbmZpZy50b21sPw=='), true);
  assert.equal(program.report().kind, 'question');
  assert.ok(program.report().change > working.change);
  // Repeating the same state, kind and app with a new message is not a new change.
  const blocked = program.report().change;
  assert.equal(program.accept('state=blocked:kind=question:app=make:msg=QWdhaW4'), false);
  assert.equal(program.report().change, blocked);
  assert.equal(program.accept(' state = done : app = make '), true);
  assert.deepEqual([program.report().state, program.report().kind], ['done', null]);
  // Each report replaces the record completely.
  assert.equal(program.accept('state=idle'), true);
  assert.equal(program.report().app, null);
  assert.equal(program.accept('state=clear'), true);
  assert.equal(program.report(), null);
});

test('OSC 7501 malformed pairs are skipped while invalid limits, text, ids and states discard the report', () => {
  const {programStatus} = require('../crates/runtime/engine/status.cjs');
  const program = programStatus();
  assert.equal(program.accept('State=done:junk:state=working:app=bad app:kind=question:msg=@@@@'), true);
  assert.deepEqual([program.report().state, program.report().kind], ['working', null]);
  const before = program.report();
  const ignored = [
    'state=Working', 'state=thinking', 'app=make', '',
    'state=done:msg=QQ.,', 'state=done:msg=AAAAA', 'state=done:msg=Cg', 'state=done:msg=wIA',
    'state=done:title=' + 'A'.repeat(260), 'state=done:msg=' + Buffer.alloc(2049, 65).toString('base64'),
    'state=done:app=' + 'a'.repeat(33), 'state=done:abcdefghijklmnopq=1',
    'state=done:id=a//b', 'state=done:id=' + 'a/'.repeat(8) + 'a', 'state=done:id=' + 'a'.repeat(33),
    'state=done:msg=' + 'A'.repeat(4088),
    // The body cap applies on its own: an unknown key keeps every field within its limit.
    'state=done:note=' + 'A'.repeat(4087 - 15),
  ];
  for (const data of ignored) assert.equal(program.accept(data), false, data.slice(0, 40));
  assert.deepEqual(program.report(), before);
  // A body of exactly 4087 bytes is still a report.
  const edge = programStatus();
  assert.equal(edge.accept('state=done:note=' + 'A'.repeat(4087 - 16)), true);
  assert.equal(edge.report().state, 'done');
  // Invalid app and kind values are absent, not errors; kind belongs to blocked only.
  assert.equal(program.accept('state=blocked:kind=snack:app=a,b'), true);
  assert.deepEqual([program.report().kind, program.report().app], [null, null]);
  assert.equal(program.accept('state=done:kind=permission:app=claude-code'), true);
  assert.deepEqual([program.report().kind, program.report().app], [null, 'claude-code']);
  // Unpadded base64 is accepted; an empty message is text too.
  assert.equal(program.accept('state=working:msg=QnVpbGRpbmc:title='), true);
});

test('OSC 7501 child records are validated but never replace or clear the root', () => {
  const {programStatus} = require('../crates/runtime/engine/status.cjs');
  const program = programStatus();
  program.accept('state=working:app=deploy');
  const root = program.report();
  for (const data of ['state=blocked:id=region/us', 'state=clear:id=region', 'state=error:id=build.test-1']) {
    assert.equal(program.accept(data), false);
  }
  assert.deepEqual(program.report(), root);
});

test('a new prompt or shell exit ends live program states but keeps unseen results as ended', () => {
  const {programStatus} = require('../crates/runtime/engine/status.cjs');
  for (const state of ['working', 'blocked', 'idle']) {
    const program = programStatus();
    program.accept('state=' + state);
    assert.equal(program.ended(), true);
    assert.equal(program.report(), null);
    assert.equal(program.ended(), false);
  }
  for (const state of ['done', 'error']) {
    const program = programStatus();
    program.accept('state=' + state + ':app=agent');
    const change = program.report().change;
    assert.equal(program.ended(), true);
    assert.deepEqual([program.report().state, program.report().ended, program.report().change], [state, true, change]);
    assert.equal(program.ended(), false);
    // The same program reporting again in the foreground is no longer ended.
    assert.equal(program.accept('state=' + state + ':app=agent'), true);
    assert.equal(program.report().ended, false);
    assert.equal(program.reset(), true);
    assert.equal(program.report(), null);
    assert.equal(program.reset(), false);
  }
});

test('agent state follows the report, rests after a seen result and leaves once that program ended', async () => {
  const {agentState} = await import('../apps/web/static/terminal-state.js');
  const term = (program, extra = {}) => ({state: 'running', program, ...extra});
  assert.equal(agentState(term(null)), null);
  assert.equal(agentState({state: 'running'}), null);
  assert.equal(agentState(term({state: 'working', app: 'claude-code', change: 3})).key, 'working');
  assert.equal(agentState(term({state: 'working', app: 'claude-code', change: 3})).app, 'claude-code');
  const blocked = agentState(term({state: 'blocked', kind: 'permission', change: 4}));
  assert.deepEqual([blocked.key, blocked.icon, blocked.label], ['blocked', 'question_mark', '에이전트 응답 대기 · 허락 필요']);
  assert.equal(agentState(term({state: 'blocked', kind: null, change: 4})).label, '에이전트 응답 대기');
  for (const state of ['done', 'error']) {
    const live = {state, change: 7, ended: false};
    assert.equal(agentState(term(live), 6).key, state);
    assert.equal(agentState(term(live), 7).key, 'idle');
    assert.equal(agentState(term({...live, ended: true}), 6).key, state);
    assert.equal(agentState(term({...live, ended: true}), 7), null);
  }
  for (const extra of [{state: 'exited'}, {error: 'termination unconfirmed'}, {inputError: 'partial'}, {closing: true}]) {
    assert.equal(agentState(term({state: 'working', change: 1}, extra)), null);
  }
  assert.equal(agentState(term({state: 'thinking', change: 1})), null);
});

test('agents keep grouped order by default and priority order puts waiting work first', async () => {
  const {agentState, agentRows} = await import('../apps/web/static/terminal-state.js');
  const row = (id, state, change) => ({id, agent: agentState({state: 'running', program: {state, change}})});
  const grouped = [row('a', 'idle', 1), row('b', 'working', 5), row('c', 'done', 2), row('d', 'blocked', 3), row('e', 'error', 4), row('f', 'working', 6)];
  assert.deepEqual(agentRows(grouped).map(item => item.id), ['a', 'b', 'c', 'd', 'e', 'f']);
  assert.deepEqual(agentRows(grouped, 'priority').map(item => item.id), ['d', 'e', 'c', 'f', 'b', 'a']);
  assert.deepEqual(grouped.map(item => item.id), ['a', 'b', 'c', 'd', 'e', 'f']);
});
