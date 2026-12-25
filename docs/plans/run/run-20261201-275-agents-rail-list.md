# RUN-275: Agents Rail List

## Metadata

- ID: `run-20261201-275`
- Status: `passed`
- Feature: [FEAT-0182](../feature/feat-0182-agents-rail-list.md)
- Parent PRD: [PRD-0031](../prd/prd-0031-agent-state-and-agents-list.md)
- Active Spec: [SPEC-0182](../spec/spec-0182-agents-rail-list.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Verification

- Node `agentState` and `agentRows` tests (within `npm run test:terminal` 84/84) and `npm run check:terminal` PASS (renderer bundle and import versions).
- Live, isolated task-owned server and headless Chrome at 1440×900 in light and dark, with synthetic OSC 7501 reports from real zsh terminals:
  - One shell without reports: no rows and `상태를 보고한 에이전트 없음`.
  - Four agents (working, blocked, done, idle) in a four-pane tab: grouped order followed the panes; priority order was blocked, done, working, idle; with error present, error came before done. The priority choice survived a 4.5-second wait across the 3-second poll.
  - Sending the tab to the background emptied Agents and showed the tab's most urgent signal in the Background row; restoring it brought both rows back.
  - A row click and Enter on a focused row each moved focus into that pane's terminal; Enter and Space toggled the sort button, which showed its focus ring.
  - Rows stayed inside the rail with no page overflow at 1440, 700 and 390px (the narrow rail opened as its overlay).
- App guides (English and Korean) describe Agents, its order toggle and the Background rule.

## Result

Passed for the feature's checks; feature acceptance follows its dependency FEAT-0181. The evaluation is [Eval0191](../evaluation/eval-0191-agents-rail-list.md).
