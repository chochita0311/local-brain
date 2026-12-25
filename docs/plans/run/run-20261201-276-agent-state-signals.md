# RUN-276: Agent State Signals

## Metadata

- ID: `run-20261201-276`
- Status: `passed`
- Feature: [FEAT-0183](../feature/feat-0183-agent-state-signals.md)
- Parent PRD: [PRD-0031](../prd/prd-0031-agent-state-and-agents-list.md)
- Active Spec: [SPEC-0183](../spec/spec-0183-agent-state-signals.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Verification

- Live, isolated task-owned server and headless Chrome with synthetic OSC 7501 reports:
  - Working, blocked (permission, question), done, idle and error each showed the same signal and accessible name (`app · state`, plus the blocked kind) in the pane header, the tab and the Agents row; a tab showed its most urgent agent.
  - The braille spinner advanced between samples; with `prefers-reduced-motion: reduce` every working signal became a still dot.
  - Done and error stayed while no pane had input focus; focusing the done pane turned it into the idle ring while the program ran, and the shell prompt removed it.
  - Stopping the isolated web server replaced every pane-header agent signal with the `연결 끊김` connection signal (`display: none` on the agent signal) while tabs and rows kept the last reported state.
- Contrast (WCAG ratio of each signal color to its surface): light rail 5.43–6.64:1 on `--surface-subtle` and the white selected row (blocked lowest), Terminal stage 5.68–10.89:1 on the stage and chrome grounds (idle lowest), dark rail 5.37–11.87:1. Signal colors come from the rendered pages, except the dark rail's blocked and idle colors, which come from their token values because those states were not rendered in dark.
- Constitution Terminal bullets, Terminal policy, app guides and change history v73 describe the signals.
- After the live runs, the spinner's font stack moved unchanged into the `--terminal-braille-font` alias; `npm run check:terminal` PASS. That value-identical move was checked in source, not re-rendered.

## Result

Passed for the feature's checks; feature acceptance follows its dependency FEAT-0181. The evaluation is [Eval0192](../evaluation/eval-0192-agent-state-signals.md).
