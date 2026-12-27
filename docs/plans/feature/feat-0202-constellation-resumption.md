# FEAT-0202: Resume a Session path at the relevant question

## Metadata
- ID: `feat-0202`
- Status: `passed`
- Type: `product`
- Parent PRD: [PRD-0033](../prd/prd-0033-session-constellation.md)
- Surface: `fullstack`
- Execution Profile: `fullstack-product`
- Surface Lanes: `contract`, `backend`, `frontend`, `integration`, `docs`
- Required Evaluators: `contract`, `design`, `functional`, `ux-heuristic`
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Approved follow-up

After reviewing what the graph infers and stores, the owner asked to
implement and verify recovery of work mentioned inside a conversation
and exploration of a place to resume on each arm of a split. Keep these
automatic. People can check a suggestion by reading the original.

## Acceptance

- Find specific shared work even when it occurs away from the opening
  and closing requests. Distinguish a changed title from an unrelated
  task using the same language. Exercise missed links, false links and
  the destinations reached along each arm on separate histories.
- Keep the context of a path at a multi-topic Session. Make the relevant
  original question reachable when the evidence supports a location.
  Preserve ordinary Session access and the reader's return to the split.
- Keep regular Sessions in one launch folder, inferred directions,
  project choices, Space controls and bounded local reads. No new model,
  relationship store, original text in graph evidence, organization
  changes, user tuning, or claim that a task is finished.

The primary owns contract and producer validation before accepting the
reader, then integrated browser checks and documentation. See the
[spec](../spec/spec-0202-constellation-resumption.md) and
[run](../run/run-20261227-282-constellation-resumption.md).

## Result

The chosen route can open the relevant original question, including
different questions in a shared Session. The [evaluation](../evaluation/eval-0198-constellation-resumption.md)
covers the reader, index availability, separate histories and wrong
turns. Many long paths still stop early or have no suggested continuation.
