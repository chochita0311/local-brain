# Design Brief: Phosphor Desk

## Role

This file owns creative intent for LocalBrain. It explains the visual north star, source interpretation, and the reasons behind the design direction.

Durable tokens, component contracts, layout rules, state mappings, and implementation guardrails live in [Design Constitution](docs/policies/design/design-constitution.md). Document ownership and promotion rules live in [Design Document Governance](docs/policies/design/design-document-governance.md).

## Source Set And Interpretation

### Shared Visual Foundation

The starting point is a screen-plus-context source set:

- **Phosphor Desk brand direction** supplies the palette, the light and dark themes, typography, pixel iconography, the mark and the motion character. The owner's decisions are kept in the [brand direction plan](docs/plans/design/session-brand-directions.md).
- **Initial upstream design system (AI)** supplies the spacing rhythm, type scale, restrained shape and component cues. Its palette, typography and iconography are not used. External file identifiers are intentionally not retained here.
- **LocalBrain's product policies, routes, templates, and current screens** supply product hierarchy, navigation, data density, state vocabulary, privacy needs, and responsive constraints.
- **This brief** records the creative interpretation. The constitution records the reconciled rules that survive beyond either source.

Neither source is a complete LocalBrain specification. Commerce-specific concepts, unsupported states, and source-specific component assumptions do not transfer automatically. LocalBrain adds the feedback, accessibility, provenance, console, long-path, and dense-workflow rules needed by the product.

### First-Use Setup

The first-use setup adapts the owner's [Tesla homepage](https://www.tesla.com/)
reference for quiet centered hierarchy, stable navigation, bottom page
dots and a coherent crossfade. LocalBrain keeps its compact settings-dialog
geometry, neutral surfaces, ink-inverted primary actions, the bundled faces and
shared motion tokens. The four actual steps determine the dot count; source registration and
explicit model-install authority determine navigation. No promotional imagery,
auto-advance or foreign theme is imported.

### Profile Settings And About

Session profile settings draw on the owner's [iPhone Duo reference](https://www.apple.com/iphone-duo/):
concise headings, deliberate whitespace, grouped surfaces and detail
revealed when requested. A compact overview leads to an editor within the same
pane. Agent home is primary; only a custom Session-folder override is placed in a
disclosure. Collection paths, errors and explicit registration authority remain
visible at their relevant decision points. LocalBrain keeps its control geometry
and restrained palette; Apple product imagery, promotional scale and pill-shaped
controls do not transfer.

The owner's [Notion reference](https://www.notion.com/ko), selected for
profile settings, contributes light, independently movable rows.
LocalBrain keeps its own shell, tokens and supported actions. Color-only tag
controls evoke familiar label palettes; source toggles stay textual while record
cues retain provider letters and colors.

The owner-supplied desktop About-dialog reference contributes only
its icon/name/version hierarchy and whitespace. LocalBrain uses its existing LB
mark and settings family; reference branding, license text and screenshots are
not product assets. The About pane keeps only identity and the actual version.

### Learning And Technical Reading

