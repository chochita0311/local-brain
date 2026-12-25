# FIX-0132: zsh Shim History File

## Metadata

- ID: `fix-0132`
- Status: `complete`
- Run: [RUN-254](../run/run-20261113-254-persistent-terminal-workspaces.md)
- Attempt: owner-reported follow-up
- Feature: [FEAT-0173](../feature/feat-0173-persistent-terminal-workspaces.md)
- Spec: [SPEC-0173](../spec/spec-0173-persistent-terminal-workspaces.md)
- Execution Profile: `fullstack-product`
- Surface Lane: zsh startup shims
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Input Reports

While verifying PRD-0031 in an isolated runtime, commands typed in a LocalBrain
zsh terminal were saved under `<data>/terminal-shell/zsh-<identity>/.zsh_history`
instead of the user's history file. The owner's own data folder held such a file
(171 bytes, last written 2026-11-17), and their startup files set no `HISTFILE`.
The owner asked whether this was intended and how other terminal apps handle it.

## Fix Scope And Cause

Not intended: the [Terminal policy](../../policies/project/terminal.md) says the
user's shell keeps its own history behavior. The shims chain each startup stage by
leaving `ZDOTDIR` on the shim folder, so system startup files run with that value.
macOS `/etc/zshrc` sets `HISTFILE=${ZDOTDIR:-$HOME}/.zsh_history`, which therefore
named the shim folder. LocalBrain terminals then kept a separate history: their up
arrow did not see other terminals' commands, and their commands never reached
`~/.zsh_history`.

How other terminals inject zsh integration (sources read 2026-12-01):
- **Restore at the first file (B):** kitty's documented design: its `.zshenv` restores
  the original ZDOTDIR, sources the user's `.zshenv`, loads the integration, and
  "the remainder of zsh's startup process proceeds as normal"
  ([docs](https://sw.kovidgoyal.net/kitty/shell-integration/),
  [.zshenv](https://github.com/kovidgoyal/kitty/blob/master/shell-integration/zsh/.zshenv)).
  Ghostty uses the same file ([.zshenv](https://github.com/ghostty-org/ghostty/blob/main/src/shell-integration/zsh/.zshenv)).
  iTerm2 3.7.6's bundled `Contents/Resources/.zshenv`, read on this Mac, does the same.
- **Chain every stage (A):** VS Code keeps its own ZDOTDIR through each stage and sources
  the user's file at each one; it resets `HISTFILE` before the user's `.zshrc`, with a
  comment naming this exact problem
  ([shellIntegration-env.zsh](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/terminal/common/scripts/shellIntegration-env.zsh),
  [shellIntegration-rc.zsh](https://github.com/microsoft/vscode/blob/main/src/vs/workbench/contrib/terminal/common/scripts/shellIntegration-rc.zsh)).
- **Manual sourcing (C):** every product above documents it as the fallback; WezTerm
  relies on it ([WezTerm](https://wezterm.org/shell-integration.html)).

## Changes Applied

- The first pass kept LocalBrain's chain (A) and reset `HISTFILE` and the zkbd key
  codes before the user's `.zshrc`. At the owner's request the approach was then
  compared against the standard with synthetic homes and the same probes for both:

  | Probe | A with both resets | B |
  | --- | --- | --- |
  | `HISTFILE`, user `HISTFILE`, zkbd codes, ZDOTDIR changed in `.zshenv` or the environment, login files, hooks installed, `add-zsh-hook` hooks, `.zshenv` status | pass | pass |
  | Launcher helper variables in child environments | 3 | 0 |
  | `zsh -c` through the launcher leaves ZDOTDIR on the shim folder | yes | no |
  | Hooks survive a user `.zshrc` that empties `precmd_functions` | yes | no |

- LocalBrain now uses B, the dedicated-terminal standard: the shim folder holds only
  `launcher`, `hooks.zsh` and `.zshenv`; `.zshenv` restores ZDOTDIR, unsets the helper
  variables, sources the user's `.zshenv` and appends the hooks for interactive
  shells. No history or key-code reset is needed. The accepted limit: a startup file
  that replaces the hook arrays leaves that shell without command state, shown as
  unknown, as in kitty, Ghostty and iTerm2.
- `verify` expects the three files; shim identities were recomputed after reproducing
  the previous values.
- The host test checks `zsh -c` (ZDOTDIR unset, no helper variables), the shim file
  list, hook installation, the history file, a user `HISTFILE` and zkbd codes.
- Terminal policy describes the approach and its limit.
- Owner environment: the unused previous shim folder, including its separate
  history file, was moved to the macOS Trash (no LocalBrain terminal was running).
  The owner's server, still on the previous build, recreated it at 13:20 when a
  terminal opened; it stays until those terminals close.

## Verification

- Negative controls: the original template failed the history check; the zkbd-only
  variant reported `undefined-key`; A with both resets failed the new `zsh -c` check
  (`<shim>:3` instead of `unset:0`). B passes the host and identity tests.
