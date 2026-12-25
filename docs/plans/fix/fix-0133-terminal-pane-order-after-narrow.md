# FIX-0133: Terminal Pane Order After The Narrow View

## Metadata

- ID: `fix-0133`
- Status: `complete`
- Run: [RUN-249](../run/run-20261112-249-terminal-workspace.md)
- Attempt: owner-requested follow-up
- Feature: [FEAT-0169](../feature/feat-0169-terminal-workspace.md)
- Spec: [SPEC-0169](../spec/spec-0169-terminal-workspace.md)
- Execution Profile: `frontend-product`
- Surface Lane: Terminal pane layout
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Input Reports

During PRD-0031 browser checks, a four-pane tab narrowed to 390px and widened again
showed its panes in a different order: the pane that had been shown alone came
first (`4 1 / 2 3` instead of `1 2 / 3 4`). The owner asked for the fix.

## Fix Scope And Cause

At 700px and below the workspace shows only the focused pane and disposes the other
views. On widening, `reconcile()` re-created those views and appended them after the
remaining one, so the grid and the Tab order followed creation order instead of the
tab's order. Processes and contents were unaffected; a reload restored the order.

## Changes Applied

- A re-created pane is inserted before the next pane that follows it in the tab, so
  the DOM, grid and Tab order follow the tab. Existing panes are never moved, which
  keeps focus and input in place.

## Verification

- Isolated runtime, headless Chrome: a four-pane tab with the fourth pane focused,
  narrowed to 600px (one pane) and widened to 1440px, kept the tab's order in the DOM
  and kept focus in the fourth pane; no console errors.
