# SPEC-0182: Agents Rail List

## Metadata
- ID: `spec-0182`
- Status: `approved`
- Run: [run-20261201-275](../run/run-20261201-275-agents-rail-list.md)
- Attempt: 1
- Parent Feature: [FEAT-0182](../feature/feat-0182-agents-rail-list.md)
- Parent PRD: [PRD-0031](../prd/prd-0031-agent-state-and-agents-list.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Implementation Goal
- The Terminal rail's lower list becomes **Agents**: foreground terminals whose program reports its state, in grouped or priority order, focusing the exact pane.

## In-Scope Behavior
- `apps/web/templates/terminal.html`: heading `Agents`, count and one quiet mono sort toggle (`grouped`/`priority`, Korean accessible name and tooltip); the rail toggle title reads `작업 공간 · Agents`.
- `apps/web/static/terminal-state.js` `agentState(term, seen)` and `agentRows(entries, mode)`: an agent terminal is a running terminal with `program`, without error, input fault or closing; a seen done or error rests as idle while the program runs and leaves once `ended`; grouped keeps workspace, tab and pane order; priority orders blocked, error, done, working, idle, most recent change first within a state.
- `apps/web/static/terminal.js`: rows for foreground tabs only; first line `workspace · tab`, second line `app` (a generic agent label when none is reported) plus the pane title in a multi-pane tab; the existing ⋯ actions; a click or Enter focuses that pane; the sort choice lasts for the page view; seen results are held per view and manager generation and pruned with removed terminals; empty text `상태를 보고한 에이전트 없음`.
- Hidden tabs keep their agents in the Background list until the tab is restored.
- App guides (`apps/web/content/docs/terminal.md`, `ko/terminal.md`) describe Agents instead of Task status.

## Out-Of-Scope Behavior
- Pane-header and tab signals (SPEC-0183); Background list behavior; Workspaces list.

## Acceptance Mapping
- FEAT-0182 checks → live isolated browser runs with synthetic reports: shell-only empty state, background exclusion and restore, four agents (working, blocked, done, idle) in grouped and priority order, the priority choice after a 3-second poll, row click and Enter focus, keyboard Enter/Space on the sort toggle, no overflow at 1440, 700 and 390px; Node `agentRows` and `agentState` tests.

## Open Blockers
- None for this spec; feature acceptance follows its dependency FEAT-0181.
