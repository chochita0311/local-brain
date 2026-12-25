# FIX-0138: CJK-Friendly Emphasis

## Metadata

- ID: `fix-0138`
- Status: `complete`
- Run: [RUN-43](../run/run-20260719-43-shared-markdown-rendering-and-safety-contract.md)
- Attempt: owner-approved renderer contract change
- Feature: [FEAT-0038](../feature/feat-0038-shared-markdown-rendering-and-safety-contract.md)
- Spec: [SPEC-0038](../spec/spec-0038-shared-markdown-rendering-and-safety-contract.md)
- Execution Profile: `backend-product`
- Surface Lane: Shared Markdown renderer (Sessions, Local Context documents, previews)
- Created: `2026-12-02`
- Updated: `2026-12-02`

## Input Reports

While checking [FIX-0137](fix-0137-paged-conversation-markdown-escaped.md), the owner
saw `**‘초록 화면과 연속 용지’**를` rendered with its asterisks in a Claude Session. The
agent explained that CommonMark, the renderer's contract, rejects this emphasis, and the
owner approved following the CJK-friendly amendment (2026-12-02).

## Fix Scope And Cause

CommonMark 0.31.2 treats a delimiter run between punctuation and a letter as not
flanking on that side, so `’**를` cannot close and `은**‘` cannot open. Agents writing
Korean, Japanese or Chinese often put quotes or brackets just inside the asterisks.
markdown-rs implements CommonMark strictly and has no option for the amendment.

## Changes Applied

- `markdown/parser/cjk_emphasis.rs` runs after the strict parse in both the document
  and inline-note paths. Within one inline container it aligns each text value with its
  source, finds literal `*` and `**` runs the parse left as text, classifies them with the
  amendment's flanking rules (its CJK ranges and P/S punctuation), and pairs them with the
  CommonMark delimiter stack, keeping only pairs the strict rules reject.
- Escaped asterisks, code, link destinations, text with decoded character references,
  runs of three or more asterisks, `_` and `~` keep the strict result.
- The Markdown rendering contract describes the amendment and its limits.

## Verification

- Rendering contract test: Korean, Japanese and Chinese closers and openers, single
  emphasis, a code span inside strong emphasis, link text, a wrapped list item, a block
  quote and an inline note render emphasis; escapes, code, Latin text, a path, an unclosed
  run and `2**3` keep CommonMark. Negative control: without the pass the test fails.
- Owner data, read-only, all 10,874 user and agent messages containing `**`: messages
  showing literal `**` outside code fell from 1,072 to 79 (beside CJK letters, 1,001 to 8).
  The 79 left: 49 with `***`, 19 with an unpaired `**`, 1 with a character reference and
  10 others. No message fell back; rendering took 7.2s both ways (release build).
- An earlier regex estimate of 2,129 affected messages counted patterns the strict parse
  still handles; the renderer measurement above replaces it.
