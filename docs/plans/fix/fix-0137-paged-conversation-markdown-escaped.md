# FIX-0137: Paged Conversation Markdown Escaped

## Metadata

- ID: `fix-0137`
- Status: `complete`
- Run: [RUN-18](../run/run-20260717-18-conversation-focused-session-details.md)
- Attempt: owner-reported regression of [FIX-0135](fix-0135-session-conversation-paging.md)
- Feature: [FEAT-0018](../feature/feat-0018-conversation-focused-session-details.md)
- Spec: [SPEC-0018](../spec/spec-0018-conversation-focused-session-details.md)
- Execution Profile: `fullstack-product`
- Surface Lane: Session detail conversation paging
- Created: `2026-12-02`
- Updated: `2026-12-02`

## Input Reports

The owner saw raw tags such as `<p><strong>…` instead of formatted text in a long
Codex Session and a long Claude Session, at messages past the first page, and asked
whether something had changed from the original.

## Fix Scope And Cause

FIX-0135 added `GET /sessions/{id}/conversation`, which renders the paged messages
through the `_conversation_page.html` partial. The template host marks rendered
Markdown as trusted HTML only for allowlisted template paths, and the partial was not
on that list, so every message after the first 40 had its rendered HTML escaped.
Message conversion is per message, so paging itself did not change how a message was
parsed. FIX-0135's HTTP test checked that message text was escaped but not that the
Markdown rendered as HTML, and its browser checks counted loaded messages without
reading their bodies.

## Changes Applied

- `apps/api/src/templates.rs` trusts `/events/*/rendered_body` for
  `_conversation_page.html`, the same path and renderer output as the Session page.
- The HTTP test now requires the paged message to contain `<strong>`, no escaped
  `<p>`, and the same message body HTML as the Session page.

## Verification

- Negative control: without the allowlist entry the new assertion fails; with it the
  HTTP suite passes (20 tests).
- Isolated server, synthetic 420-message Session: the 40 paged messages after the
  first page contain bold, lists and code blocks with no escaped tags; in a browser,
  messages loaded by scrolling (200), a question jump (341) and a `#event-` link (281)
  all render Markdown with no escaped tags.
- The owner's server shows the fix after `lb` is restarted.
