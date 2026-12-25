# FIX-0141: Codex Image Attachment Envelopes

## Metadata

- ID: `fix-0141`
- Status: `complete`
- Run: [RUN-48](../run/run-20260720-48-session-markdown-conversation-reading.md)
- Attempt: owner-reported follow-up from the readability review
- Feature: [FEAT-0043](../feature/feat-0043-session-markdown-conversation-reading.md)
- Spec: [SPEC-0043](../spec/spec-0043-session-markdown-conversation-reading.md)
- Execution Profile: `backend-product`
- Surface Lane: Codex conversation projection
- Created: `2026-12-02`
- Updated: `2026-12-02`

## Input Reports

The owner's screenshots of a Codex Session (2026-12-02) showed a user message
opening with `<image name=[Image #1] path="…">` and `</image>` as text, and the
question list used that tag as the question's first line.

## Fix Scope And Cause

- Codex wraps each attached image in three user content items: an open tag
  (`<image name=[Image #1] path="…">`), the `input_image` data and `</image>`.
  The parser read every `input_text` item as message text, so the tags became the
  message's opening lines, its question-list label and, for a Session that starts
  with an image, its title.
- Older rollouts that also mirror the typed text in a `user_message` event showed
  such a message twice, because the response text with the tags never matched the
  event's typed text.
- The owner's newest rollouts held this shape in 9 files.

## Changes Applied

- Codex parser: an open tag followed by its `input_image` items and `</image>` is
  an attachment, not text. The message keeps the typed text, which already holds
  the `[Image #N]` placeholders, matching Codex's own `user_message` event; a
  message that is only attachments keeps one paragraph per image with its name and
  file name. An open tag without its closing item stays text. Codex Session
  revision 16 → 17, so readable originals are parsed again at the next Sync.
- Session ingestion policy describes the rule.

## Verification

- Parser test: typed text with an image keeps only the text, an image-only message
  keeps `[Image #2] screen 2.png` labels, an unclosed tag stays text, and a
  mirrored message appears once. With the change disabled the test fails and shows
  the duplicated mirrored message.
- Frozen parser fixtures still match.
- Limits: the image data is not stored or shown; Sessions whose originals are gone
  keep their stored text until the original returns.
