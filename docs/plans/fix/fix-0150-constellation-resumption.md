# FIX-0150: Resume a Session path at the relevant question

## Metadata

- ID: `fix-0150`
- Status: `complete`
- Run: [RUN-282](../run/run-20261227-282-constellation-resumption.md)
- Attempt: 1
- Feature: [FEAT-0202](../feature/feat-0202-constellation-resumption.md)
- Spec: [SPEC-0202](../spec/spec-0202-constellation-resumption.md)
- Execution Profile: fullstack-product
- Surface Lane: `contract`, `backend`, `frontend`, `integration`, `docs`
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Reproduced problems and checks

| Break in the journey | Repair | Counterexample |
| --- | --- | --- |
| A task was mentioned only between setup and closing messages. | Sample bounded interior requests. Keep the matching local question on each side of the link. | A clipped name, fenced example, ignored alternative, wrapper or assistant response cannot supply the same shortcut. |
| A generic invoice title repeated a question about a different ticket. Two distinct title tickets also hid a valid shared ticket inside both Sessions. | Carry the question's ticket constraint into the repeated title and check actual question pairs before rejecting different title keys. | The repeated template is rejected. Both matching middle requests are located when a third ticket really is shared. |
| The reader could follow unrelated work through one shared Session. That false detour could also suppress a direct link. | Retain the two local matches but report which turns lack continuity. Use the same rule in shortcut removal, both traversal directions and path comparison. | A request combining the two tasks allows the join. An explicit handoff locates its own request. A polite preamble before an exclusion keeps the affirmative handoff. |
| Choosing a date lost the question selected by the route. Choosing the shared Session from a neighbor could highlight the other task. | Retain an unambiguous approach and separate unrelated arrivals and exits in the inspector and Focus path. | A direct visit still shows all links. At an ambiguous date no question is guessed. |
| A failed jump past the first page lost the requested position on Retry. A sticky toolbar could obscure the reader's return link. | Preserve the pending jump and pause background paging on error. Leave clearance above the return link. Keep the inspector actions together below the metadata. | Fail the first request for message 51, retry, read it and follow the visible backlink. The other arm opens message 1 in the same Session. |
| In a short conversation both links reached the right message, but Questions marked the last one. The first stacked question could scroll under the search field. | Use the same selection for an incoming link, a click and Retry. Keep the outline still under reduced motion and leave room above the stacked links. | In a six-question view, choose question 3 or 4 instead of the last. Select the first question, then verify that scrolling after a deep jump releases the previous choice. |

The [evaluation](../evaluation/eval-0198-constellation-resumption.md) records the remaining misses and why a proposed extra linking rule was discarded.
