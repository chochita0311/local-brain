# FIX-0143: Claude Session Starting Folder

## Metadata

- ID: `fix-0143`
- Status: `complete`
- Run: [RUN-16](../run/run-20260717-16-sessions-projects-navigation.md)
- Attempt: owner-reported follow-up
- Feature: [FEAT-0016](../feature/feat-0016-sessions-projects-navigation.md)
- Spec: [SPEC-0016](../spec/spec-0016-sessions-projects-navigation.md)
- Execution Profile: `backend-product`
- Surface Lane: Claude Session ingestion (working path and branch)
- Created: `2026-12-06`
- Updated: `2026-12-06`

## Input Reports

In the ninth Phosphor Desk owner review (2026-12-06) the owner asked why one
Session's path read a review folder inside the repository
(`.artifacts/design-deslop/…/proposal`). That Session had started at the
repository root; the agent later ran `cd` into the review folder.

## Fix Scope And Cause

- The Claude parser replaced `cwd_raw` with every record's `cwd`, so the last
  working folder won; the Codex parser keeps its first `session_meta` `cwd`. Claude
  Code files and resumes a Session under the folder it started in, and its `cd`
  stays inside the working directories, so the last folder is a subfolder or an
  added directory, not the Session's Project.
- The moved path also changed the Session's Workspace, Projects grouping and
  pinned group, and could later show `Path missing` once a scratch folder was
  removed.
- The branch had the same last-record rule, so a branch recorded in an added
  directory could pair with the starting folder.

## Changes Applied

- `crates/core/src/backend/ingest/providers/claude.rs`: `cwd_raw` is the first
  recorded `cwd`; `git_branch` is the latest `gitBranch` recorded while the
  record's `cwd` is the starting folder or below it (component-wise, so
  `/work/application` is not inside `/work/app`). Every recorded `cwd` is still
  validated as a string.
- `CLAUDE_SESSION_REVISION` 10 → 11, so the next Sync reparses stored Claude
  Sessions once (contract repair) and moves them back to their starting folders.
- `crates/core/tests/native_ingest_parsers.rs`: a Session that moves into a
  subfolder, an added directory and a prefix-sharing sibling keeps
  `/work/app` and the subfolder's branch.
- [Session Ingestion](../../policies/project/session-ingestion.md#session-policies)
  states the starting-folder rule for both providers; the Sessions guides say a
  Session stays under the folder it started in.

## Verification

- `cargo +1.90.0 test --workspace --all-targets --locked --no-fail-fast`: 442
  passed, 1 failed. The failure is `native_atlassian_catalog`, a date-dependent
  frozen case (a Jira item confirmed `2026-11-18` turns `due` after 7 days), not
  touched by this fix.
- Synthetic data (isolated server): a Session whose records move from its
  synthetic starting folder `web-console` into `.artifacts/review/…/proposal` read
  the subfolder under the previous binary and the starting folder after the
  contract repair; the repair reparsed 79 files with no failures.
- A first repair attempt on the synthetic data failed with
  `UNIQUE constraint failed: activity_events.id`; the previous binary failed the
  same way on a forced rescan. The cause was the synthetic database alone: an
  earlier task rewrote its Session IDs without the files. Aligning the files
  removed it; real histories are not rewritten this way.

## Contract Or Lane Impact

- Contract surfaces touched: Session ingestion (Claude working path and branch),
  Session revision.
- Surface lanes touched: Sessions list, Projects, Pinned Sessions, Session detail
  location line.
- Stale-assumption check needed: none; Usage Records keep their frozen
  attribution.

## Remaining Issues

- None for this fix. The first Sync after updating takes longer once while every
  readable Claude history is reparsed.

## Recommended Route

- `re-evaluate`

## Continuity Notes

- `2026-12-06`: created and completed with the ninth owner review.
