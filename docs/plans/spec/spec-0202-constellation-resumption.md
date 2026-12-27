# SPEC-0202: Resume a Session path at the relevant question

## Metadata
- ID: `spec-0202`
- Status: `approved`
- Parent Feature: [FEAT-0202](../feature/feat-0202-constellation-resumption.md)
- Run: [RUN-282](../run/run-20261227-282-constellation-resumption.md)
- Attempt: 1
- Parent PRD: [PRD-0033](../prd/prd-0033-session-constellation.md)
- Surface: `fullstack`
- Execution Profile: `fullstack-product`
- Surface Lanes: `contract`, `backend`, `frontend`, `integration`, `docs`
- Required Evaluators: `contract`, `design`, `functional`, `ux-heuristic`
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Lane order and checks

1. Contract and backend. In the core Session reader, bound the user
   questions inspected inside a conversation. Preserve local provenance
   and the optional index gate. Test corroboration, coherent clues, quoted
   or excluded alternatives, changed wording, stale imports and order.
   Carry only safe local question anchors and evidence about continuity
   where available. Retain the read-only API, caps and old-client fallback.
2. Frontend. Use those results in the existing Sessions Constellation
   inspector, Compare and Focus path. Distinguish a switch of task from
   a merge. A link to the original question must use the existing
   Session reader, preserve scope and allow return to the same arm.
   Keep the full conversation reachable without a question anchor.
3. Integration and docs. Check emitted JSON, actual detail navigation,
   narrow and wide layouts, keyboard and return, both themes and the
   original Space controls. Exercise prior tests, controlled cases,
   separate histories and the checkout launcher. Align both application
   guides and owner policies with the delivered behavior.

The primary evaluates contract before integration, then design, function
and interaction. The recorded questions can show a reader what happened.
An automatic match does not establish a decision, outcome or Git ancestry.
