# FIX-0135: Session Conversation Paging

## Metadata

- ID: `fix-0135`
- Status: `complete`
- Run: [RUN-18](../run/run-20260717-18-conversation-focused-session-details.md)
- Attempt: owner-reported follow-up
- Feature: [FEAT-0018](../feature/feat-0018-conversation-focused-session-details.md)
- Spec: [SPEC-0018](../spec/spec-0018-conversation-focused-session-details.md)
- Execution Profile: `fullstack-product`
- Surface Lane: Session detail route, reader template and script
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Input Reports

The owner found that opening a long Session felt slow and asked whether the reader
could open the top first and fetch the rest, like infinite scroll.

## Fix Scope And Cause

Measured read-only on the owner's server: a 420-message Session (42 questions)
answered in 0.36s with 0.58MB of HTML, but the browser painted first at 0.67s with
7,743 DOM nodes and a 92,093px page, because every message was rendered and laid out
before the first paint. The 10MB `NotoSansKR-wght.ttf` is a separate first-visit cost
and is not changed here.

## Changes Applied

- The detail route renders the first 40 messages and the complete question list.
- `GET /sessions/{id}/conversation?offset=N[&until=<event id>]` returns the next 40
  messages as the same message HTML, extended through `until` when given, with a
  continuation marker while more remain. The path is allowed by the desktop boundary
  and documented in the API description.
- The reader fetches the next page when the marker nears view, formats its times,
  lets arriving messages settle in, and shows a retry action on failure. A question
  or `#event-` link that is not loaded loads through its message, then enough after it
  to place it under the header; nearby targets scroll smoothly, far ones jump, and the
  located message is outlined briefly.
- Sessions policy, the Session reading companion and the app guides describe it.

## Verification

- Synthetic 420-message Session on the isolated server: first paint 88ms with 1,895
  DOM nodes and a 10,574px page; scrolling loaded 280 messages after six scrolls;
  question 200 (not loaded) and a `#event-` link to question 150 both landed at 96px
  under the header, with the question marked current; no console errors.
- The first jump check landed at 663px because the target ended the loaded page; the
  reader now loads what follows before scrolling.
- HTTP test: the page route renders a message, escapes script text and rejects a bad
  offset with 422.
- Limit: browser find covers loaded messages only.
