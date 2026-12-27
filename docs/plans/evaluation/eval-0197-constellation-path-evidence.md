# EVAL-0197: Constellation Path Evidence

## Metadata

- ID: `eval-0197`
- Status: `complete`
- Evaluator Type: `contract`, `functional`, `design`, `ux-heuristic`
- Result: `PASS`
- Run: [RUN-281](../run/run-20261227-281-constellation-path-evidence.md)
- Attempt: 1
- Feature: [FEAT-0201](../feature/feat-0201-constellation-path-evidence.md)
- Spec: [SPEC-0201](../spec/spec-0201-constellation-path-evidence.md)
- Execution Profile: fullstack-product
- Surface Lane: `contract`, `backend`, `frontend`, `integration`, `docs`
- Evidence Coverage: `complete`
- Created: `2026-12-27`

## Does the path lead to the right place?

The [repairs](../fix/fix-0149-constellation-path-evidence.md) remove specific
misleading links and recover some named work. The blinded pair comparison
showed no overall improvement. Recovering old branches from a changed title
and a paraphrased follow-up remains unreliable. A path is useful for finding
candidates whose reasons and original messages can be checked. It cannot
establish that this is the right place to continue.

Start from the January split in a synthetic store project. Follow each arm,
compare the common destination and open an original conversation. The
browser recovered the correct occurrence on return. In a separate case,
a cart task appeared before an unrelated billing discussion because the
two titles had common request wording and branch prefixes. After filtering,
only the July billing conversation remained. The earlier clipped branch
matched the complete name at the same position in its request. Expanding
the reason showed the verification and the basis for order separately.
The hidden suffix did not become public evidence.

## Measurement

The primary replayed the entry and revised matchers on the same synthetic
inputs. Folder size, branch, user messages, titles and chronological order
were fixed per case. The selected rule does not require an index. For
a second comparison, the local native encoder read only synthetic blocks
using the existing 512-dimensional profile. The replay supplied up to four
distinct blocks per Session. This tests scoring with indexed evidence.
It does not reproduce publication, cache invalidation or real traffic.

| Synthetic observation | Entry | Revised |
| --- | ---: | ---: |
| Known development cases, false links among 22 negatives | 16 | 1 |
| Same development cases, misses among 20 positives | 2 | 0 |
| Token, clipping and location checks passed, out of 20 | 7 | 20 |
| Repeated issue templates and literal controls passed, out of 201 | 97 | 198 |
| Expanded parser regressions passed, out of 21 | 15 | 21 |
| Separate definite pairs correct, out of 52 | 23 | 23 |
| Correct continuations found in 24 confusable triples, with passages | 8 | 8 |
| Distractors linked in those triples | 16 | 16 |

The 201 cases repeat six probes across 32 variations plus nine controls.
Bare numbered text and color-like values still caused three errors. These
and the parser examples are diagnostics. In the separate English and
Korean pair panel, four of 56 pairs were ambiguous. Both versions found
11 of 26 positive pairs and linked 14 of 26 negatives, with or without
passages. In the triple panel with passages, four origins linked only to
the right option, twelve only to the distractor, four to both and four to
neither. The choice of similarly worded alternatives deliberately tests
a difficult case. The samples do not estimate their incidence.

A separate capacity check put the two occurrences of each issue far apart.
One title used an issue URL and the other a feature branch. A third group
repeated the wording with different numbers. In a folder of 2,400 Sessions
the entry matcher recovered none of the 800 intended pairs. The revised
one recovered all 800 and added no extras. Removing the issue and keeping
only branch and routine wording gave zero links in both runs. This result
applies specifically to explicit, distinctive IDs.

### Going beyond pair matching

[Twenty-two synthetic histories](../../../crates/core/tests/fixtures/constellation-paths.json)
contain 181 Sessions, 110 expected direct links, 43 optional links and
35 intended destinations. Each history has an origin. An optional shortcut
can support a route but earns no direct hit. A destination must be a
terminal of the actual graph and reachable by at least one path using
only direct or optional links. The last column counts other reported
terminals, including intended destinations reached only through errors.

