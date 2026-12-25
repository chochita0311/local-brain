# EVAL-0190: Program Status Report Contract

## Metadata
- ID: `eval-0190`
- Status: `draft`
- Evaluator Type: `contract`, `functional`
- Result: `PASS`
- Run: [run-20261201-274](../run/run-20261201-274-program-status-report-contract.md)
- Attempt: 1
- Feature: [FEAT-0181](../feature/feat-0181-program-status-report-contract.md)
- Spec: [SPEC-0181](../spec/spec-0181-program-status-report-contract.md)
- Execution Profile: foundation-contract
- Surface Lane: runtime, api
- Evidence Coverage: `partial`
- Created: `2026-12-01`

## Scope
- Active feature: FEAT-0181
- Active spec: SPEC-0181
- Evaluated build: uncommitted working tree on `c4c154a`; checkout terminal payload `ed16a1e8…`

## Checks
- Self-review by the primary agent of `status.cjs` and `manager.cjs` against the protocol revision 0.4 sources listed in SPEC-0181 and against the [Terminal policy](../../policies/project/terminal.md#program-status) text.
- Node status tests, live isolated runtime with a synthetic reporter, `/api/terminal` listing, stream-driven view updates and a disk search, as recorded in Run274.

## Evidence
- Query reply, value grammar, both terminators, skip-versus-discard rules, size caps (including the exact 4087-byte body boundary), child records, `clear`, RIS and the prompt/exit lifecycle match the protocol sources and the policy.
- The reply leaves through the manager's existing terminal reply path; nothing from a report is written back or logged.
- Producer `publicTerminal().program` → Rust host (manager JSON forwarded unchanged in listings and stream frames) → `terminal-state.js` and `terminal.js` consumers; observed end to end in the browser.
- Decoded `msg` text is absent from the isolated data, cache and log roots and from rendered UI outside the terminal canvas.

## Evidence Gaps
- Real Claude Code and Codex sessions were not run: the working → blocked (permission) → working → done sequence from actual agents, Claude Code's behavior after the query reply and Codex's unqueried reports remain unverified. Owning requirement: the first FEAT-0181 pass check. Acceptance impact: `blocking`.
- Working and blocked records dropping at a new prompt were verified by unit tests only; the live run observed the done record ending. Acceptance impact: `non-blocking`.

## Contract Evidence
- Producer surfaces: `crates/runtime/engine/status.cjs`, `manager.cjs`.
- Consumer surfaces: `apps/web/static/terminal-state.js`, `terminal.js`; `/api/terminal` and terminal stream frames.
- Policy docs checked: Terminal policy Program Status, Design Constitution Terminal Workspace, English and Korean app guides.
- Stale-assumption check: the checkout payload (`apps/desktop/terminal/runtime`) was rebuilt with the current manager; a running Terminal service keeps its loaded payload until restarted.

## Findings
- None from the performed checks.

## Route
- After real Claude Code and Codex evidence is collected, complete this evaluation and pass FEAT-0181.
