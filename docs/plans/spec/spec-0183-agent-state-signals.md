# SPEC-0183: Agent State Signals

## Metadata
- ID: `spec-0183`
- Status: `approved`
- Run: [run-20261201-276](../run/run-20261201-276-agent-state-signals.md)
- Attempt: 1
- Parent Feature: [FEAT-0183](../feature/feat-0183-agent-state-signals.md)
- Parent PRD: [PRD-0031](../prd/prd-0031-agent-state-and-agents-list.md)
- Surface: frontend
- Execution Profile: frontend-product
- Required Evaluators: `design`, `functional`, `ux-heuristic`
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Implementation Goal
- One agent signal per state in the program slot of pane headers, tabs, Agents rows and Background rows, with a LocalBrain-drawn braille spinner while an agent works.

## In-Scope Behavior
- Signals: working is a braille spinner (`⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏`) on one shared timer at `--motion-spinner-frame`, a still pixel dot under reduced motion; blocked the pixel `question_mark`; done `star`; idle `radio_button_unchecked`; error `priority_high` (`!`). The three new pixel glyphs join `apps/web/static/icons/pixel-icons.svg`.
- Colors: working and done `--signal-text`, blocked `--text-warning`, error `--text-danger`, idle `--text-tertiary`; the Terminal stage maps them to `--stage-accent` (including the added `--signal-text` remap), `--stage-warn`, `--stage-err` and `--stage-dim`.
- Accessible name and tooltip: `app · state`, with the blocked kind (허락 필요, 질문, 로그인 필요); the static UI language stays Korean.
- A tab or Background row shows its most urgent agent, the focused pane first among equals; a pane connection or service signal hides the pane header's agent signal while it is shown.
- A program without reports keeps its leading braille title glyph in the same slot.
- Constitution Terminal bullets, [Terminal policy](../../policies/project/terminal.md#program-status), app guides and change history v73 describe the signals.

## Out-Of-Scope Behavior
- `msg` display; OS notifications, Dock badges or sound.

## Acceptance Mapping
- FEAT-0183 checks → live isolated browser runs: all five states with matching signals and accessible names in pane headers, tabs and rows; reduced motion stops the spinner; a lost web server connection replaces the pane-header signal with the connection signal; done stays until painted input focus; contrast computed for each signal on its surface in both themes.

## Open Blockers
- None for this spec; feature acceptance follows its dependency FEAT-0181.