| Method | Direct hits | Extra links | Valid ends | Other ends |
| --- | ---: | ---: | ---: | ---: |
| Next Session on the same named branch | 24 | 77 | 1 | 20 |
| Entry without passages | 25 | 25 | 4 | 10 |
| Revised without passages | 26 | 27 | 4 | 11 |
| Entry with passages | 26 | 25 | 4 | 11 |
| Revised with passages | 27 | 27 | 4 | 12 |

Neither version recovered every arm of a split in this panel. With passages
the first ten histories went from 13 to 14 direct hits and 14 to 15 extra
links. The next twelve stayed at 13 hits and went from 11 to 12 extras.
Two intended destinations in the combined panel were reachable only by
incorrect paths in each version. More links or more reached destinations
alone would overstate the result.

Run the [native replay](../../../crates/core/tests/native_constellation_paths.rs)
with `cargo +1.90.0 test --locked -p localbrain-core --test native_constellation_paths -- --nocapture`.
It reads the same histories through the real projection with in-memory
SQLite, synthetic folders, monthly dates and no search index. It checks
against the same-branch baseline on both errors and recovery and prints
the counts. A separate case checks that one correct route suffices when
a bad shortcut reaches the same end. The native replay is now regression
evidence. Use new, unseen histories for future claims of generalization.

## What was kept and rejected

- Retain project-local frequency filters, fixed sampling and the 32
  nomination budget. Repeating the two-sided competition case with 31
  and 32 rivals exposed a nomination error before scoring even ran.
  Explicit unique resume requests bypass that budget. No branch, time,
  sign-bucket collision or repeated instruction qualifies by itself.
- Use concrete names and rarer title words first. An independently
  verified cut-off name contributes one context match. The inspector
  does not duplicate it as an additional context term. Similar
  nonidentical passages with just one context match can use spare
  capacity after ordinary routes. Keep the existing similarity threshold.
- Adding more lexical shortcuts did not preserve endpoint precision.
  A relative passage rule tested against the second group of twelve
  histories recovered five more valid ends but also added seven other
  ends compared with the revised lexical baseline. This failed the
  advance criterion. Requiring reciprocal support, multiple independent
  blocks or within-Session agreement did not establish a robust gain.
  No additional threshold or control was selected from these panels.
- A local split-history check compared disjoint early and late requests
  after changing titles and scrambling relative time, with and without
  branch names and passages. Recovery improved with passages and dropped
  with both branch and index unavailable. The underlying stored vectors
  can include the original title. Two halves of one conversation are an
  imperfect proxy and other conversations may also be valid continuations.
  A masked title-only review was inconclusive. Changes in the number
  of visible links do not establish correctness.
