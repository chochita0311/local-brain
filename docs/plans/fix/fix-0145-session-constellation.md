# FIX-0145: Session Constellation

## Metadata

- ID: `fix-0145`
- Status: `complete`
- Run: [RUN-277](../run/run-20261227-277-session-constellation.md)
- Attempt: 1
- Feature: [FEAT-0197](../feature/feat-0197-session-constellation.md)
- Spec: [SPEC-0197](../spec/spec-0197-session-constellation.md)
- Execution Profile: fullstack-product
- Surface Lane: `core`, `web`
- Created: `2026-12-27`
- Updated: `2026-12-27`

## Findings and repairs

[EVAL-0193](../evaluation/eval-0193-session-constellation.md) covers the
contract, behavior and interface checks. Each row below is a supported
implementation bug in an intermediate build. The original Chart had no
equivalent inferred edges or paged inspector. The owner authorized the
change of presentation. These repairs keep the original feature boundary.

| Severity | Witness and impact | Repair and discriminating check |
| --- | --- | --- |
| High | Removing messages while retaining usage leaves the import time unchanged. A warm read could still connect the Session through old vectors. | Include event existence in current eligibility and cache identity. The native search fixture retains usage, clears events and loses the indexed evidence. |
| Medium | A redundant edge spent the third outgoing slot before removal. A five-Session split lost a genuine continuation. | Check stronger or equal two-hop paths before capacity. Core, HTTP and Node now preserve the three distinct tips. |
| Medium | Two Claude histories containing only assistant output shared the fallback folder title and gained a spurious edge. | Suppress folder, source stem and external ID fallback titles. Import through the real Claude parser and verify zero links. |
| Medium | A positive handoff to A also admitted the rejected B in `Resume A instead of B`. | Inspect the affirmative clause. Cover Korean `B 말고 A` and retain both IDs when both are explicitly requested. |
| Medium | A saved Chart URL combined with setup opened a second modal over onboarding. | Defer to the setup marker. Browser checks cover normal and failed setup loading without a graph request. |
| Medium | A result past row 50 vanished on inspector Back. After that repair, reopening still reset the batch. | Return to the originating row and save the visible batch by row and offset before the native dialog hides. Row 56 remained visible after reopening. Row 93 kept the same position after reload as well. |
| Low | The clause fix missed A in `Instead of resuming B, resume A`. | Parse the positive clause after the comma and keep the reverse-order and rejection controls. |

The browser checks also exposed an extra Escape dismissal, camera loss
during preference migration, underlying list scroll loss on an explicit
detail return, and overflow for long labels. The menu now consumes Escape,
the modal keeps navigation state separate from filter writes, and list
return restores its original position. Long labels wrap within 320px.
A crowded path reserves bright halos for the current decision.

## Verification and route

The primary reproduced the defects with isolated fixtures and reran the
affected checks. The reviewer compared the changed inputs against the earlier
frozen versions. The session index, ordinary search consumer, HTTP projection,
inventory tabs, initial setup, browser history and text-only route are covered
in EVAL-0193. No schema, ingestion behavior or external service changed.
The route was `re-evaluate`. No finding above remains open.
