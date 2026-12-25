# EVAL-0191: Agents Rail List

## Metadata
- ID: `eval-0191`
- Status: `complete`
- Evaluator Type: `design`, `functional`, `ux-heuristic`
- Result: `PASS`
- Run: [run-20261201-275](../run/run-20261201-275-agents-rail-list.md)
- Attempt: 1
- Feature: [FEAT-0182](../feature/feat-0182-agents-rail-list.md)
- Spec: [SPEC-0182](../spec/spec-0182-agents-rail-list.md)
- Execution Profile: frontend-product
- Evidence Coverage: `complete`
- Created: `2026-12-01`

## Scope
- Active feature: FEAT-0182
- Active spec: SPEC-0182
- Evaluated build: uncommitted working tree on `c4c154a`

## Checks
- Self-review by the primary agent against the constitution's Terminal Workspace rules, the anti-slop guardrails and the Agents rules in the Terminal policy.
- Every FEAT-0182 pass check in the live isolated browser with synthetic reports, as recorded in Run275.

## Evidence
- Empty state, background exclusion and restore, grouped and priority order with four agents, the priority choice across the 3-second poll, row click and Enter focus, keyboard sort toggle with a visible focus ring, and no overflow at 1440, 700 and 390px were all observed directly.
- The heading keeps one quiet control (the mono order toggle beside the count); rows reuse the existing task row, ⋯ menu and selection styles without new raw values.

## Evidence Gaps
- Rows were driven by synthetic reports; real agents are FEAT-0181's open check. Acceptance impact: `non-blocking` for this feature's checks; acceptance follows the FEAT-0181 dependency.
- The macOS app window was not opened (same web code). Acceptance impact: `non-blocking` for this feature; PRD-0031's web-and-app criterion remains open.

## Findings
- Suggestion (ux-heuristic, non-blocking): the second line repeats the pane's command title, which can be long; the tooltip and accessible name carry the full text, so the visible text truncates without losing information.

## Route
- `pass` once FEAT-0181 passes.