- [Hard negatives in link prediction](https://papers.neurips.cc/paper_files/paper/2023/file/0be50b4590f1c5fdf4c8feddd63c4f67-Paper-Datasets_and_Benchmarks.pdf)
  informed the distractor design. [Document frequency](https://nlp.stanford.edu/IR-book/html/htmledition/inverse-document-frequency-1.html)
  informed the clue ordering. [Margin-based similarity](https://aclanthology.org/P19-1309/)
  motivated the rejected comparison. These sources offer methods.
  The outcomes above come from local checks.

## Interaction and delivery

The [select-only combobox example](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/examples/combobox-select-only/)
informed the keyboard checks. The committed option stays checked while
the active option moves. Pin, Move group and Elastic use the same button.
The menu opens four CSS pixels below it with the chevron inset. Adjust
uses the same behavior for depth axis, arrows and input device. The pane
provides space below the trigger and a short list scrolls internally.

Chrome passed 157 navigation and interaction checks and a separate 94
checks at ten sizes, including 320×568 and 568×320, light and dark,
reduced motion, keyboard, simulated touch, visible final options, Escape,
comparison, original return, project visibility, Shift-drag, movement,
reset and undo. With a nonpersistent macOS WebKit view, programmatic
clicks and key events passed 15 checks at each of 1440×900, 390×844 and
568×320. The offline comparison passed 74 checks including combined
zoom, separate notes, local persistence, copy fallback and no network
requests. These checks do not establish assistive technology support,
physical touch behavior, subjective preference or a person's success at
resuming a project.

### Checks on the delivered version

The locked Rust workspace run passed 469 tests with seven ignored by
default. All 26 Constellation Node checks and 51 Python 3.14 tests passed.
The Python HTTP and SQLite tests reported resource warnings. Scoped Rust
formatting, JavaScript syntax, the plan catalog, whitespace and repository
privacy checks passed. The local checkout launcher ran against an isolated
database and passed seven scenario checks, including Focus path, evidence
expansion and return. Both the entry and revised versions used the same
synthetic data in the visual comparison.

With the owner's permission, the primary restarted the foreground launcher
once in the same terminal and with the same arguments. The process mapped
the verified binary. Twelve served Constellation files matched the checkout.
The map opened while the search index was preparing. The initial wait
expired before publication. A subsequent check observed ready and verified
the visible graph against a separate replay using the same implementation,
including directions and evidence. Explicit handoffs and pairs supported
by two exclusive references remained available. Project choices matched.
The settings response includes changing sync and model status and its
whole-response digest differed. The settings, sources and relevance
files all predated the task. No settings write was made.

In the running reader, the mode menu began 4 CSS pixels below the button
with a 12-pixel inset. Escape kept its selection. Searching, selecting
a conversation and using Focus path showed the expected single previous
conversation and its verified prefix. This pass covers the specified
repairs and investigation. Broader gains in resumption remain unproven.

## Independence and review limits

The primary kept scope, selection, implementation, integration, evaluation
and restart authority. Six fresh research assignments covered the method,
the pair panel, a challenge to its interpretation, two disjoint sets of
project histories and the final triples. The designers had bounded product
instructions without candidate code or prior answers. The methods worker
saw the entry implementation. The interpretation challenge saw the pair
material. Their labels express synthetic intent. They are independent of
the proposed output and share a model family, task framing and local
environment. No private session content was delegated.

The first pair run followed the lexical freeze. The two history panels
were opened after fixing the lexical and relative alternatives respectively.
They became exploratory once inspected. The final triples were prepared
separately from the earlier examples and scored after fixing the decision
on passage support. Replays after parser fixes do not make previously
seen cases blind again. More rules learned from the same panels would
not resolve the uncertainty. Fresh project histories with independently
known branch outcomes would distinguish real recovery from extra edges.

A fresh read-only code challenge found silent loss of a clipped URL,
case leakage from ignored text and multi-key ambiguity. An informed
follow-up on the repair identified duplicate keys near the term bound
and URL splitting at a tracking identifier. The primary reproduced and
fixed both, then checked the final delta and native replay directly.
The reviewer inspected frozen material without running code. The
read-only constraint was instructional. The last two fixes and replay
have primary review only.

The parent commit was `9ecc8b86f40ae19d0547aba3a69cf8e301f93483`,
with earlier Constellation changes already in the worktree. These are
SHA-256 inventories of tracked and nonignored content before closing
the planning records.

| Point | Files | Manifest SHA-256 |
| --- | ---: | --- |
| Entry | 2,087 | `d5ca6fe53ae055a3ecc69a10767ef4c1465210fbc8c7709e95656e186a744910` |
| Static discovery | 2,091 | `5ac8de249e8eb013e821d9db98b186194ef9ce60d4e7915524afa64be6ae884c` |
| Informed follow-up | 2,091 | `1010e97a78fc0a35085fe3950453ccdf3ef5dde3f6e767075cc64f2a7e49b538` |
| Final product code | 2,091 | `6d885f36d27fb97cdf5e4d6006a7f80f328394d9d5595053ead8fa735556e3d0` |
| With native replay and fix log | 2,094 | `3c7e6337bceeeffb16add79ee027cbb48ab06065d861c6a7a1dc1280bc29a50e` |

Both code challenges returned within the eight- and four-minute planning
checkpoints. Seven concurrent slots were available. The environment
deadline was 2026-12-28 05:14:34 UTC. Hidden quotas were unobserved.
The primary resolved each reproduction within the same attempt.
