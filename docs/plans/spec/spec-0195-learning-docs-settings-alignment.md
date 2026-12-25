# SPEC-0195: Learning, Docs And Settings Alignment

## Metadata
- ID: `spec-0195`
- Status: `approved`
- Run: [run-20261201-273](../run/run-20261201-273-learning-docs-settings-alignment.md)
- Attempt: 1
- Parent Feature: [FEAT-0195](../feature/feat-0195-learning-docs-settings-alignment.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Implementation Goal
- The learning library, reader and note, in-app Docs, the Settings dialog and first-run setup follow the Phosphor Desk constitution in both themes and at narrow widths.

## In-Scope Behavior
- Docs contents and the language menu mark the current item with `--surface-brand-soft` and the green start edge (R1).
- Settings sections mark the current section the same way in both themes; in dark the previous treatment was darker than its column and hard to see (R1).
- Shared refinements across families: Korean word-boundary wrapping (`word-break: keep-all`, R3) and the shell-owned narrow navigation reveal (R4); constitution, change history (v72) and owner docs updated in the same turn.
- Home stage geometry moved from raw values into `--home-stage-*` aliases.

## Out-Of-Scope Behavior
- Functions, routes, data, information structure and static UI language (unchanged until i18n is organized).

## Acceptance Mapping
- FEAT-0195 checks → rendered light/dark 1440 and 390px captures, six-width overflow measurement, raw-value search, focus check, design-deslop review, Rust/Node/Python suites.

## Open Blockers
- Owner review of the applied study composition (v74–v76).
