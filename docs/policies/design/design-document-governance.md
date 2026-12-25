# Design Document Governance

## Purpose

Define ownership, hierarchy, conflict resolution, and update rules for LocalBrain's design documents. Keep creative intent, durable law, reusable evaluation knowledge, and optional active planning separate.

## Governance Model

| Document | Role |
|---|---|
| [Design Constitution](design-constitution.md) and its explicitly linked surface companions | durable design source of truth and implementation contract |
| [Design Evaluation](design-evaluation.md) | reusable visual review checks derived from repeated findings |
| [DESIGN.md](../../../DESIGN.md) | creative source, visual rationale, and source interpretation |
| Design plan, only when explicitly created (for example the [brand direction plan](../../plans/design/session-brand-directions.md)) | active scope, sequencing, unresolved decisions, and implementation deltas; a brand direction plan also keeps owner-reviewed studies and their verbatim decisions |
| [Design System Change History](../../plans/design/design-system-change-history.md) | dated durable-change records; current design law remains in the constitution |

These documents are related but are not peers. Updating one does not require mechanically rewriting the others.

## Source Hierarchy

For implementation and evaluation:

1. [Design Constitution](design-constitution.md) governs durable visual and interaction rules.
2. [Design Evaluation](design-evaluation.md) supplies reusable checks that are narrower than constitution law.
3. [DESIGN.md](../../../DESIGN.md) supplies creative intent and rationale.
4. An explicit design plan may govern active sequencing and unresolved work, but never overrides durable law.

For product compatibility:

- Approved product policies own product scope, terminology, privacy, and user-facing organization.
- Current code and schema are implementation truth for existing routes, entities, validation, and status values.
- The constitution reconciles those constraints into design law; it does not invent product behavior.

If sources conflict:

- The constitution wins for how an approved behavior is presented.
- Product policy wins for intended product behavior and scope.
- Code and schema win when describing what the application actually does; a contract change must be resolved explicitly rather than hidden in styling.
- `DESIGN.md` may motivate a constitution change but does not override it by itself.
- A plan wins only for active order, scope, and open questions.

## Starting-Source Reconciliation

The initial baseline is recoverable from the design outputs:

- Phosphor Desk brand direction is the visual base. Its owner decisions live in the [brand direction plan](../../plans/design/session-brand-directions.md); its studies are local, git-excluded synthetic specimens and are not documentation dependencies. The constitution restates every adopted value, so it can be interpreted without opening a specimen.
- Initial upstream design system (AI) is the stable public alias for the structural source of spacing rhythm, type scale and component cues.
- LocalBrain policies, code, templates, and existing screens provide product and implementation compatibility evidence.
- [DESIGN.md](../../../DESIGN.md) records the creative interpretation and imported/adapted boundary.
- [Design Constitution](design-constitution.md) records the self-contained reconciled system.

Private external file keys and URLs are not documentation dependencies. A source must remain identifiable by its public name, or by a stable public alias when the source is private, together with its scope and contribution, without requiring external access to interpret the constitution.

Canonical documents (the constitution, its surface companions, Design Evaluation and `DESIGN.md`) state only current rules, intent and source roles. Dates, supersession, approval records and change reasons belong to [Design System Change History](../../plans/design/design-system-change-history.md) and the owning plan or PRD.

## Document Ownership

### `DESIGN.md`

Owns:

- creative north star
- tone, atmosphere, and visual rationale
- source-set interpretation
- explanation of what was imported, adapted, or rejected
- composition, color, typography, depth, and motion direction

Does not own:

- enforceable token values
- status mappings
- shell dimensions
- component implementation contracts
- rollout sequencing or screen-local exceptions

Update it when the creative direction or interpretation of a source materially changes.

### `design-constitution.md`

Owns:

- compatibility constraints that shape UI
- primitive and semantic tokens
- layout and responsive law
- status-to-UI mappings
- component and interaction contracts
- accessibility and AI guardrails
- durable screen families

Does not own:

- implementation tasks or migration notes
- unresolved experiments
- build order
- one-off visual polish

Update it before or with any durable system change. The constitution and its
explicitly linked `surfaces/` companions form the complete design contract;
surface companions own detailed screen rules, while the constitution owns common
tokens, component/family law and their discovery map. Neither depends on Figma,
`DESIGN.md`, or a plan to define current rules. A companion cannot override common
law; an intentional exception must be reconciled in the constitution first.

### `design-evaluation.md`

Owns:

- reusable review checks
- repeated containment, continuity, typography, alignment, and viewport cautions
- classification guidance for recurring visual failures

Does not own:

- broad design law already covered by the constitution
- one-off evaluation findings
- implementation sequence

Promote an evaluation rule into the constitution only when it becomes a product-wide constraint rather than a reusable review caution.

### Optional Design Plan

A design plan exists only when explicitly requested. It may own active scope, sequence, current implementation deltas, risks, and unresolved choices. It never duplicates token tables or changes durable rules by implication.

## Rule Promotion

When new visual input or implementation evidence appears:

1. Classify it as creative intent, durable rule, evaluation learning, active work, or product behavior.
2. Check product policy and code when the change touches entities, states, validation, navigation, privacy, or available actions.
3. Update `DESIGN.md` when the creative interpretation changes.
4. Promote a rule into the constitution only when it is reusable across more than one component, state, or fundamental screen family.
5. Add a review check to Design Evaluation when the lesson is repeatable but narrower than product-wide law.
6. Keep local polish and implementation sequence out of durable policy.
7. Record the durable change in [Design System Change History](../../plans/design/design-system-change-history.md#design-system-version-history).

## Evaluation Rules

A constitution change passes only when:

- every rule is durable and self-contained
- source roles and reconciliation are recoverable from the files
- backend and derived UI states map to visible semantic families
- component rules use semantic roles without direct primitive or raw values
- responsive transformations preserve navigation, action access, and content containment
- several screens can be extended without inventing new color, spacing, radius, motion, or screen logic

A constitution change fails when:

- it contains tasks, sequencing, migration language, or unresolved uncertainty
- creative input is treated as implementation law
- product behavior or state values are invented without code or policy support
- source provenance disappears with the removal of private identifiers
- document ownership is ambiguous

## Drift Prevention

- Do not restyle the persistent shell as a side effect of one screen change.
- Do not add raw design values or private breakpoints in component CSS.
- Do not let a new route create a new visual family without checking the durable screen families.
- Do not silently preserve ad hoc implementation values when the constitution normalizes them into a stable scale.
- Do not weaken provenance, validation, error, or availability cues for visual simplicity.
- Do not create a design plan or production workflow as part of `init-design` unless explicitly requested.

## Practical Summary

- [DESIGN.md](../../../DESIGN.md) explains why the product should feel this way.
- [Design Constitution](design-constitution.md) defines what implementation and evaluation must obey.
- [Design Evaluation](design-evaluation.md) preserves recurring checks that should be applied again.
- A design plan, if explicitly created, describes what is changing now.
