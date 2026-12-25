# FIX-0134: Terminal Chrome Flicker On Fast Commands

## Metadata

- ID: `fix-0134`
- Status: `complete`
- Run: [RUN-249](../run/run-20261112-249-terminal-workspace.md)
- Attempt: owner-reported follow-up
- Feature: [FEAT-0169](../feature/feat-0169-terminal-workspace.md)
- Spec: [SPEC-0169](../spec/spec-0169-terminal-workspace.md)
- Execution Profile: `frontend-product`
- Surface Lane: Terminal pane headers, tabs, rail and status bar
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Input Reports

The owner ran `ls` in a terminal and saw the screen flicker.

## Fix Scope And Cause

Measured in the isolated runtime with a real zsh (user startup files, which set the
window title to the running command): one `ls` changed the pane header 208 times,
the status bar 120, the tabs 63 and the rail 50 within two seconds, rebuilt 54 header
icons and badges, shifted the status-bar location twice, and showed the title `ls -G`
for about 26ms before it reverted. Every output frame, including the typed echo,
re-rendered the chrome around the canvas and replaced its icon nodes even when
nothing changed, and drew short-lived states as they arrived.

## Changes Applied

- Change-only updates: indicators, command badges, pane status, names, titles,
  labels and status-bar text are written only when their value differs.
- Output frames, their `writable` report and the render that follows them schedule
  one chrome update after a 150ms settle (at most 400ms during continuous output),
  so a state or title that reverts sooner is never drawn. Input, write permission and
  terminal text are applied immediately.
- Terminal policy describes the settle.

## Verification

- Same measurement after the fix: one `ls` changed the pane header 0 times, the
  status bar once and the tabs once, with no layout shift and no title flash.
  `sleep 1` still showed its title and returned. No console errors.
