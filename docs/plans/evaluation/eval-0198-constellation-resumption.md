# EVAL-0198: Resume a Session path at the relevant question

## Metadata

- ID: `eval-0198`
- Status: `complete`
- Evaluator Type: `contract`, `functional`, `design`, `ux-heuristic`
- Result: `PASS`
- Run: [RUN-282](../run/run-20261227-282-constellation-resumption.md)
- Attempt: 1
- Feature: [FEAT-0202](../feature/feat-0202-constellation-resumption.md)
- Spec: [SPEC-0202](../spec/spec-0202-constellation-resumption.md)
- Execution Profile: fullstack-product
- Surface Lane: `contract`, `backend`, `frontend`, `integration`, `docs`
- Evidence Coverage: `complete`
- Created: `2026-12-27`

## What passed

The reader finds specific work inside a discussion, keeps the question
associated with the chosen arm and opens the original message. A person
can inspect two separate tasks in one conversation without treating them
as successive steps. The graph computes local estimates on demand. It
does not add messages, persist relationships or require manual tuning.

The result covers this bounded behavior. **Long paths remain unreliable.**
In the final 16 synthetic histories with a local index, 6 of 33 intended
destinations had at least one supported route ending there. Only 4 of
36 expected first-step and destination combinations were recovered
together. At every multi-arm origin, the graph missed at least one
expected combination.
Use the original conversation and branch inventory when the map stops.

## How the paths were checked

The 2026-12-27 replay compared the reader after
[RUN-281](../run/run-20261227-281-constellation-path-evidence.md) with
the version selected in RUN-282. Both used the same chronological,
synthetic primary work Sessions in separate launch folders. Both included
uncommitted Constellation changes on top of `9ecc8b8`. That commit alone
still displayed Chart. Each author specified an origin, immediate continuations,
acceptable secondary links and destinations before seeing results.
Count each directed pair once. A secondary link can support a path
without earning credit for a direct hit. An extra link falls outside
both sets. A missed direct hit is the direct total less the hits.

Walk each arm from the origin. Keep incompatible turns excluded. A correct
end must be an intended destination with at least one supported route
ending there. It still counts if an incorrect route also ends there.
The reader shows one shortest route per arm to each end, so that route
can differ from the one that earned credit. A partial
route stops early while every link is allowed. An unsupported end needs
an extra link on every route to it. Reaching nothing earns no credit.
An exact arm requires both the intended first step and its destination
on a supported path. A shared destination counts once in the end column
and can count on several arms. Replayed the projections through the
actual browser traversal functions as a separate check on the selected
shortest route, visible stops and shared destinations.

The two conditions use the ordinary unindexed reader and a separate
publication of the same synthetic messages through the existing local
512-dimensional embedding profile. Preparation was a fixture operation.
No graph request invoked an encoder. Each cell gives entry → chosen.

| Synthetic histories | Index | Direct hits | Extra links | Correct ends | Partial | Unsupported | Exact arms |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 22 existing | Off | 26 → 29 / 110 | 27 → 24 | 4 → 4 / 35 | 2 → 2 | 9 → 9 | 3 → 4 / 44 |
| 22 existing | On | 27 → 47 / 110 | 27 → 19 | 4 → 12 / 35 | 3 → 5 | 9 → 8 | 3 → 10 / 44 |
| 14 initial | Off | 19 → 19 / 90 | 3 → 2 | 4 → 4 / 16 | 1 → 1 | 1 → 0 | 0 → 0 / 24 |
| 14 initial | On | 20 → 37 / 90 | 3 → 5 | 4 → 7 / 16 | 1 → 4 | 1 → 1 | 0 → 1 / 24 |
| 14 second | Off | 16 → 15 / 80 | 9 → 8 | 0 → 0 / 20 | 0 → 0 | 2 → 1 | 0 → 0 / 23 |
| 14 second | On | 17 → 33 / 80 | 9 → 8 | 0 → 2 / 20 | 0 → 0 | 2 → 1 | 0 → 2 / 23 |
| 16 final | Off | 11 → 12 / 78 | 9 → 9 | 2 → 2 / 33 | 4 → 4 | 4 → 4 | 2 → 2 / 36 |
| 16 final | On | 12 → 32 / 78 | 9 → 9 | 2 → 6 / 33 | 4 → 10 | 4 → 4 | 2 → 4 / 36 |

The location of a wrong turn matters. In the final indexed panel,
at the designated starting Sessions, the number of correct first
steps rose from 8 to 14 of 34. The number of extra links at those
starts also rose from four to five, even though the total number
of extra links stayed at nine. Readers can face a wrong choice
before looking at a single longer path.

The 66 histories comprise 562 Sessions and 1,209 user messages. Across
the mixed development and evaluation set with passages, the graph found
149 of 358 direct links, 27 of 104 ends and 17 of 127 exact arms. Of
216 displayed links, 41 were extra and 182 had at least one local
question shortcut. Without passages the graph found 75 direct links,
10 ends and six exact arms. The unindexed end count did not improve.
These are fixture counts. They cannot estimate accuracy on personal
projects, actual interruptions or similar-sounding tasks in general.

## Choice of evidence

