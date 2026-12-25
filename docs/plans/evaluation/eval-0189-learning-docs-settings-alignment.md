# EVAL-0189: Learning, Docs And Settings Alignment

## Metadata
- ID: `eval-0189`
- Status: `draft`
- Evaluator Type: `design`, `functional`, `ux-heuristic`
- Result: `PASS`
- Run: [run-20261201-273](../run/run-20261201-273-learning-docs-settings-alignment.md)
- Attempt: 1
- Feature: [FEAT-0195](../feature/feat-0195-learning-docs-settings-alignment.md)
- Spec: [SPEC-0195](../spec/spec-0195-learning-docs-settings-alignment.md)
- Execution Profile: frontend-product
- Evidence Coverage: `partial`
- Created: `2026-12-01`

## Evidence
- Self-review by the primary agent against the constitution, the anti-slop guardrails (Sections 4 and 14) and the design-deslop patterns.
- `/learning`, `/help`, `/help/settings?lang=en` and the `/settings` dialog rendered in light and dark at 1440×900 and at 390px.
- Isolated task-owned server with synthetic Claude sessions: 24 routes across all screen families had no horizontal overflow at 1440, 1100, 920, 700, 390 and 320px (`scrollWidth` equals the viewport and no element passes the right edge).
- Keyboard Tab stops through the shell and page controls showed a painted focus indicator in light and dark (`/sessions`, `/help`, `/sessions-dashboard`, `/schema`, `/context`).
- Added CSS outside the token layer contains no raw colors or spacing; the only literal is the 700px media query that mirrors `--breakpoint-narrow`.
- Node 85/85, Python 51 tests OK, Rust 434 passed and 7 ignored with 1 failure in `native_atlassian_catalog` (pre-existing date-dependent freshness expectation `due` against the frozen `current`; unrelated to this change).
- design-deslop: the applied identity report `lb-prd0032-identity` (HEAD design against the current tree, A01) and the proposal review `lb-prd0032-refinements` (R1, R2, R3, R4, R5, R7 against the approved base, with the rendered all-accepted combination) are local-only files under `.artifacts/design-deslop/`, excluded from Git.

## Evidence Gaps
- The owner's decision on the design-deslop refinements R1, R2, R3, R4, R5 and R7 (local-only review `lb-prd0032-refinements`). Owning requirement: the FEAT-0195 check for the design-deslop result and accepted-change list. Acceptance impact: `blocking`.
- Learning reader and note views need prepared lessons and were not rendered; the first-run setup dialog and Settings panes other than General were not opened.
- macOS app window not opened.

## Findings
- None from the performed checks.

## Route
- After the owner's decision, revert rejected refinements, re-run the affected captures and checks, then accept the feature.

## Continuity Notes

- `2026-12-25`: session closeout. The design-deslop decision on refinements R1–R7 that this record waited for was superseded on 2026-12-01, when the owner directed the study composition on every route ([PRD-0032 notes](../prd/prd-0032-phosphor-desk-design-replacement.md#continuity-notes)). The screens were then refined in thirteen owner review rounds (design change history v78–v90, 2026-12-01 to 2026-12-25) without a new Run: the decisions are in the PRD-0032 notes and the durable changes in the [change history rows](../design/design-system-change-history.md). The R1–R7 evidence gap no longer applies, so the route above (revert rejected refinements) is void; do not revert on its basis. Acceptance needs a fresh evaluation of the applied state.
