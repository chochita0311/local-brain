# SPEC-0189: Terminal Stage Alignment

## Metadata
- ID: `spec-0189`
- Status: `approved`
- Run: [run-20261130-267](../run/run-20261130-267-terminal-stage-alignment.md)
- Attempt: 1
- Parent Feature: [FEAT-0189](../feature/feat-0189-terminal-stage-alignment.md)
- Parent PRD: [PRD-0032](../prd/prd-0032-phosphor-desk-design-replacement.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-11-30`
- Updated: `2026-11-30`

## Implementation Goal
- The Terminal stage is a forest-gray dark island in both themes with quiet two-layer status, signal-only pane states and dimmed unfocused panes.

## In-Scope Behavior
- `.terminal-stage` re-maps semantic text, surface, border and feedback roles to `--stage-*`; tab strip and status bar use `--stage-chrome`, pane headers `--stage-head`.
- xterm default theme (`crates/runtime/engine/colors.cjs`): background `#151a18`, foreground `#c6cfc9`, cursor `#8fd6a3`; OSC color reply tests updated.
- Pane state (`showStatus`) renders a pixel signal in the indicator slot (amber half circle for connecting/disconnected/restoring/ending, muted lock for read-only, red × for exited, red ! for exit-check/input error) with the words in tooltip and accessible name; the view indicator hides while a state signal shows. Take control stays as an action.
- Status bar: service connection notice only when connecting, disconnected or stopped; focused pane program title and cwd at left; current tab running/prompt counts at right; live shell count kept.
- Unfocused panes in a multi-pane tab render their body at `--opacity-unfocused-pane`.
- Terminal policy, constitution and app guides (en/ko) describe the new status bar.

## Out-Of-Scope Behavior
- Agent state, Agents rail and spinner (PRD-0031); git branch display (no branch data in the product).

## Acceptance Mapping
- FEAT-0189 checks → rendered light/dark Terminal with two panes, status bar content, signal rendering code path, OSC color tests, docs updates.

## Open Blockers
- None.