The first replay after allowing interior turns contained too many
spurious combinations. Require clues to occur in the same request or
form distinct, corroborating pairs. A generic title cannot override
conflicting keys. With an index, compare individual user questions
against earlier and later candidate Sessions. Check that a distinctive
term and two-way preference support the same work. Keep alternatives
with ties out of that rule. A candidate that wins against one alternative
may still be irrelevant.

The first new panel exposed a lack of progress on exact arms. It then
became development data. Freeze the revised reader before opening the
second new panel. Many missed first steps shared clues with more than
two Sessions. Trials widening literal and phrase matches added false
routes. Another candidate used an existing downstream link to support
an earlier request through one shared middle question. It raised
correct ends from 21 to 27 on the first 50 histories. On the untouched
final 16 it left correct ends at six and raised unsupported ends from
four to five. Discard that candidate and verify the previous producer
byte for byte. The second panel informed this decision. A comparison
used for selection cannot be treated as a future blind test.

Fresh research contexts authored the three additional panels without
the matcher or its results. The same author supplied each panel's
examples and labels. Another context contributed independent task-switch
counterexamples. A separate reviewer inspected a frozen implementation
and traced conflicting and shared tickets, exclusions, two-way path
partitioning, dates and paging. The primary reproduced and resolved
the issues in [FIX-0150](../fix/fix-0150-constellation-resumption.md).
The final code, integration and decisions received primary review.

## Does the shortcut open a useful question?

Two independent agent readers saw the titles, branches and all 260
original prompts in 40 synthetic pairs. They could select several
relevant questions on each side, or none. Neither saw the shortcuts,
expected routes, matcher or the other's selections. Compare their choices
with the frozen graph only on sides with more than one question and an
actual shortcut. A single link can supply two such positions.

In the final panel, 32 of 48 links had a shortcut with a choice of
questions. Among the 27 allowed links in this subset, both readers
selected 41 of 46 shortcut positions, one reader selected three and
neither selected two. Opening the first question on those same sides
would have covered 36 positions agreed on by both readers. Opening the
last would also have covered 36. Both readers selected all the proposed
positions on 24 of the 27 links. Neither endorsed any of the six
positions on the five extra links.

The other eight pairs were deliberately selected from the first two
new panels for a shortcut beyond both the first and last two messages.
On the six allowed pairs, the readers agreed with five of six such
interior positions. One jumped to the fit of a playback menu when both
readers preferred the specific speed setting. They also questioned
whether creating a group and reassigning its download permissions
continued one task, despite a permitted route in the final panel.
These disagreements show why the original Session stays available.
The readings audit selected shortcuts only. They did not change the
rules or labels and do not measure a person's success at resuming.

## Reproduction and controls

The [native replay](../../../crates/core/tests/native_constellation_paths.rs)
retains the existing 22 histories and the [final 16](../../../crates/core/tests/fixtures/constellation-resumption.json)
for repeated unindexed checks. Reformatting the final set preserved
every JSON field. On that set, taking the next Session on each Git
branch recovers 14 direct links and two correct ends. It also produces
93 extra links and 13 unsupported ends. A branch alone is an unsafe
way to fill the gaps.

For a capacity control, create 2,400 Sessions in one folder. A pair of
groups share 800 unique tickets, and the remaining group uses unrelated
keys. Both readers found all 800 pairs when the keys were in titles.
When the keys were only in the third of five questions, entry found
none and the chosen reader found all 800 with zero extras. Both found
zero links with just generic prompts. One debug run of the interior
case took about 560 ms cold and 157 ms on the same cached scope. These
cases measure explicit identifiers under load, not paraphrases.

## Reader and interaction

The isolated launcher served the 145-Session publication. All Session
rows and 48 links matched the core replay, along with the served assets
and both guides. A controlled search integration test verifies that an
interior passage resolves both original message IDs without returning
their text or making another encoder call. Stale or disabled publications
cannot supply those vectors.

Headless Chrome covered the desktop fixture and the isolated checkout
launcher. In the light interface follow the receipt and reservation arms
into one conversation, open messages 1 and 51 by keyboard, retry a failed
page request and return via app Back or the reader link. Restore the
exact arm, disclosure, focus and scroll position. Check comparison,
project visibility, menus, layout reset and undo, Shift drag and the
text fallback. The dark interface followed separate map and ticket
questions through a shared Korean Session on wide and 390 px screens.
The active neighbors, matching question, source and workspace survived
the trip. The link cleared the fixed toolbar. The three main actions
fit in a row at 390 px.

Checking the visible text alone initially missed a disagreement in
Questions. In a short conversation both routes marked the last question.
The new check failed before the fix. The two routes now mark questions
3 and 4 respectively in a six-question example. A different selection
moves the marker. After retrying a distant jump, the first upward wheel
movement returns it to the question in view. The final desktop run
passed 170 checks. The separate dark browser run passed 18, including
the static outline and matching selection with reduced motion.

The Rust workspace passed 485 tests with seven ignored. Both Node
suites passed 38 tests in total. All 51 Python checks passed after
regenerating the two affected code references in the schema ledger.
There was no schema change. The primary verified the foreground
executable against the isolated build, the seven changed browser assets,
both guides and the read-only response. All question IDs pointed to
user messages in the expected regular Sessions. An independent walk
checked projected paths in both directions and the selected project
subset. Nine live browser checks covered a split, a different task in
the same Session, the matching message and return to the same arm.
These checks do not establish real touch, screen reader output,
semantic accuracy on personal data or a person's decision about where
to resume.
