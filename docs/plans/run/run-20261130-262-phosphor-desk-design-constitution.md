# RUN-262: Phosphor Desk Design Constitution

## Metadata

- ID: `run-20261130-262`
- Status: `passed`
- Feature: [FEAT-0184](../feature/feat-0184-phosphor-desk-design-constitution.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Active Spec: writing contract [FEAT-0184 Acceptance Contract](../feature/feat-0184-phosphor-desk-design-constitution.md#acceptance-contract)
- Surface: docs
- Execution Profile: docs-content
- Required Evaluators: contract, design
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Entry And Resources

The owner approved PRD-0032 and the next step (FEAT-0184 through `/init-design`),
then said to continue the workflow to the end. No time, token or cost cap was
supplied. The Orchestrator designated the FEAT-0184 Acceptance Contract as the
docs-content writing contract, so no separate spec file was created.

## Attempts

1. Builder (`/init-design`, primary agent): delta update of the existing constitution
   instead of a rewrite. Replaced Design DNA, primitive tokens and the semantic
   mapping (role names kept, light values plus a dark mapping and stage roles),
   theme, signal, icon, mark, Home and Terminal stage rules; updated `DESIGN.md`,
   governance and change history v71. Unaffected rules were preserved.
2. Owner correction: canonical documents must hold current state only. Removed
   dated and "replaced on" narration from the constitution, `DESIGN.md` and
   governance, and added a governance rule sending dates and supersession to
   change history and plans.
3. Contract/design evaluation in a fresh context: `FAIL`, five blocking text gaps
   (stage symbol colors, status-bar content, light-blue input in the session-reading
   companion, font license notice, replaced-rule list). Fix pass applied them plus
   header height alignment (48px), motion use-site table, stagger and wide
   breakpoint tokens, the brand/success rule and the System declaration rule.
4. Re-evaluation: `PASS WITH FINDINGS`, nothing blocking. Four new non-blocking
   inconsistencies were fixed in the same run.

## Result

Passed. [Eval0178](../evaluation/eval-0178-phosphor-desk-design-constitution.md)
records the evidence. Pre-existing non-blocking items remain: undefined
`--settings-select-width`, `--settings-width`, `--settings-height` names and
missing spaces before numbers in older constitution prose. No rendered check was
possible because the product CSS adopts the new tokens in FEAT-0185.