The learning home draws on the owner's GeekNews reference for short, finite
editorial entry points into personal work knowledge. The owner's
[Qatchup reference](https://styles.refero.design/style/1b010453-80df-406a-8b1a-72630c4a5165)
supplies independent content panels and breathing room for the widget composition.
The home uses today's learning widget in one column; selection guidance and
evidence remain in the library/reader. LocalBrain's shell, colors, typography,
restrained radii and buttons govern its appearance. The reference supplies no
widget-editing or content-generation behavior.

The owner's [Chochita Archive technical note](https://chochita0311.github.io/archive/note?id=43)
supplies the reading rhythm of an introduction, code, connected
explanatory sections and References. The owner rejected the initial short-answer
composition as shallow. The interpretation is one substantive
technical article reconstructed from work: explain the mechanism, preserve its
conditions, and end with criteria the reader can apply. A clear title/deck and
numbered sections establish the reading hierarchy; a quiet contents/reference
rail supports desktop reading and references follow the article on compact
screens. A collapsed optional question follows the takeaway. Code uses the
existing dark reading surface, language caption, line numbers, mono type and
syntax palette. Native shell, colors and controls remain authoritative.
Lesson reading uses the native detail family, keeping question, personal
response, explanation and evidence distinguishable without scores or streaks.
This extends the existing typography, neutral surfaces and restrained accent.

### Sessions Chart Exploration

The **Chochita Archive / Andromeda collection**
contributes spatial point/card exploration, selection focus and camera interaction.
The owner's **Obsidian Graph view** reference contributes the feeling of tension
when pulling a point. Both are interaction references within LocalBrain's existing
creative direction: the shell, typography, palette and source cues remain native.
No star background, decorative links, note relationships, persistent free layout,
Obsidian styling or inferred work grouping is imported.

Recorded time supplies horizontal structure. Recorded-folder Project bands and
Git-like branch guides replace an irregular field: stored branch names and first
Session observations own the structure, while exact `HEAD` remains original
metadata rather than a named branch. Folders with only HEAD/missing values use one
line without an empty baseline; mixed named-branch folders keep those values on
one unassigned track. No actual Git ancestry or work inference is imported.
Tension is small, transient, bounded and local to one track around fixed homes and
recorded time anchors, with spring return.

Compact tracks and a whole-diagram overview use native checkbox Project
visibility. Footer annotations are omitted. The camera offers light resistance
near recorded date ends; overview keeps Project and branch names scaled with
their rows, suppresses crowded Session titles and returns to reading scale on
selection. These controls explore retained observations; they create no new
relationships or work classification.

Project filtering occupies the toolbar's date-navigation position. Directional
and date controls are omitted while drag, keys, zoom, fit and focus remain.
Confirmed Project choices persist across browser close in LocalBrain's private DB
and are shared across browsers; camera state remains local to the tab. The canvas
uses balanced end insets around centered source targets, visible-project endpoint
anchoring and more resisted travel before spring return, retaining compact branch
geometry. Only a genuine preference failure introduces contextual recovery copy.
Existing pinned Sessions keep the established pin shape; no halo, ring or second
hue marks pin state, and source cues are not recolored or pulsed. Two-segment
List/Chart omits a divider; the source header uses Dashboard separators and `All`.

Independent time zoom compresses history without shrinking Project and branch
spacing. The modifier gesture keeps the pointer's time and vertical orientation
stable; whole-chart controls retain overview behavior.

Temporary descriptions support inspecting a point before selection. A stronger
native information surface and border make hover apparent while source and pin
cues keep their meanings. Clicking holds a description; repeating the click or
choosing empty canvas releases it. A separate temporary card leaves an already
held description in place, including on narrow screens. The node and description
share a continuous hover passage so moving into the card is stable. Reading stays
temporary and local; leaving its pointer/focus ownership closes it after a short
grace. These point/card interactions introduce no new visual language.

## Creative North Star

**The Trusted Tool, lit like a quiet console**

LocalBrain should feel like a well-made instrument already at hand when work resumes: a developer's desk at night where the terminal glows softly and everything else stays out of the way. It earns trust through density without chaos, hierarchy without decoration, and one calm signal color that always means "alive here".

The closest analogy is a phosphor terminal beside a good notebook: dark, legible, a little crafted at the edges (pixel labels, the inverted-B mark), and never loud.

## Tone And Feel

The interface should feel:

- calm under information load, in both light and dark
- crafted rather than templated: small pixel details show a maker's hand
- neutral enough for source material to remain the subject
- precise about state, provenance, and consequence
- quiet when everything is normal, clear the moment something is not

The interface should never feel:

- promotional, commerce-led, or like a landing page
- like a generic AI-generated dashboard: gradient heroes, stat-card grids, glass panels, emoji, icon confetti
- visually louder than the work context it contains
- dependent on animation to explain state
- vague about whether information is imported, inferred, confirmed, unavailable, or stale

## Color Direction

Light and dark are one identity. Light is bright paper with the same faint green cast as night (`#f8fbf9` ground, white sheets, quiet gray rails), never warm or yellow; dark is near-black night with a faint green cast. Long reading stays neutral in both.

The live console stays dark in both themes. The Terminal stage uses a forest-gray ground (`#151a18`) with off-white text (`#c6cfc9`) and green only for prompts, success and the cursor, for long-session comfort in the family of iTerm2 Dark Background and Catppuccin Mocha.

Green is the single identity color. It marks what is alive, current or resumable: running work, the current item, the resume point, the cursor and the mark. The primary action is not green; it is ink inverted (dark on light, light on dark), so the green signal never competes with the main action. Destructive actions use a separately named danger red.

Feedback color keeps conventional meaning:

- green communicates live, running, healthy or completed
- amber communicates connecting, pending, waiting for you, or attention required
- red communicates stopped, failed, exited, unreadable, or destructive
- blue communicates links and informational context

Color never carries state alone. Every status also has a text label, glyph, shape, or structural treatment.

## Typography Direction

All faces are bundled so the app renders the same everywhere:

- **Noto Sans KR** for headings, body, labels and controls (Korean and Latin in one family)
- **Neo둥근모** for short pixel labels only: group names, the wordmark and small section tags
- **D2Coding** for paths, identifiers, code, terminal output and Run output

The hierarchy is compact but not miniature. Pixel type is a signature, not a reading face.

## Composition And Density

The desktop shell is sidebar-primary. Navigation provides a stable orientation boundary while the workspace carries denser browse, detail, explorer, and execution surfaces.

Whitespace and typography establish grouping before cards or dividers. Borders are appropriate where they clarify dense rows, forms, panes, or containment, but they should not turn every region into a box. A page may contain several actions, yet each action group has only one clear primary action.

Long paths, titles, evidence excerpts, and generated summaries are normal content. Layouts must tolerate them through wrapping, truncation with disclosure, and stable metadata zones rather than by shrinking type.

## Shape, Surface, And Depth

Corners stay small and crisp (3–6px for badges, controls and cards; 8–10px only for dialogs and sheets). Pills are reserved for compact counts and filters. Structural surfaces are flat; in dark, layers separate by a surface step and a thin line, not by shadow.

Icons are 9×9 pixel drawings scaled 2×, matching the pixel labels and the inverted-B mark.

## Motion And Interaction

Motion confirms continuity and marks rare moments; it does not decorate. Hover, focus, disclosure and status changes are short (120–240ms). Entrances may take 320ms with an easing that settles quickly. Live work may show a small activity cue (a braille spinner, a blinking cursor). The Home screen alone plays the LOCAL BRAIN sand sculpture once: 0/1 grains rise into a heap over the letters, slide away, and leave shaded glyph letters.

Reduced-motion preferences stop every cue on its still glyph and show the sculpture's final frame. Loading states stay inside the region that owns the work.

## What This Is Not

- Not a mobile-first product; every screen still works down to 320px, preserving access and readability without pretending narrow is the primary mode.
- Not a marketing surface; no hero treatment, promotional gradient, or decorative feature block belongs in the application shell.
- Not a commerce UI; upstream loyalty, shopping, and sub-brand patterns are outside the LocalBrain vocabulary.
- Not a speculative AI interface; suggestions and generated summaries remain reviewable evidence, not autonomous truth.
- Not a page-by-page visual experiment; new screens extend the constitution before introducing a new visual language.
