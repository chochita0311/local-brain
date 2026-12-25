# FIX-0140: Web Address Autolinks

## Metadata

- ID: `fix-0140`
- Status: `complete`
- Run: [RUN-43](../run/run-20260719-43-shared-markdown-rendering-and-safety-contract.md)
- Attempt: owner-approved renderer contract change
- Feature: [FEAT-0038](../feature/feat-0038-shared-markdown-rendering-and-safety-contract.md)
- Spec: [SPEC-0038](../spec/spec-0038-shared-markdown-rendering-and-safety-contract.md)
- Execution Profile: `backend-product`
- Surface Lane: Shared Markdown renderer
- Created: `2026-12-02`
- Updated: `2026-12-02`

## Input Reports

The `/research-sadr` review of Session rendering found that bare web addresses
stayed plain text, unlike GFM, GitHub and transcript viewers; the renderer had
disabled GFM literal autolinks. The owner asked to apply common best practice
(2026-12-02).

## Fix Scope And Cause

`markdown/parser.rs` turned off `gfm_autolink_literal`. Messages carry many bare
addresses (8,680 in the owner's messages), which then needed copying by hand.

## Changes Applied

- GFM literal autolinks are on: `http://`, `https://` and `www.` addresses become
  the renderer's existing external links (`noopener`, never fetched), with GFM's
  trailing punctuation and parenthesis rules.
- GFM also links bare e-mail and XMPP addresses; those stay prose, since the
  renderer admits only web links.
- Paths such as `file:///…`, code and Markdown link syntax are unchanged. As in GFM,
  letters attached after an address belong to it (14 of the owner's 8,680
  addresses have a Korean particle attached).

## Verification

- Rendering contract test: addresses, trailing period, parentheses and `www.` link;
  a file path, code, an e-mail and an XMPP address stay prose. Negative control:
  the test fails with autolinks disabled. Existing rendering tests pass.
