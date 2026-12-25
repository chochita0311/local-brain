'use strict';

// OSC 133 is explicit shell metadata, not a guess from output or process liveness.
// https://iterm2.com/documentation-escape-codes.html#shell-integrationfinalterm
function shellStatus() {
  const activity = {state: 'unknown', exitCode: null, completion: 0};
  let lastMarker = null;
  function accept(data) {
    if (data === 'A' || data === 'B') {
      activity.state = 'prompt';
      lastMarker = data;
    } else if (data === 'C') {
      activity.state = 'running';
      lastMarker = 'C';
    } else if (data === 'D' || /^D;\d{1,3}$/.test(data)) {
      const code = data === 'D' ? null : Number(data.slice(2));
      if (code !== null && code > 255) return false;
      if (lastMarker === 'C') {
        activity.state = 'finished';
        activity.exitCode = code;
        activity.completion++;
      } else if (lastMarker === 'B') {
        // An aborted command line is not a completed command.
        activity.state = 'prompt';
      } else return false;
      lastMarker = 'D';
    } else return false;
    return true;
  }
  return {activity, accept};
}

// OSC 7501 Program Status Protocol 0.4 (https://control-codes.page/proposals/osc-7501/):
// a program's own report of what it is doing. Only the root record (no `id`) is kept, in
// memory; `msg`, `title`, `progress` and child records are validated, then dropped.
const PROGRAM_STATES = new Set(['idle', 'working', 'blocked', 'done', 'error']);
const PROGRAM_KINDS = new Set(['permission', 'question', 'auth']);
const PROGRAM_QUERY_REPLY = '\x1b]7501;?:states=idle,working,done,blocked,error:kinds=permission,question,auth\x1b\\';
// The 4096-byte sequence cap minus `ESC ] 7501 ;` and the two-byte ST.
const PROGRAM_REPORT_BYTES = 4087;
const PROGRAM_TEXT_LIMITS = {msg: [2732, 2048], title: [256, 192]};
let programChanges = 0; // one order across every terminal of this manager

function programText(value, [maxEncoded, maxDecoded]) {
  const body = value.replace(/={1,2}$/, '');
  if (value.length > maxEncoded || !/^[A-Za-z0-9+/]*$/.test(body) || body.length % 4 === 1
      || (body.length !== value.length && value.length % 4 !== 0)) return false;
  const bytes = Buffer.from(body, 'base64');
  if (bytes.length > maxDecoded) return false;
  try {
    // Free text must decode as UTF-8 and never to a control character, not even a newline.
    return !/[\u0000-\u001f\u007f-\u009f]/.test(new TextDecoder('utf-8', {fatal: true}).decode(bytes));
  } catch (_) { return false; }
}
function programId(value) {
  const segments = value.split('/');
  return Buffer.byteLength(value) <= 128 && segments.length <= 8
    && segments.every(segment => /^[A-Za-z0-9_.+-]{1,32}$/.test(segment));
}
function programReport(data) {
  if (Buffer.byteLength(data) > PROGRAM_REPORT_BYTES) return null;
  const fields = new Map();
  let oversized = false;
  for (const pair of data.split(':')) {
    const at = pair.indexOf('=');
    if (at < 0) continue;
    const key = pair.slice(0, at).trim(), value = pair.slice(at + 1).trim();
    // A malformed pair is skipped; the rest of the report still applies. The last repeat wins.
    if (!/^[a-z]+$/.test(key) || !/^[A-Za-z0-9_.,+/=-]*$/.test(value)) continue;
    if (key.length > 16) oversized = true;
    fields.set(key, value);
  }
  // Size, text and id limits discard the whole report before any record changes.
  if (oversized || (fields.get('app') || '').length > 32) return null;
  for (const [key, limits] of Object.entries(PROGRAM_TEXT_LIMITS)) {
    if (fields.has(key) && !programText(fields.get(key), limits)) return null;
  }
  if (fields.has('id') && !programId(fields.get('id'))) return null;
  const state = fields.get('state');
  if (!PROGRAM_STATES.has(state) && state !== 'clear') return null;
  const app = fields.get('app'), kind = fields.get('kind');
  return {root: !fields.has('id'), state,
    app: app && /^[A-Za-z0-9_.+-]+$/.test(app) ? app : null,
    kind: state === 'blocked' && PROGRAM_KINDS.has(kind) ? kind : null};
}
function programStatus() {
  let root = null;
  function accept(data) {
    if (data.trim() === '?') return 'query';
    const report = programReport(data);
    if (!report || !report.root) return false;
    if (report.state === 'clear') {
      const had = Boolean(root); root = null; return had;
    }
    if (root && root.state === report.state && root.kind === report.kind && root.app === report.app) {
      const wasEnded = root.ended; root.ended = false; return wasEnded;
    }
    root = {state: report.state, kind: report.kind, app: report.app, change: ++programChanges, ended: false};
    return true;
  }
  // A new shell prompt or the shell's exit ends working, blocked and idle. A done or error
  // result stays for the user to see, marked as left behind by a program that has ended.
  function ended() {
    if (!root) return false;
    if (root.state === 'done' || root.state === 'error') {
      if (root.ended) return false;
      root.ended = true; return true;
    }
    root = null; return true;
  }
  function reset() { const had = Boolean(root); root = null; return had; }
  const report = () => root && {...root};
  return {accept, ended, reset, report};
}

module.exports = {shellStatus, programStatus, PROGRAM_QUERY_REPLY};
