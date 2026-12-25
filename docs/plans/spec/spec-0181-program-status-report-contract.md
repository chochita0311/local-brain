# SPEC-0181: Program Status Report Contract

## Metadata
- ID: `spec-0181`
- Status: `approved`
- Run: [run-20261201-274](../run/run-20261201-274-program-status-report-contract.md)
- Attempt: 1
- Parent Feature: [FEAT-0181](../feature/feat-0181-program-status-report-contract.md)
- Parent PRD: [PRD-0031](../prd/prd-0031-agent-state-and-agents-list.md)
- Surface: mixed (runtime, api)
- Execution Profile: foundation-contract
- Required Evaluators: `contract`, `functional`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Implementation Goal
- The Terminal manager reads OSC 7501 Program Status reports, answers the support query and publishes one in-memory root record per terminal as `program`, so the Agents list and agent signals use reported state without inference.

## Sources
- OSC 7501 Program Status Protocol revision 0.4: the [proposal](https://control-codes.page/proposals/osc-7501/), the [author's write-up](https://mitchellh.com/writing/program-status-osc7501), the [Superlogical reference](https://www.superlogical.com/rex/docs/build/program-status), the [otty reference](https://docs.otty.sh/vt/osc/osc-7501) and the [support table](https://areweosc7501yet.com/). These resolve PRD-0031's protocol-text uncertainty: sequence syntax and both terminators, the query reply, value grammar, size caps, discard and skip rules, `clear`, child records and the prompt/RIS lifecycle.

## In-Scope Behavior
- `crates/runtime/engine/status.cjs` `programStatus()`: states `idle, working, blocked, done, error` and `clear`; `kind` `permission, question, auth` with blocked only; `app` limited to letters, digits and `_ . + -` and 32 bytes; a malformed pair is skipped and the last repeat wins; the whole report is discarded for a body over 4087 bytes, a key over 16 bytes, an oversized or non-UTF-8 or control-character `msg`/`title` (2732/2048 and 256/192 encoded/decoded bytes), a bad `id` or a missing or unknown state; an invalid `kind` or `app` is absent.
- Only the root record (no `id`) is kept, in memory; `msg` and `title` are validated and dropped, `progress` and child records are ignored.
- `change` is one manager-wide counter that advances when state, kind or app changes; `ended` marks a done or error result left behind by a program that has ended.
- `crates/runtime/engine/manager.cjs`: OSC 7501 handler; the query `OSC 7501;?` is answered with `ESC ]7501;?:states=idle,working,done,blocked,error:kinds=permission,question,auth ESC \` through the existing reply path; OSC 133 A and the shell's exit end working, blocked and idle and mark done and error `ended`; RIS removes the record; `publicTerminal` adds `program` (`null` or `{state, kind, app, change, ended}`).
- The Rust host forwards the manager's JSON unchanged in `/api/terminal` listings and stream frames; no Rust change.
- [Terminal policy](../../policies/project/terminal.md#program-status) owns the contract text.

## Out-Of-Scope Behavior
- `msg`, progress and child-record display; hook installation into agent settings; screen-text or process-name detection.

## Acceptance Mapping
- FEAT-0181 checks → Node status tests (query reply, skipped pairs and discards including the exact 4087-byte boundary, child records, prompt/exit lifecycle), the live isolated runtime with a synthetic reporter (query reply bytes, `program` in `/api/terminal`, stream updates, BEL terminator, child record, prompt lifecycle), a disk search of the isolated roots and a policy/code comparison.
- Real Claude Code and Codex runs remain the open check.

## Open Blockers
- Running real Claude Code and Codex sessions uses the owner's accounts, so it waits for the owner's approval (or owner-run evidence).
