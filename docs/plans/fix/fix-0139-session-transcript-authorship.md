# FIX-0139: Session Transcript Authorship

## Metadata

- ID: `fix-0139`
- Status: `complete`
- Run: [RUN-48](../run/run-20260720-48-session-markdown-conversation-reading.md)
- Attempt: owner-requested alignment with common transcript practice
- Feature: [FEAT-0043](../feature/feat-0043-session-markdown-conversation-reading.md)
- Spec: [SPEC-0043](../spec/spec-0043-session-markdown-conversation-reading.md)
- Execution Profile: `backend-product`
- Surface Lane: Claude and Codex conversation projection
- Created: `2026-12-02`
- Updated: `2026-12-25`

## Input Reports

The owner asked whether Session parsing follows standard practice for Codex and
Claude Code. A `/research-sadr` review compared the parsers with Codex's rollout
format (OpenAI issues and the `phase` definition), public transcript tools and
format analyses, and read-only aggregates of the owner's data. The owner then asked
to apply the findings with common best practice (2026-12-02).

## Fix Scope And Cause

- Claude: background task notices (`origin.kind` `task-notification`,
  `promptSource` `system`) and other-session messages showed as the person's
  messages, because the parser read `origin` only for local command wrappers.
- Claude: a prompt typed while the agent works exists only as a `queued_command`
  attachment, which the parser skipped; one such prompt was missing in the owner's
  available originals.
- Codex: copied-context subagent rollouts keep the parent's records before
  `subagent_history_start_ordinal`; one owner subsession showed 8 parent messages
  and 114 parent tool events as its own.
- Claude rows stored under revision 8 whose originals Claude Code had already
  deleted (21 Sessions) kept raw command envelopes and outputs (81 messages).
- Codex's parsing otherwise matched practice: mirrored `event_msg` and
  `response_item` messages count once, `phase` marks final answers, reasoning and
  tool records stay hidden, and injected instructions are filtered (0 leaks in
  10,658 owner user messages).

## Changes Applied

- Claude parser: records with `promptSource` `system` or `origin.kind`
  `task-notification`/`peer` are not conversation; a complete
  `task-notification` wrapper without an origin is generated content; human
  `queued_command` prompts join at their own line unless a user record repeats
  them. Claude Session revision 9 → 10.
- Codex parser: records before a subagent boundary are skipped when the record at
  the boundary is the child's own `thread_settings_applied` (several Codex versions
  write a boundary past the end of the file). Codex Session revision 15 → 16.
- Conversation read path: Claude rows stored under an earlier revision are read
  with the current envelope rules; stored rows are unchanged.
- Session ingestion and Sessions policies and the app guides describe the rules.

## Verification

- Parser tests: harness records hidden, a queued prompt kept once, a Codex boundary
  honoured only when valid (past-end and mismatched boundaries skip nothing).
  HTTP test: revision 8 rows read with current rules, current rows unchanged.
  Negative controls: each test fails with its change disabled.
- Owner originals, re-parsed read-only: the active Claude Session lost its 2 task
  notices and gained its 1 queued prompt; among Codex work Sessions only the one
  copied-context subsession changed (messages 12 → 4, tool events 129 → 15);
  33 guardian Sessions are metadata-only and unchanged.
- Limits: Claude Code has no official transcript schema; only 4 Claude originals
  and the 210 newest plain Codex rollouts (0.171–0.172) were available to check.

## Continuity Notes

- `2026-12-25`: the session closeout code review found that a queued prompt was
  hidden whenever any user record in the Session had the same text, so a repeated
  short prompt such as "continue" typed while the agent worked disappeared. It is
  now hidden only when the next user record after it repeats it. Claude Session
  revision 11 → 12, so the next Sync reparses stored Claude Sessions once. The
  parser test now keeps an earlier identical typed prompt and the later queued one.
