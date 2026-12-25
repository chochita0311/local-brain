# RUN-274: Program Status Report Contract

## Metadata

- ID: `run-20261201-274`
- Status: `blocked`
- Feature: [FEAT-0181](../feature/feat-0181-program-status-report-contract.md)
- Parent PRD: [PRD-0031](../prd/prd-0031-agent-state-and-agents-list.md)
- Active Spec: [SPEC-0181](../spec/spec-0181-program-status-report-contract.md)
- Surface: mixed (runtime, api)
- Execution Profile: foundation-contract
- Required Evaluators: `contract`, `functional`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Verification

- Node: `npm run test:terminal` 84/84; its 17 status tests cover the query reply, skipped pairs, whole-report discards including the exact 4087-byte body boundary, child records and the prompt/exit lifecycle. `npm run check:terminal` PASS; workflow map 7/7.
- Python 51 tests OK. Rust 434 passed and 7 ignored with 1 failure in `native_atlassian_catalog` (pre-existing date-dependent freshness `due` against the frozen `current`; no Rust code changed in this run).
- Live, isolated task-owned server with empty synthetic roots: first a task-owned bundle (the checkout payload with the current `colors.cjs`, `manager.cjs` and `status.cjs` and a regenerated manifest, selected with `LOCALBRAIN_TERMINAL_BUNDLE`), then the checkout payload rebuilt by `scripts/build-terminal-runtime.py` (payload `ed16a1e8…`). A synthetic reporter script wrote OSC 7501 reports from inside real zsh terminals.
  - `OSC 7501;?` received exactly `ESC ]7501;?:states=idle,working,done,blocked,error:kinds=permission,question,auth ESC \` on the PTY, with both payloads.
  - `/api/terminal` carried `program` objects such as `{state: done, kind: null, app: claude, change: 5, ended: false}`; pane headers, tabs and Agents rows changed within the next stream frame.
  - A BEL-terminated blocked report applied; a child report (`id=child1`) left the root record unchanged.
  - After Ctrl+C returned zsh to its prompt (OSC 133 A), the done record read `ended: true` and the view removed it.
  - The decoded `msg` text appeared nowhere in the isolated data, cache and log roots or in rendered UI outside the terminal canvas; the base64 text appeared only in zsh's own history file because it was part of the typed command line.
- Not run: real Claude Code and Codex sessions.

## Result

Blocked on the owner's approval to run real Claude Code and Codex sessions (or owner-run evidence); the evaluation is [Eval0190](../evaluation/eval-0190-program-status-report-contract.md).
