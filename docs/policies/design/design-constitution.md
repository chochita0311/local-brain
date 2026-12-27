# Design Constitution

## Use

This file and its explicitly linked surface companions are the durable design source of truth for LocalBrain. It governs implementation and evaluation across the local web application.

Creative rationale lives in [DESIGN.md](../../../DESIGN.md). Reusable review checks live in [Design Evaluation](design-evaluation.md). Ownership and update rules live in [Design Document Governance](design-document-governance.md).

Keep reusable law here. Do not add implementation sequencing, migration notes, page-local exceptions, or unresolved experiments.

## 1. Project Context

- **Product type:** local-first developer work-context hub and personal continuity workspace.
- **Primary user:** one developer, PM, or analyst organizing their own sessions, projects, documents, sources, Workstreams, and maintenance activity.
- **Primary jobs:** learn from personal work evidence, resume interrupted work, reconstruct a Session-backed work flow, organize evidence into Workstreams and Threads, inspect source activity, search local context, review Suggestions, and monitor maintenance Runs.
- **Interaction character:** workflow-heavy and read-heavy. The interface must support fast scanning and sustained detail reading without separating evidence from state.
- **Device priority:** desktop-first local web UI shared by the browser and the macOS app window. Every route remains usable from 1440px down to the 320px floor; narrow viewports preserve access and comprehension without redefining the product as mobile-first.
- **Technical constraints:** native Axum, server-rendered MiniJinja with the retained HTML templates, small JSON interactions, SQLite and FTS5, locally served assets, no external CDN, and no interface that implies unsupported backend behavior.
- **Starting source-set type:** screen-plus-context.

## 2. Source Reconciliation And Provenance

The design baseline reconciles four source roles:

| Source role | Contribution | Boundary |
|---|---|---|
| Phosphor Desk brand direction ([plan](../../plans/design/session-brand-directions.md)) | light and dark identity, palette, forest-gray terminal stage, green signal, ink-inverted primary action, typography, pixel labels and icons, D2 inverted-B mark, tile favicon, Home sand sculpture, quiet status layers, motion character | visual base; its studies are local synthetic specimens, and every adopted value is restated below |
| Initial upstream design system (AI) | spacing rhythm, type scale, restrained radius and component cues | structural input only; its palette, typography and icons are not used, and commerce concepts and unsupported states do not transfer |
| LocalBrain product policies and code | entities, navigation, status values, privacy, provenance, routes, validation, and runtime behavior | implementation and product compatibility truth |
| Existing LocalBrain templates and CSS | proven shell shape, density pressure, content patterns, and responsive evidence | starting artifact; near-equivalent ad hoc values are normalized into this constitution |

External file keys, private URLs and local study files are not durable dependencies; the rules below are self-contained.

Classification of the resulting system:

- **Phosphor Desk direction:** bright light paper and near-black night, both faintly green and never warm, as one identity; a forest-gray terminal stage that stays dark in both themes; green as the single identity and live-signal color; an ink-inverted primary action; bundled Noto Sans KR, Neo둥근모 for short pixel labels and D2Coding for code; 9×9 pixel icons; quiet status that appears only when something is not ordinary.
- **Retained structure:** compact spacing, restrained radii, semantic roles and responsive transformations.
- **Adapted rules:** accessible foreground and feedback colors in both themes, separate danger semantics, semantic spacing and elevation roles, reduced motion, and responsive transformations.
- **LocalBrain-specific rules:** learning-first home and Workstream-centered organization, source provenance, long-path handling, reviewable Suggestions, Local Context health, Run execution states, split-pane exploration, and technical console treatment.

## 3. Compatibility Constraints

### Product And Data

- Core visible entities are Lesson, Learning Attempt, Workstream, Thread, Checkpoint, Session, Activity Event, Source, Local Context source, Document, Project, Resource, Suggestion, and maintenance Run.
- Learning keeps the work example, official evidence, source/version uncertainty and personal response distinct. Reading and self-assessment never imply verified correctness or mastery. Daily suggestions have an end; existing work organization remains accessible through its own navigation.
- Code/command learning keeps the literal source beside its question and feedback, with compact screens stacking source before reasoning. Actual material and synthetic examples, reported execution and observed results, manual relevance and scheduling reasons remain separately labeled. Question depth names the reasoning task, never a mastery score.
- Workstreams and Threads are user-defined organization. Imported or inferred data must not look user-confirmed until accepted.
- Source identity, timestamps, status, and evidence remain visible wherever they materially affect trust or recovery.
- Missing, unreadable, stale, conflicting, or unavailable information must be labeled rather than silently omitted or presented as current.
- Long titles, paths, URLs, excerpts, and generated summaries must preserve layout containment at every supported width.

### Roles And Permissions

- The application is single-user and local-first; there is no visual role hierarchy.
- External references are read-only unless an approved feature explicitly owns a write action.
- Destructive local actions require clear scope and consequence. Suggestions remain reversible and reviewable.

### Forms And Validation

- Required names and titles display their requirement before submission and keep the entered value after a validation failure.
- Inline errors appear next to the owning field or action region and do not replace the page with raw server detail.
- Buttons and controls must not imply unavailable integrations, writes, or automation.
- Path and URL fields support long values without widening their container; truncation must provide a way to inspect the full value.

### Privacy And Provenance

- Local paths, source names, and evidence may be shown because the product is local, but they remain visually subordinate to the user's work context.
- Screenshots, examples, and tracked documentation use synthetic content unless a path is explicitly approved.
- Imported, inferred, accepted, rejected, unavailable, and user-confirmed information use distinguishable labels or structure; color alone is insufficient.

### Responsive Compatibility

- The supported viewport floor is 320px.
- Essential navigation and actions remain reachable at all supported widths.
- Dense tables, rails, and split panes simplify structurally before typography is reduced.
- No user-visible body text is smaller than the body-small role. Micro text is limited to nonessential metadata.

## 4. Design DNA

- **Tone keywords:** quiet console, phosphor calm, evidence-rich, precise recovery, crafted pixels, one green signal.
- **Visual principles:**
  - Light and dark are one identity: the same structure, roles and green signal; only the ground changes.
  - The live console (Terminal stage, Run output, code reading) stays dark in both themes.
  - Green marks what is alive, current or resumable: running work, the current item, the resume point, the cursor and the mark. It is never a decorative fill.
  - Body text stays neutral. Color is reserved for action, status, focus and provenance.
  - State appears only when it is not ordinary. Normal connection, input readiness and idle states carry no badge.
  - Pixel type and pixel icons are a signature used sparingly: short labels, group names, the wordmark and icons; never body text, long names or content.
  - Keep one dominant action per action group. The primary action is ink-inverted, not colored.
  - Use whitespace, typography and thin structural lines before boxes and shadows.
  - Motion confirms a change or marks a moment; it never carries meaning alone.
  - Preserve shell continuity while content changes.
- **Anti-principles (anti-slop):**
  - No commerce, loyalty, marketing, hero or promotional patterns inside the app shell.
  - No generic widget wall, stat-card grid or dashboard filler without a work purpose.
  - No gradients, glows, glass or blur on structural surfaces. Glow is limited to the dark-theme signal roles in Section 6.
  - No emoji, decorative icon rows, or icons that repeat a visible label without adding meaning.
  - No accent color sprinkled across controls and no second identity hue.
  - No rounded-pill everything, oversized radii or soft card stacks.
  - No state communicated by color alone or by animation alone.
  - No page-specific raw design values or private breakpoints.
  - No looping or attention-seeking motion outside live activity indicators.

## 5. Primitive Tokens

Primitive tokens are raw constants. They do not describe components or screen roles. Values come from the owner-reviewed Phosphor Desk studies; contrast ratios quoted in Section 6 are WCAG values computed against the owning surfaces.

```css
:root {
  /* Paper: light neutrals, faintly green like Night (OKLCH hue 155), never warm */
  --color-paper-0: #ffffff;
  --color-paper-50: #f8fbf9;
  --color-paper-100: #f3f5f4;
  --color-paper-150: #f0f2f1;
  --color-paper-175: #f0f1ef;
  --color-paper-190: #eff1ef;
  --color-paper-200: #e7eae8;
  --color-paper-250: #e1e4e1;
  --color-paper-300: #dee2df;
  --color-paper-400: #c2c6c3;
  --color-paper-500: #a2a7a3;
  --color-paper-600: #7d837e;
  --color-paper-700: #59605b;
  --color-paper-800: #3e4440;
  --color-paper-900: #131614;
  --color-paper-950: #0a0c0b;

  /* Night: dark neutrals, faintly green */
  --color-night-0: #070a08;
  --color-night-50: #0a0e0b;
  --color-night-100: #0b100d;
  --color-night-110: #0b120e;
  --color-night-125: #0c110e;
  --color-night-150: #0d1511;
  --color-night-175: #0e1611;
  --color-night-200: #121a15;
  --color-night-250: #17221b;
  --color-night-300: #1b261f;
  --color-night-400: #2c3b32;
  --color-night-500: #4f5d53;
  --color-night-600: #5d7064;
  --color-night-700: #7f9286;
  --color-night-800: #a6b5aa;
  --color-night-900: #dce5dd;
  --color-night-950: #f1f6f1;

  /* Forest: the terminal stage, identical in both themes */
  --color-forest-chrome: #101412;
  --color-forest-bg: #151a18;
  --color-forest-head: #1b211e;
  --color-forest-line: #262e2a;
  --color-forest-dim: #8a958e;
  --color-forest-ink: #c6cfc9;
  --color-forest-user: #edf1ee;
  --color-forest-accent: #8fd6a3;
  --color-forest-info: #8db3e8;
  --color-forest-warn: #ddb96e;
  --color-forest-err: #ef8f80;

  /* Signal green */
  --color-signal-100: #d9eedd;
  --color-signal-300: #7fe0a2;
  --color-signal-400: #4fdc84;
  --color-signal-500: #2f8a52;
  --color-signal-600: #13883f;
  --color-signal-700: #0d6b31;
  --color-signal-900: #0f2b1a;
  --color-signal-focus: #7cf7a4;

  /* Feedback */
  --color-blue-100: #e9f0fb;
  --color-blue-400: #86b4f0;
  --color-blue-600: #1f5fbf;
  --color-blue-900: #10192a;
  --color-amber-100: #fff3d6;
  --color-amber-400: #e0b558;
  --color-amber-700: #8a5a00;
  --color-amber-900: #2a2210;
  --color-red-100: #feeceb;
  --color-red-300: #ef8f80;
  --color-red-700: #b42318;
  --color-red-900: #2a1714;

  /* Code reading */
  --color-code-blue-500: #9bbcf4;
  --color-code-cyan-500: #8fd3df;
  --color-code-green-500: #9ed6bd;
  --color-code-amber-500: #f0c36e;
  --color-code-violet-500: #c8b6e8;

  /* Source provenance */
  --color-claude-100: #f9ece7;
  --color-claude-300: #f0a487;
  --color-claude-700: #a7492b;
  --color-claude-900: #2a1a13;
  --color-codex-100: #e5f4ee;
  --color-codex-300: #8fd6b8;
  --color-codex-700: #2f6b57;
  --color-codex-900: #0f2620;

  /* Alpha */
  --color-black-5: rgb(10 12 11 / 5%);
  --color-black-10: rgb(10 12 11 / 10%);
  --color-black-35: rgb(10 12 11 / 35%);
  --color-black-60: rgb(0 0 0 / 60%);
  --color-signal-glow-strong: rgb(79 220 132 / 45%);
  --color-signal-glow-soft: rgb(79 220 132 / 16%);

  /* Type families: bundled locally, never loaded from the network. Noto Sans KR, Neo둥근모 and D2Coding are
     SIL Open Font License 1.1 fonts shipped unmodified with their license text and a provenance record beside the files. */
  --font-sans: "LB Noto Sans KR", "Apple SD Gothic Neo", system-ui, sans-serif;
  --font-pixel: "LB Neo Dunggeunmo", "LB D2Coding", ui-monospace, monospace;
  --font-mono: "LB D2Coding", ui-monospace, "LB Noto Sans KR", monospace;

  /* Type sizes */
  --size-10: 0.625rem;
  --size-11: 0.6875rem;
  --size-12: 0.75rem;
  --size-13: 0.8125rem;
  --size-14: 0.875rem;
  --size-16: 1rem;
  --size-18: 1.125rem;
  --size-20: 1.25rem;
  --size-24: 1.5rem;
  --size-28: 1.75rem;
  --size-32: 2rem;
  --size-15: 0.9375rem;
  --size-30: 1.875rem;
  --size-34: 2.125rem;

  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-bold: 700;
  --line-tight: 1.2;
  --line-compact: 1.4;
  --line-body: 1.55;
  --line-reading: 1.65;
  --line-conversation: 1.7;

  /* Spacing */
  --space-0: 0;
  --space-2: 2px;
  --space-4: 4px;
  --space-8: 8px;
  --space-12: 12px;
  --space-14: 14px;
  --space-16: 16px;
  --space-20: 20px;
  --space-24: 24px;
  --space-32: 32px;
  --space-40: 40px;
  --space-48: 48px;
  --space-64: 64px;

  /* Shape and stroke */
  --radius-0: 0;
  --radius-2: 2px;
  --radius-3: 3px;
  --radius-4: 4px;
  --radius-6: 6px;
  --radius-8: 8px;
  --radius-10: 10px;
  --radius-full: 9999px;
  --stroke-0: 0;
  --stroke-1: 1px;
  --stroke-2: 2px;
  --stroke-3: 3px;

  /* Elevation */
  --shadow-rest: 0 1px 2px var(--color-black-5);
  --shadow-raised: 0 4px 12px var(--color-black-10);
  --shadow-overlay: 0 12px 32px var(--color-black-10);
  --shadow-overlay-dark: 0 12px 32px var(--color-black-60);

  /* Motion */
  --duration-instant: 0ms;
  --duration-fast: 120ms;
  --duration-standard: 180ms;
  --duration-deliberate: 240ms;
  --duration-entrance: 320ms;
  --duration-spinner-frame: 80ms;
  --duration-stagger-step: 30ms;
  --duration-bar-rise: 480ms;
  --duration-bar-step: 14ms;
  --duration-count: 600ms;
  --duration-sculpture: 6200ms;
  --duration-located: 1400ms;
  --duration-busy-delay: 150ms;
  --duration-scan: 1400ms;
  --duration-hover: 150ms;
  --duration-press: 90ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out: cubic-bezier(0.45, 0.05, 0.25, 1);
  --opacity-disabled: 0.38;
  --opacity-muted: 0.68;
  --opacity-unfocused-pane: 0.66;
}
```

## 6. Semantic Tokens

Components consume semantic roles only. Color, type, spacing, radius, elevation, and motion aliases reference primitive tokens. Role-specific shell dimensions live here because their meaning is inherently semantic.

```css
/* Light theme: the default mapping */
:root {
  /* Canvas and surfaces */
  --page-bg: var(--color-paper-50);
  --surface-default: var(--color-paper-0);
  --surface-conversation-input: var(--color-paper-190);
  --surface-subtle: var(--color-paper-100);
  --surface-muted: var(--color-paper-150);
  --surface-band: var(--color-paper-50);
  --surface-disabled: var(--color-paper-200);
  --surface-hover: var(--color-paper-250);
  --surface-navigation: var(--color-paper-100);
  --surface-navigation-active: var(--color-paper-200);
  --surface-code: var(--color-forest-bg);
  --surface-code-reading: var(--color-forest-bg);
  --surface-code-reading-header: var(--color-forest-head);
  --surface-overlay: var(--color-paper-0);
  --surface-scrim: var(--color-black-35);

  /* Feedback surfaces */
  --surface-info: var(--color-blue-100);
  --surface-success: var(--color-signal-100);
  --surface-warning: var(--color-amber-100);
  --surface-danger: var(--color-red-100);
  --surface-brand-soft: var(--color-signal-100);
  --surface-profile-green: var(--color-codex-100);
  --text-profile-green: var(--color-codex-700);
  --surface-profile-blue: var(--color-blue-100);
  --text-profile-blue: var(--color-blue-600);
  --surface-profile-orange: var(--color-claude-100);
  --text-profile-orange: var(--color-claude-700);
  --surface-profile-yellow: var(--color-amber-100);
  --text-profile-yellow: var(--color-amber-700);
  --surface-profile-red: var(--color-red-100);
  --text-profile-red: var(--color-red-700);
  --surface-profile-gray: var(--color-paper-200);
  --text-profile-gray: var(--color-paper-800);
  --surface-source-claude: var(--color-claude-100);
  --surface-source-codex: var(--color-codex-100);

  /* Text */
  --text-primary: var(--color-paper-900);
  --text-strong: var(--color-paper-950);
  --text-secondary: var(--color-paper-800);
  --text-tertiary: var(--color-paper-700);
  --text-disabled: var(--color-paper-500);
  --text-inverse: var(--color-forest-user); /* text on always-dark stage, code and console surfaces */
  --text-navigation: var(--color-paper-900);
  --text-navigation-muted: var(--color-paper-800);
  --text-brand: var(--color-signal-700);
  --text-link: var(--color-blue-600);
  --text-info: var(--color-blue-600);
  --text-success: var(--color-signal-700);
  --text-warning: var(--color-amber-700);
  --text-danger: var(--color-red-700);
  --text-source-claude: var(--color-claude-700);
  --text-source-codex: var(--color-codex-700);
  --text-code-reading: var(--color-forest-ink);
  --text-code-muted: var(--color-forest-dim);
  --text-code-keyword: var(--color-code-blue-500);
  --text-code-name: var(--color-code-cyan-500);
  --text-code-string: var(--color-code-green-500);
  --text-code-number: var(--color-code-amber-500);
  --text-code-attribute: var(--color-code-violet-500);

  /* Signal: green as a graphic (icons, lines, cursor) and as text */
  --signal: var(--color-signal-600);
  --signal-text: var(--color-signal-700);
  --signal-line: var(--color-signal-600);
  --signal-glow: none;
  --signal-glow-soft: none;

  /* Data marks: single-series bars and columns */
  --chart-mark: var(--color-paper-600);
  /* Constellation uses the same Space field in both themes. */
  --constellation-ground: #06060b;
  --constellation-panel: #101018;
  --constellation-ink: #f3f2fb;
  --constellation-muted: #b0afc4;
  --constellation-edge: #83869e;
  --constellation-selected: #ffda8a;
  --constellation-flow: #85e6fa;
  --constellation-groups: #a891ff, #45e4d4, #ffbb62, #fa77b0, #62c5ff, #c6e87d, #ff886e, #95a6ff, #e494ff, #f3d274, #58eaba, #84c1fd, #ff99dd;

  /* Borders, dividers, and focus */
  --border-subtle: var(--color-paper-300);
  --border-default: var(--color-paper-600);
  --border-section: var(--color-paper-400);
  --border-strong: var(--color-paper-700);
  --border-navigation: var(--color-paper-300);
  --border-code-reading: var(--color-forest-line);
  --border-brand: var(--color-signal-600);
  --border-info: var(--color-blue-600);
  --border-success: var(--color-signal-600);
  --border-warning: var(--color-amber-700);
  --border-danger: var(--color-red-700);
  --border-source-claude: var(--color-claude-700);
  --border-source-codex: var(--color-codex-700);
  --focus-ring: var(--color-signal-700);
  --focus-ring-soft: var(--color-signal-100);
  --scrollbar-thumb: var(--color-paper-400);
  --divider-row: var(--color-paper-300);

  /* Actions */
  --action-primary-bg: var(--color-paper-950);
  --action-primary-fg: var(--color-paper-50);
  --action-primary-accent: var(--color-signal-600);
  --action-secondary-bg: var(--color-paper-0);
  --action-secondary-fg: var(--color-paper-900);
  --action-secondary-border: var(--color-paper-400);
  --action-ghost-fg: var(--color-paper-800);
  --action-danger-bg: var(--color-red-700);
  --action-danger-fg: var(--color-paper-0);
  --action-disabled-bg: var(--color-paper-200);
  --action-disabled-fg: var(--color-paper-600);

  /* Terminal stage: identical in both themes */
  --stage-chrome: var(--color-forest-chrome);
  --stage-bg: var(--color-forest-bg);
  --stage-head: var(--color-forest-head);
  --stage-line: var(--color-forest-line);
  --stage-ink: var(--color-forest-ink);
  --stage-dim: var(--color-forest-dim);
  --stage-user: var(--color-forest-user);
  --stage-accent: var(--color-forest-accent);
  --stage-info: var(--color-forest-info);
  --stage-warn: var(--color-forest-warn);
  --stage-err: var(--color-forest-err);

  /* Type roles */
  --type-display-font: var(--font-sans);
  --type-body-font: var(--font-sans);
  --type-mono-font: var(--font-mono);
  --type-pixel-font: var(--font-pixel);
  --type-pixel-size: var(--size-16);
  --type-page-size: var(--size-34);
  --type-reader-title-size: var(--size-30);
  --type-row-title-size: var(--size-15);
  --type-section-size: var(--size-18);
  --type-title-size: var(--size-16);
  --type-body-size: var(--size-14);
  --type-prose-size: var(--size-16);
  --type-conversation-size: var(--size-13);
  --type-body-small-size: var(--size-13);
  --type-label-size: var(--size-12);
  --type-caption-size: var(--size-11);
  --type-micro-size: var(--size-10);
  --type-regular: var(--weight-regular);
  --type-medium: var(--weight-medium);
  --type-semibold: var(--weight-semibold);
  --type-bold: var(--weight-bold);
  --type-line-title: var(--line-tight);
  --type-line-ui: var(--line-compact);
  --type-line-body: var(--line-body);
  --type-line-reading: var(--line-reading);
  --type-line-conversation: var(--line-conversation);

  /* Spacing roles */
  --space-none: var(--space-0);
  --space-micro: var(--space-2);
  --space-compact: var(--space-4);
  --space-control-gap: var(--space-8);
  --space-control-block: var(--space-8);
  --space-control-inline: var(--space-16);
  --space-row-block: var(--space-12);
  --space-row-inline: var(--space-16);
  --space-card: var(--space-16);
  --space-panel: var(--space-20);
  --space-grid: var(--space-16);
  --space-column: var(--space-24);
  --space-section: var(--space-24);
  --space-page-inline: var(--space-32);
  --space-page-inline-narrow: var(--space-14);
  --space-page-start: var(--space-24);
  --space-page-gutter: clamp(var(--space-20), 4vw, var(--space-48));
  --space-layout-gap: var(--space-32);
  --space-page-start-narrow: var(--space-24);
  --space-page-end: var(--space-64);
  --space-empty-block: var(--space-48);
  --space-visually-hidden-offset: calc(var(--space-micro) * -0.5);

  /* Shape and depth roles */
  --radius-control: var(--radius-4);
  --radius-badge: var(--radius-3);
  --radius-card: var(--radius-6);
  --radius-panel: var(--radius-6);
  --radius-dialog: var(--radius-8);
  --radius-flat: var(--radius-0);
  --layout-side-width: 260px;
  --control-compact-height: 1.75rem;
  /* Toolbar controls are slim: menus, toolbar buttons, date fields and segmented trays share one 28px edge;
     a tray's choices sit inside its 2px inset and 1px outline. */
  --control-toolbar-height: var(--control-compact-height);
  --control-segment-height: calc(var(--control-toolbar-height) - (var(--space-micro) + var(--border-width-control)) * 2);
  --layer-menu: 15;
  --radius-sheet: var(--radius-10);
  --radius-pill: var(--radius-full);
  --border-width-none: var(--stroke-0);
  --border-width-control: var(--stroke-1);
  --border-width-focus: var(--stroke-2);
  --border-width-accent: var(--stroke-3);
  --elevation-card: var(--shadow-rest);
  --elevation-raised: var(--shadow-raised);
  --elevation-overlay: var(--shadow-overlay);
  --elevation-focus: 0 0 0 var(--border-width-accent) var(--focus-ring-soft);
  --elevation-outline: 0 0 0 var(--border-width-control) var(--border-default);
  --elevation-navigation-active: inset var(--border-width-accent) 0 0 var(--border-brand);
  --elevation-filter-active: inset var(--border-width-focus) 0 0 var(--border-brand), var(--elevation-card);
  --elevation-current-record: inset var(--border-width-focus) 0 var(--signal-line);
  --elevation-conversation-input: inset var(--border-width-accent) 0 0 var(--signal-line);
  --elevation-conversation-result: inset 0 0 0 var(--border-width-control) var(--border-strong);
  --state-disabled-opacity: var(--opacity-disabled);
  --state-muted-opacity: var(--opacity-muted);

  /* Motion roles */
  --motion-state-duration: var(--duration-fast);
  --motion-standard-duration: var(--duration-standard);
  --motion-overlay-duration: var(--duration-deliberate);
  --motion-entrance-duration: var(--duration-entrance);
  --motion-reduced-duration: var(--duration-instant);
  --motion-ease: var(--ease-standard);
  --motion-ease-out: var(--ease-out);
  --motion-ease-scene: var(--ease-in-out);
  --motion-spinner-frame: var(--duration-spinner-frame);
  --motion-stagger-step: var(--duration-stagger-step);
  --motion-bar-duration: var(--duration-bar-rise);
  --motion-bar-step: var(--duration-bar-step);
  --motion-count-duration: var(--duration-count);
  --motion-press-offset: var(--stroke-1);
  --motion-located-duration: var(--duration-located);
  --motion-busy-delay: var(--duration-busy-delay);
  --motion-scan-duration: var(--duration-scan);
  --motion-hover-duration: var(--duration-hover);
  --motion-press-duration: var(--duration-press);
  --motion-sculpture-duration: var(--duration-sculpture);

  /* Shell and component geometry */
  --shell-sidebar-width: 220px;
  --shell-sidebar-width-compact: 188px;
  --shell-sidebar-width-collapsed: 64px;
  --icon-size-navigation: 20px;
  --icon-size-pixel: 18px;
  /* An inline glyph: the 9x9 pixel icon at one CSS pixel per icon pixel, the pixel of the 16px pixel font. */
  --icon-size-inline: 9px;
  --tooltip-max-width: 320px;
  --layer-tooltip: 80;
  --shell-header-height: 48px;
  --shell-header-min-height-narrow: 54px;
  --shell-sticky-offset: 80px;
  --shell-content-max: 1180px;
  --content-reading-max: 1040px;
  --content-search-max: 980px;
  --rail-filter-width: 260px;
  --rail-context-width: 340px;
  --drawer-max-width: 400px;
  --control-min-height: 32px;
  --control-min-height-touch: 40px;
  --row-min-height: 48px;
  --chart-bar-max-width: 24px;
  --breakpoint-wide: 1100px;
  --breakpoint-compact: 920px;
  --breakpoint-narrow: 700px;
  --viewport-min-width: 320px;
}

/* Dark theme: applies when Dark is chosen, and when System is chosen and the OS appearance is dark.
   Roles not listed keep their light-theme mapping (type, spacing, shape, motion, geometry, stage). */
:root[data-theme="dark"] {
  --page-bg: var(--color-night-0);
  --surface-default: var(--color-night-100);
  --surface-conversation-input: var(--color-night-175);
  --surface-subtle: var(--color-night-125);
  --surface-muted: var(--color-night-50);
  --surface-band: var(--color-night-110);
  --surface-disabled: var(--color-night-200);
  --surface-hover: var(--color-night-250);
  --surface-navigation: var(--color-night-50);
  --surface-navigation-active: var(--color-night-200);
  --surface-overlay: var(--color-night-100);
  --surface-scrim: var(--color-black-60);

  --surface-info: var(--color-blue-900);
  --surface-success: var(--color-signal-900);
  --surface-warning: var(--color-amber-900);
  --surface-danger: var(--color-red-900);
  --surface-brand-soft: var(--color-signal-900);
  --surface-profile-green: var(--color-codex-900);
  --text-profile-green: var(--color-codex-300);
  --surface-profile-blue: var(--color-blue-900);
  --text-profile-blue: var(--color-blue-400);
  --surface-profile-orange: var(--color-claude-900);
  --text-profile-orange: var(--color-claude-300);
  --surface-profile-yellow: var(--color-amber-900);
  --text-profile-yellow: var(--color-amber-400);
  --surface-profile-red: var(--color-red-900);
  --text-profile-red: var(--color-red-300);
  --surface-profile-gray: var(--color-night-300);
  --text-profile-gray: var(--color-night-800);
  --surface-source-claude: var(--color-claude-900);
  --surface-source-codex: var(--color-codex-900);

  --text-primary: var(--color-night-900);
  --text-strong: var(--color-night-950);
  --text-secondary: var(--color-night-800);
  --text-tertiary: var(--color-night-700);
  --text-disabled: var(--color-night-500);
  --text-navigation: var(--color-night-900);
  --text-navigation-muted: var(--color-night-800);
  --text-brand: var(--color-signal-300);
  --text-link: var(--color-blue-400);
  --text-info: var(--color-blue-400);
  --text-success: var(--color-signal-300);
  --text-warning: var(--color-amber-400);
  --text-danger: var(--color-red-300);
  --text-source-claude: var(--color-claude-300);
  --text-source-codex: var(--color-codex-300);

  --signal: var(--color-signal-400);
  --signal-text: var(--color-signal-300);
  --signal-line: var(--color-signal-500);
  --signal-glow: 0 0 3px var(--color-signal-glow-strong), 0 0 9px var(--color-signal-glow-soft);
  --signal-glow-soft: 0 0 4px var(--color-signal-glow-soft);
  --chart-mark: var(--color-night-800);

  --border-subtle: var(--color-night-300);
  --border-default: var(--color-night-600);
  --border-section: var(--color-night-400);
  --border-strong: var(--color-night-700);
  --border-navigation: var(--color-night-300);
  --border-brand: var(--color-signal-400);
  --border-info: var(--color-blue-400);
  --border-success: var(--color-signal-500);
  --border-warning: var(--color-amber-400);
  --border-danger: var(--color-red-300);
  --border-source-claude: var(--color-claude-300);
  --border-source-codex: var(--color-codex-300);
  --focus-ring: var(--color-signal-focus);
  --focus-ring-soft: var(--color-signal-900);
  --scrollbar-thumb: var(--color-night-500);
  --divider-row: var(--color-night-300);

  --action-primary-bg: var(--color-night-950);
  --action-primary-fg: var(--color-night-0);
  --action-primary-accent: var(--color-signal-400);
  --action-secondary-bg: var(--color-night-100);
  --action-secondary-fg: var(--color-night-900);
  --action-secondary-border: var(--color-night-600);
  --action-ghost-fg: var(--color-night-800);
  --action-danger-bg: var(--color-red-300);
  --action-danger-fg: var(--color-night-0);
  --action-disabled-bg: var(--color-night-200);
  --action-disabled-fg: var(--color-night-500);

  --elevation-card: 0 0 #0000;
  --elevation-raised: 0 0 #0000;
  --elevation-overlay: var(--shadow-overlay-dark);
}
```

Theme selection:

- The theme has three settings: System (default), Light and Dark. System follows the operating system appearance and updates when it changes; Light and Dark override it. The dark mapping applies under `[data-theme="dark"]` and, for System, under `prefers-color-scheme: dark`. The same choice applies to the browser and the macOS app window.
- The Terminal stage roles (`--stage-*`), code reading surfaces and Run output stay dark in both themes. The app sidebar, header, lists, forms and reading surfaces follow the page theme.
- Dark-theme layers separate by surface step and line rather than by shadow; only overlays keep a shadow. The dark card and raised elevations are transparent zero shadows, not `none`, so a shadow list that names one (the selected item's green start edge, `--elevation-filter-active`) still draws.
- Both themes show the same structure: no ring, edge or shadow appears in one theme only, and a state reads the same way in both (pointing at an editable title shades it in both, never outlines it in one). Dark lines and large dark marks on paper read heavier than their light counterparts on night, so the light theme sets decorative outlines and large marks one step lighter: secondary actions and floating panels use the section-weight outline and single-series bars `--color-paper-600`. Form-field boundaries keep at least 3:1 in both themes.

Signal use:

- `--signal` is a graphic color for icons, indicator dots, the active navigation edge, the cursor and lines. In the light theme it measures 3.8:1 against light surfaces, so it never colors text; green text uses `--signal-text` (5.5:1 light, 11.1:1 dark).
- `--signal-glow` exists only in the dark theme and only for the cursor, the running indicator and the active edge.
- `--action-primary-accent` marks focus or progress inside a primary action; it is not a fill for ordinary controls.

Data marks:

- A single-series bar or column uses `--chart-mark`, a neutral ink (3.7:1 light, 8.3:1 dark against chart surfaces; the light bar sits a step lighter because a large dark mark on paper reads heavier), so a chart never reads as live state, selection or success. Values, dates and labels use text roles.
- Bars are at most `--chart-bar-max-width` wide and centered in their slot, so the rest of the slot stays empty. They grow from one 1px `--border-subtle` baseline and round only their data end with `--radius-control`; no full-height track sits behind them.

Brand and success share the green family, and live state (running work, the cursor) uses the `--signal` graphic outside both. Brand marks selection and the current item (active navigation edge, selected filter, current record); success marks a reported completed or healthy result and always carries its label or check glyph. A green element never relies on hue to say which of the two it is.

For System, the same dark mapping is declared a second time inside `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { … } }`, so no script is needed before first paint.

Motion use sites:

| Use | Duration | Easing | Reduced motion |
|---|---|---|---|
| Hover, focus, selection change | `--motion-hover-duration` in, `--motion-state-duration` out | `--motion-ease` | instant |
| Press: buttons, segmented choices, menu triggers and reader actions sink by `--motion-press-offset` and scale to 0.985 | `--motion-press-duration` | `--motion-ease` | deeper tone only, no move |
| A title that opens something (Sessions and Projects rows, pins, detail Subsessions) draws its 1px underline from the left when pointed at and lets it leave to the right; related materials in the reader rail change only their text, like question jumps | `--motion-hover-duration` in, `--motion-state-duration` out | `--motion-ease` | appears without travelling |
| Disclosure, menu, tooltip, tab indicator and the panel a tab shows; a menu opens from its trigger's edge; a Subsession caret turns with its menu | `--motion-standard-duration` | `--motion-ease` | instant |
| A segmented choice: one pill travels from the old choice to the pressed one at once, before any content it loads arrives; the reader rail's single underline travels between its tabs. Both move by transform alone: the indicator takes the new size at once, starts scaled to the old one and settles | `--motion-overlay-duration` | `--motion-ease-scene` | jumps into place |
| A pin's head fills upward when pinned and empties when unpinned | `--motion-standard-duration` | `--motion-ease-out` | instant |
| Content entrance after an in-app navigation (a link, filter, page or display change, or a GET form): the main region arrives once as one block, 4px up; sections and rows never rise one after another; never on the first screen, a reload or a history restore | `--motion-standard-duration` | `--motion-ease-out` | none |
| Chart bars rise from the baseline with the content entrance, staggered by `--motion-bar-step` | `--motion-bar-duration` | `--motion-ease-out` | none |
| A located message (question list, `#event-` link): nearby targets scroll smoothly, a target more than two viewports away jumps; the message outline and brand-soft surface fade | `--motion-located-duration` | `--motion-ease-out` | instant scroll, no fade |
| Arriving conversation messages after a page fetch: the first eight settle in | `--motion-entrance-duration`, staggered by `--motion-stagger-step` | `--motion-ease-out` | none |
| A Sessions Dashboard scope that loads in place: one signal scan head runs along the summary rule and slows while it waits (85% of the rule in `--motion-scan-duration`, then a slow trickle). When the figures arrive it finishes the pass at a speed set by the distance left, and the figures swap as it reaches the end, so the pass is never cut: a fast load is one quick pass. After `--motion-busy-delay` the old figures go quiet. Bars are keyed by date: over the same dates (Cost and Tokens, another source) they grow or shrink from their previous heights; over other dates (a new range or step) they rise again from the left with the entrance stagger. Headline numbers count from their previous values | approach `--motion-scan-duration`; finish 160–420ms by distance; bars `--motion-overlay-duration`; numbers `--motion-count-duration` | `--motion-ease-out` / `--motion-ease-scene` | no head; final figures at once |
| Session Sync: the button keeps its label while its glyph is the working braille spinner, then a check that settles in; the list refreshes in place and rows it brought in are outlined like a located message | spinner `--motion-spinner-frame`; check `--motion-standard-duration`; rows `--motion-located-duration` | steps / `--motion-ease-out` | still dot, check, no outline |
| Dialog, drawer, sheet | `--motion-overlay-duration` | `--motion-ease-out` | instant, no translation |
| Headline numbers (readouts, the usage strip) count to their value: from zero the first time a browser tab shows that screen, afterwards from the value last seen there when it changed (after Sync or Scan, or on a later visit) | `--motion-count-duration` | ease-out cubic | final value only |
| Toast: rises in at the bottom center and leaves after 5 seconds, or 8 with an action (undo); it holds while the pointer rests on it or focus is inside it and resumes with the time left. The toast takes its own clicks: its region lets clicks through to the page, the toast never does | `--motion-standard-duration` | `--motion-ease-out` | none |
| A Pinned Session unpinned from its list slides out before the list updates; one restored by undo is outlined like a located message | `--motion-standard-duration`, then `--motion-located-duration` | `--motion-ease` / `--motion-ease-out` | instant |
| Loading placeholder inside the owning region | no shimmer; static placeholder with text | — | same |
| Live indicators (running dot, braille spinner, cursor) | `--motion-spinner-frame` per frame | steps | still glyph |
| Home sculpture | `--motion-sculpture-duration`, once per entry | `--motion-ease-scene` | final frame |

The entrance, rising bars, the segment glide, the rail underline, the scan pass and the dashboard's bar and number continuity run through the Web Animations API, so no class or style is written into the page. Counting numbers rewrite their text until they settle (`LocalBrainMotion.settled`); a screen that compares its rendered DOM with a fresh server copy, such as the Sessions Dashboard refresh, compares only after that.

Measured contrast (WCAG, minimum against `--page-bg`, `--surface-default`, `--surface-muted` and `--surface-disabled`): light text primary 15.0, secondary 8.2, tertiary 5.3, warning 4.9, info 5.0, danger 5.4, control boundary 3.2; dark text primary 13.8, secondary 8.3, tertiary 5.4, warning 9.2, info 8.3, danger 7.5, control boundary 3.4. Each feedback and profile text color reaches at least 5.0 (light) and 7.2 (dark) on its own surface. Stage ink 10.3, dim 5.3, accent 9.6, warn 8.8, error 7.0 against stage surfaces. The primary action is 18.8 (light) and 18.2 (dark).

Semantic status families are fixed:

| Family | Surface | Text and icon | Border |
|---|---|---|---|
| neutral | `--surface-muted` | `--text-secondary` | `--border-subtle` |
| info | `--surface-info` | `--text-info` | `--border-info` |
| brand | `--surface-brand-soft` | `--text-brand` | `--border-brand` |
| success | `--surface-success` | `--text-success` | `--border-success` |
| warning | `--surface-warning` | `--text-warning` | `--border-warning` |
| danger | `--surface-danger` | `--text-danger` | `--border-danger` |

Provenance separates provider identity from profile color. Session profile
identity is the existing numeric source ID; several configured Sources may share
one provider adapter. Provider letters are `CL` for Claude and `CX` for Codex.
The saved palette choice controls record-cue color through
`--surface-profile-{color}` and `--text-profile-{color}`, independently of provider
or a personal/company name. These rules apply across Session inventory, Pinned
cards, detail headings, Subsession/child projections and Sessions Dashboard.
The Constellation inspector identifies the provider and profile as text.
Color within the Space field identifies branches and focus.

Provider-only provenance roles apply to consumers without `data-profile-color`:

| Source | Surface | Text and icon | Border | Fallback |
|---|---|---|---|---|
| Claude | `--surface-source-claude` | `--text-source-claude` | `--border-source-claude` | `CL` plus accessible configured label |
| Codex | `--surface-source-codex` | `--text-source-codex` | `--border-source-codex` | `CX` plus accessible configured label |
| Other or unknown | `--surface-muted` | `--text-secondary` | `--border-subtle` | readable source-kind label |

Profile-aware Session record cues carry `data-profile-color`. A saved palette
choice takes precedence; the default palette is Claude orange, Codex green, and
unknown or missing profile gray. Their background and text use the profile roles
above, and their border uses the same profile ink; Sessions inventory rows and pins show the ink without the fill on a `--border-section` outline (study cue); the reader's location line shows the same cue as the lists, and detail Subsession rows show a cue only for a Subsession from another source. These record-cue rules do not
replace the provider-only roles for consumers without that attribute.

Provenance color identifies origin only. It never communicates health, success,
failure, selection, confidence, or action priority. When source identity and a
product state appear together, each keeps its own label and structural role.

Configured source names remain in accessible text, so color or initials never
carry account identity alone. Ordinary cards, Pinned cards, detail headings and
detail Subsession rows omit that name visually; source controls and composition
continue to expose configured readable labels where comparison requires them.
Detail Subsession rows preserve the inventory-family scan order of question
count, event count, then activity date after the title and source-native identifier.
The [profile cue controls](#user-managed-session-profile-cues) define palette
geometry, interaction and source-filter presentation.

## 7. Layout Rules

### App Shell

- Above 920px, the shell is a two-column grid with a 220px left navigation and a fluid workspace.
- From 701px through 920px, the navigation narrows to 188px and supporting columns move into the main flow when they would compress primary content.
- At 700px and below, the shell becomes a single block. Navigation becomes a horizontally scrollable top region and the workspace header remains sticky below it. A remembered collapsed rail applies only above that width, and the collapse toggle is not offered at it.
- The sidebar is sticky and viewport-height on desktop. The document owns page scrolling; the main workspace does not create a competing page-level scroll container.
- The workspace header is sticky and 48px on desktop. On narrow web viewports it grows to at least 54px to contain 40px touch controls; native fixed titlebars keep their 48px frame. Its brand mark links to Home (`/`).
- Its left slot provides icon-only Back and Forward controls with accessible names and shortcut tooltips. Direction controls keep their stable enabled/disabled slots; global search and its keyboard hint remain at right. On the macOS host this shared bar integrates into the overlay titlebar with native traffic-light space; it does not also occupy an in-content row. Browsers keep the page toolbar. The sidebar toggle sits beside the brand, outside the home link. Collapse is per-window state that retains a compact icon rail and an expand control, with all available destinations, active state and accessible names intact. The body owns the page h1. Repeating section-location labels are omitted. Back follows the [app navigation contract](../project/navigation-and-history.md). Docs contents use Contents/목차 beside their scoped language option.

The sidebar footer contains Docs and Settings; omit decorative online/privacy slogans.

Shared navigation uses the bundled 9×9 pixel icon set: one 9×9 grid per icon,
drawn at 18px (an integer 2× scale) inside the 20px icon slot with crisp edges
and `currentColor`, plus the existing desktop/touch hit-area tokens. Docs uses a
pixel question-mark icon. Icons are decorative beside accessible destination
names; an icon without visible text carries its own accessible name. Numbers do
not stand in for menu meaning. Each glyph pictures its destination's subject, such as
rising bars for Dashboard and a usage gauge (a dome with a needle) for Sessions
Dashboard. New icons are drawn on the same grid; mixing an
outline or filled vector icon family into the shell is not allowed.

The brand mark is the D2 inverted-B: a pixel `L` beside a solid green block with
a `B` cut out of it, drawn on its own 16px grid for the favicon. The wordmark
uses `--type-pixel-font`. The favicon is a forest-gray tile with corner pixels
removed, the light `L` and the green block, in SVG, 16px and 32px PNG, ICO and
a 180px touch icon; the tile keeps the mark visible on any tab-strip color.

Shell hover help anchors to the control, never cursor coordinates. Present action
text and individual shortcut keycaps separately, without parentheses. Use one
shared tooltip with delayed pointer entry, keyboard focus, Escape dismissal,
hoverable content/gap, viewport containment and no competing native title. It
never takes focus or changes layout. Modal ownership, resize, blur and navigation
dismiss it. Scroll dismisses pointer help; Tab-induced menu scrolling reanchors
keyboard help, while explicit wheel/key movement dismisses it. Composition keys
remain input-owned. The tooltip stays invisible during measurement; show it only
after stylesheet readiness and valid control-relative coordinates. Use the layout
viewport so scrollbars cannot squeeze an edge hint or change its wrapping. Its color, border, radius and elevation reuse shell tokens.

Content hover help uses the same shared tooltip and appears only where something is
hidden: an icon-only control's name, a value cut with an ellipsis (only while it is
cut, `data-tooltip-overflow`), a shortened time's full stamp, or a reason that
explains a state that is not ordinary. Status words, provenance cues and visible
labels carry no hover, and screens use no native `title` tooltip.

Shared-shell hint refinement: omit redundant help on the search field and Search
submit/link; keep the visible search shortcut badge. Disabled Back/Forward use a
not-allowed cursor while retaining the same short action/keycap hover help.
Omit no-screen explanation text; disabled directions remain non-actionable.

### Navigation Model

The persistent navigation has three groups. Available destinations follow the edition and feature admission rules:

- **Overview:** Learning Dashboard, Sessions Dashboard. Home (`/`) is reached through the brand mark and is not a navigation row.
- **Workspace:** Auto Work, Workstreams, Terminal (supported macOS app/development web), Sessions, Atlassian, Local Contexts
- **System:** Sources, Schema

The shared chrome speaks English: navigation rows and their tooltips (including **Auto Work** and the footer's **Docs** and **Settings**), the brand's `Home` hint, the sidebar toggle (`Collapse sidebar`, `Expand sidebar`), **Back** and **Forward**, the breadcrumb landmark, the skip link and the header search field. The pages they open keep their own copy.

Active navigation uses semibold text, the raised surface, a 3px green start-edge indicator and a green (`--signal`) icon. Pointing at another row uses the lighter hover surface, so a hovered row never reads as current. Group labels use the pixel label role. Narrow navigation preserves every destination, supports horizontal scrolling, and keeps the active item visible.

Detail screens (Session, Subsession, Session workflow, Local Context document, Workstream, Run, Atlassian item, learning note and lesson, search evidence) show their location in the app header after the back and forward controls: the section, any parent, then the current item, separated by `/` in `--border-section`. Ancestors are links in `--text-tertiary` (at most 12rem each); the current item is `aria-current="page"` in `--text-secondary` and truncates first. The location hides at 920px and below, where in-page back links remain. List screens show none.

The shared footer places Docs immediately above Settings. Compact layouts keep
both utilities reachable while hiding nonessential footer status text. Product
Docs retain the app shell and a compact current-topic contents list beside the
reading area; at 920px and below the contents enter normal flow. English guide
prose uses the shared Markdown and reading-width/type roles, with local table
overflow rather than page-wide overflow. Docs do not create a separate visual
system or require setup/model installation for reading.

Sessions owns two mutually exclusive local inventory views: `Sessions` is the default and `Projects` is its Session-derived path grouping. Their selected indicator may move with the shared motion roles, but the visible label and matching programmatic current state remain authoritative under normal and reduced motion.

The default Sessions list keeps its rows and recall rail. A single
`Constellation` button opens a large modal dialog over that list and retains
the source and workspace scope. Use Graph Atlas Space for the field, its
direct manipulation controls, time strip and branch keys. Render luminous
cores, density-aware halos and continuous background light. Keep the
surrounding dialog and its Explore and Adjust panels in the host theme.
Geometry and light are adjustable reading aids. Only recorded Sessions
can appear as stars. The [surface contract](surfaces/sessions-chart.md)
owns the gestures, placement and camera rules.

### Content Width And Rhythm

- The application canvas is capped by `--shell-content-max` and centered inside the workspace.
- Standard page padding uses the page spacing roles; narrow padding uses `--space-page-inline-narrow`.
- Long-form Session and Document content uses `--content-reading-max`.
- The Session reader's column is the Sessions list's column (the page frame less `--layout-side-width` and `--space-layout-gap`) and is also its line measure: conversation text fills each message frame, at its widest (792px, from about a 1400px window with the navigation open) about 58 Hangul widths (1em each) a line inside a final answer's frame and about 49 at a 1280px window with the navigation open, and no frame is wider than its text.
- Search results use `--content-search-max`.
- Filter rails use `--rail-filter-width`; contextual action rails use `--rail-context-width`.
- Browse surfaces may be fluid. Reading surfaces must not stretch into an uncomfortable full-width line measure.

### Density

- Default rows use `--row-min-height`, `--space-row-block`, and `--space-row-inline`.
- Compact metadata may use caption or micro type, but interactive labels use label type or larger.
- Dense views hide secondary columns or move them below primary content before reducing type size.
- Repeated cards and rows keep metadata zones aligned despite variable title or summary length.

## 8. Product State To UI Mapping

Every persisted or user-visible derived state has one semantic family and a text label. New domain states require a mapping here before appearing in templates.

### Domain States

| Entity | State | Family | Structural treatment |
|---|---|---|---|
| Workstream | `active` | success | default emphasis |
| Workstream | `paused` | warning | muted secondary content |
| Workstream | `done` | neutral | muted; remains discoverable |
| Workstream | `archived` | neutral | excluded from default listing |
| Thread | `active` | success | default |
| Thread | `blocked` | danger | labeled accent and visible blocker |
| Thread | `paused` | warning | muted |
| Thread | `done` | neutral | muted |
| Suggestion | `pending` | brand | review actions visible |
| Suggestion | `accepted` | success | resolved treatment |
| Suggestion | `rejected` | neutral | resolved and restorable |
| Suggestion | `superseded` | neutral | inactive historical treatment |
| Run | `prepared` | neutral | configuration ready |
| Run | `queued` | info | waiting indicator |
| Run | `running` | brand | activity indicator plus text |
| Run | `cancelling` | warning | stop-in-progress label |
| Run | `cancelled` | neutral | terminal treatment |
| Run | `completed` | success | terminal treatment |
| Run | `failed` | danger | error and recovery context |
| Run | `interrupted` | warning | terminal interruption context |
| Local Context | `pending` | info | awaiting first scan |
| Local Context | `ready` | success | readable |
| Local Context | `unreadable` | danger | reason visible |
| Local Context | `error` | danger | error and recovery action |
| Local Context | `missing` | warning | missing path visible |
| Source file | `ok` | success | no warning treatment |
| Source file | `error` | danger | contributes to source error count |
| Session original presence | `PRESENT` | neutral | original confirmed; ordinary detail label, independent from parsing success |
| Session original presence | `MISSING` | warning | original absent; retained list/detail/pins remain usable |
| Session original presence | `UNKNOWN` | neutral | unverified or inaccessible; bounded reason/check time, retained reading stays usable |
| Session path presence | `1` | neutral | recorded path found at the last scan; detail `Path` reads `Available` in the same vocabulary as `Source` |
| Session path presence | `0` | warning | recorded path gone; `Path missing` in rows, `Missing` under the detail `Path` label; reading and pins stay usable |
| Local resource | available | success | normal link treatment |
| Local resource | missing | warning | historical path remains visible |
| Natural search | `disabled` | neutral | preparation action with local scope |
| Natural search | `model-missing` | warning | installation guidance; never an empty result |
| Natural search | `preparing` | info | aggregate progress and cancellation; preserve query/focus |
| Natural search | `partial` | warning | current evidence remains usable; refresh guidance |
| Natural search | `failed` | danger | bounded explanation and retry |
| Natural search | `ready` | success | ordinary search availability |
| Natural search | `no-data` | neutral | eligible source setup/Sync guidance |
| Natural search | no-match | neutral | query-specific empty result with applied conditions |
| External Source Instance capability | `current` | success | remote maintenance action may be offered |
| External Source Instance capability | `unknown` or `stale` | warning | identity remains visible; remote action unavailable pending inspection |
| External Source Instance capability | `disabled` or `unavailable` | neutral | local inventory remains visible; remote action unavailable |
| External Source Instance capability | `unauthorized` or `error` | danger | bounded reason and recovery context remain visible |
| Atlassian link/document freshness | `current` | success | last successful check remains visible |
| Atlassian link/document freshness | `due` or `stale` | warning | advisory label; never implies an automatic refresh |
| Atlassian link/document freshness | `unknown` | neutral | no successful check evidence |
| Atlassian link/document freshness | `unavailable` | danger | last-known local record remains visible |
| Atlassian local Sync outcome | `new` | success | newly registered local link/document count; source units remain separate |
| Atlassian local Sync outcome | `reused` | info | existing local link/document or evidence reused without remote confirmation |
| Atlassian local Sync outcome | `skipped` | neutral | bounded excluded-source or target reason remains inspectable |
| Atlassian local Sync outcome | `unavailable` | warning | prior evidence remains; source synchronization or retry guidance stays visible |
| Atlassian local Sync outcome | `failed` | danger | bounded local failure and same-action retry remain visible |
| Atlassian URL-derived structure reference | `available` | success | current local Session or Local Context evidence remains visible beside the stable URL-derived provenance cue |
| Atlassian URL-derived structure reference | `unavailable` | warning | retained reference remains visible while its current local evidence source cannot be read |
| Atlassian URL-derived structure reference | `archived` | neutral | direct history remains inspectable after all owning evidence has disappeared; default inventory and Search exclude it |
| Terminal process | `running` / `exited` | neutral | confirmed shell exit removes its GUI view; cleanup/input faults remain inspectable; × ends and removes its owned process |
| Terminal service | `running` / `stopped` | neutral | service controls are distinct from ending a terminal |
| Terminal service | `unknown` / `incompatible` | warning | preserve the last screen; require a confirmed connection or explicit stop/restart |
| Terminal view | read-only / disconnected | neutral / warning | name ownership or connection state; offer explicit takeover or reconnect |
| Terminal tab | background | neutral | omitted from the workspace, retained in the management list with reopen/end actions |

### Derived And Transient UI States

- Source inventory shows **healthy** when `error_count` is zero and **error** when it is nonzero. These are derived labels, not persisted source states.
- Checkpoint review-needed treatment uses warning and a text label; it is not a Checkpoint status value.
- Loading uses a bounded skeleton or progress region on `--surface-muted`.
- Scanning or working uses info treatment and explicit working text.
- Empty uses neutral treatment, a concise explanation, and at most one primary recovery action.
- Auto Work uses warning plus `품질 미평가` for inferred experimental groups;
  this is not a work lifecycle or confirmation state. Sample coverage, unassigned
  wording, expired/changed evidence and refresh failures remain separate labels.
- Full-history affinity uses neutral `current`/`empty`/`missing`, info `busy`,
  warning `stale`/`expired`/`selection-stale`/`unavailable`, and danger `invalid`
  treatment with explicit text. `current` means source-revalidated, not correct
  work organization. Similarity edges are undirected; group labels are source
  examples, never confirmed categories. Selection uses brand plus `선택됨` and
  `aria-current`, independently of source origin or inferred authority.
- Disabled controls retain their label and use disabled action tokens and opacity.
- Focus and selection remain visible independently of hover.
- Workflow Focus `selected` uses a brand boundary plus the visible `선택됨`
  label and `aria-pressed`; `related-path` uses emphasized directional edges,
  while unrelated retained context may use muted opacity without disappearing.
- Workflow Focus `unconnected` and `partial` use neutral and warning treatment
  with explicit explanatory text and retained/observed totals. Neither is a
  persisted lifecycle state, and `unconnected` never means completed.
- Workflow Focus `missing`, `ineligible`, and `unexpected-error` use bounded
  neutral, warning, and danger treatment respectively, always with a local
  Session or Sessions destination and no implied source refresh.
- Workflow Focus `user-confirmed` uses a persistent structural boundary and
  explicit authority text on the affected Episode or relation; color, glow, or
  transient success feedback never carries confirmation alone. A correction
  failure leaves the prior map visible and places recovery beside its owning
  form.

Running and working indicators may animate with motion tokens. Under `prefers-reduced-motion: reduce`, they become static labeled indicators and transitions resolve with `--duration-instant`.

## 9. Core Components

### Buttons And Links

- **Primary:** `--action-primary-bg`, `--action-primary-fg`, `--radius-control`, control spacing roles, and `--control-min-height`. One primary action is allowed per action group. Its hover moves one step toward its text color, never to the accent; disabled it shows no hover and a not-allowed cursor, and a busy action shows progress.
- **Icon and text actions:** a disabled icon control (Back, Forward) is a bare glyph in `--text-disabled`, with no fill or fade. Pixel icons keep their 18px (2×) size inside icon buttons; a 9px (1×) glyph sits beside label text. Text actions and a section's own link are `--text-secondary` at label size, underlined when pointed at, with at least a `--control-target-min` (24px) target; no action is blue text.
- **Secondary:** `--action-secondary-bg`, `--action-secondary-fg`, and `--action-secondary-border`. Its label identifies it, so the light outline is the section weight (`--color-paper-400`) rather than a field boundary.
- **Ghost/text:** transparent surface with `--action-ghost-fg`; used for low-risk utilities and secondary navigation.
- **Danger:** `--action-danger-bg` and `--action-danger-fg`; used only when the action is destructive or removes persisted organization.
- **Disabled:** disabled action tokens; disabled state is never represented by opacity alone.
- All variants use the shared focus ring. Link text uses `--text-link` and remains distinguishable without color alone when embedded in body copy.

### Inputs And Forms

- Text, search and URL fields and selects are `--control-min-height` (32px) on desktop and the touch height at the narrow breakpoint; a focused field shows `--focus-ring` on its border.

- Inputs use `--surface-default`, `--text-primary`, `--border-default`, `--radius-control`, and control spacing roles.
- Focus uses `--focus-ring` and `--focus-ring-soft`; error uses danger text and border tokens.
- Labels remain visible when fields contain values. Placeholder text does not replace a label.
- Form groups align labels, controls, helper text, and errors. Two-column forms become one column at the narrow breakpoint.
- Monospace is limited to paths, identifiers, code, and machine-oriented values.
- General-settings dropdowns share the same compact width, below-trigger menu, disclosure cue and selected checkmark. `--settings-select-width` caps the control at six touch-control height units (240px at the default scale); the control and matching menu shrink to the available pane width. Helper text keeps the wider form reading measure. The source-tool and Context-kind selectors share this below-trigger menu. Settings fields and action buttons use the desktop 32px control role, 40px at the narrow breakpoint, and centered action labels. The dedicated Sync pane groups Session and Local Context schedules, each with a single dropdown for 10/20/30/60 minutes, then Off. Sync sizes the same control family to the label, disclosure and selected marker (about 79px at the default scale), expanding for longer saved values; its menu matches that width. Off preserves the saved interval; choosing minutes enables that schedule. Omit the range/runtime help sentence.

### Cards And Panels

- Cards use `--surface-default`, `--border-subtle`, `--radius-card`, `--space-card`, and `--elevation-card`.
- Panels use `--surface-default`, `--radius-panel`, and `--space-panel`; they may omit elevation when the border or surrounding surface already establishes containment.
- Page composition follows the Phosphor Desk study on every route. Each page heading is a masthead: a pixel eyebrow in `--text-tertiary`, the title, the description and one `--border-subtle` bottom hairline. Compact count summaries (`.metric-band.compact`) read as one readout line, Korean labels in the UI face and numbers in mono, with the hairline after the readout when it follows the heading. Page-level panels (explorers, rails, result panes, analysis and editor panels, source cards, tables), list bodies (search results, planned connectors, resource tables) and the idle Atlassian Sync region are flat sections under a `--border-section` top hairline with no side padding, background, radius or shadow. Empty and neutral states are a left-aligned paragraph under a `--border-subtle` rule, not a box. Headline numbers (the Sessions Dashboard usage summary) are one strip between `--border-section` rules, cells divided by `--border-subtle`, labels in `--text-tertiary` and values in mono at `--type-reader-title-size`. Contained surfaces remain for conversation messages, dialogs, menus, tooltips, status notices and inline cards inside a section. The first section after the masthead, or after the compact readout that follows it, starts without its own top rule, so one rule separates the head from the body; a heading inside a section is a plain row, and a sticky one sits on the page ground.
- Sizes follow the study, not only its colors. Pages are capped by `--shell-content-max` (1180px) with `--space-page-gutter`; page titles use `--type-page-size` (34px, -0.04em) and the Session reader title `--type-reader-title-size` (30px). Navigation items are 34px with 13px medium text in `--text-navigation-muted`. Toolbar controls are slim and share one outer height, `--control-toolbar-height` (28px): link menus, toolbar and page-heading buttons, date fields and segmented trays, whose choices are `--control-segment-height` (22px) with 13px medium text in a `--surface-subtle` tray with a `--border-subtle` outline; the selected choice is `--surface-default` with a `--border-section` ring, not an elevation shadow, and no dividers separate choices. Other buttons and inputs keep `--control-min-height` (32px). Sessions rows keep one height and fixed right tracks, so every title ends at one edge and counts line up: the provider cue centered on the row, a 15px semibold title, then one mono 12px second line in `--text-tertiary`: the path, `Path missing` in warning ink when the path is gone, the branch after the inline branch glyph (`--icon-size-inline`, 9px), and `Source missing` or `Source unverified` when the original is not present (a state names its subject wherever no column label does). The right tracks are the Subsession menu (the Subsession count with a caret, an empty slot when the row has none), the question and event counts as number then unit (`58 questions`, `1 event`: mono numbers, UI-face units, singular for one), a mono 16-character date and a 28px pixel pin. A row has no native tooltip; pointing at it draws the title's underline instead of repainting the row, while pointing at the title itself shades it as an editable field (`--surface-hover`, never an outline, in both themes). Pinned rows, question-jump rows, related materials and rail tabs likewise change only their text when pointed at. A pinned pin is `--text-strong` with a filled head, an unpinned one `--text-tertiary`. Inventory provenance cues keep the saved profile color as ink without a fill, on a `--border-section` outline. The reader takes the Sessions list's frame: a fluid column beside a `--layout-side-width` (260px) rail, `--space-layout-gap` (32px) apart, so the conversation lines up with the list and the rail with Pinned Sessions at every width. Its location line, title, info strip, Subsession list, conversation and rail follow [Session Reading Design](surfaces/session-reading.md#reader-composition).
- Browser surfaces carry the palette: selected text uses `--surface-brand-soft` with `--text-strong`, inputs use a `--signal` caret, and scrollbars take `--scrollbar-thumb` on a transparent track, thin in inner lists (pins, rail lists, menus, chart and table scrollers).
- A filter whose choices can grow (Session sources and profiles) is a link menu, not a segmented control: a `<details>` trigger with the filter icon, the current choice and a caret, and a menu of links under `--layer-menu` with the current link marked by `aria-current` and the brand-soft surface. Profile colors are drawn by CSS dots so live profile updates can rewrite link text. Outside clicks and Escape close it. Sessions/Projects stays segmented. Constellation is a separate action. A menu opens from its trigger's edge, start-aligned by default and end-aligned (`.align-end`) at a toolbar's end, and is as wide as its options with the trigger as minimum. With a side column, the toolbar shares the content grid: the filter ends at the list's right edge and the primary action sits over the side column.
- Hover may move from resting to raised elevation without layout shift.
- Selected cards use brand border treatment plus an explicit selected label or control state.

### Lists, Tables, And Grids

- Lists use row spacing roles and `--divider-row`; the final row does not duplicate the next surface boundary.
- Session profile and Local Context settings list their rows open under one
  `--border-section` rule, each closed by `--divider-row`, without a card surface,
  border or elevation; a row being dragged lifts on `--surface-overlay` with the
  floating-panel outline and overlay elevation. Keep the resting rows untinted in hover, focus and drag;
  control-level focus rings, a visible
  drag handle and a clear insertion line expose independent movement. While dragging,
  the whole row follows the pointer over a reserved slot and neighboring rows
  transition into position using the shared motion roles. Scroll the pane near its
  edges; cancellation restores the original order. Keyboard movement uses the same
  visual continuity. Reduced-motion preference removes decorative transitions.
  Keep separate Edit and
  Unregister actions per registered profile and a separate Add action. Row buttons
  use compact label type and control-gap inline padding, retaining shared minimum
  control heights; narrow rows place actions below the identity. Keep names and collection paths primary;
  show errors and disabled registration state without repeating healthy machine
  status. Add/Edit replaces the list with the shared form inside the same pane.
  Make agent home the primary path and show its derived record location. Keep
  custom session folders in a disclosure, open when an override exists; retain
  same-source confirmation beside a changed collection path. Use Tool, Profile name,
  Home, Custom session folder and Session folder labels. Required markers in `--text-danger`
  match actual input requirements. The name placeholder follows the selected tool,
  without replacing entered names. Unregister uses a compact named confirmation
  dialog with Cancel initially focused, explicit consequences and row-focus return.
  Keep the underlying settings dialog inert while that confirmation is open.
  Field labels, focus, validation and save/skip authority remain intact in first-use setup.
- Local Context settings reuse the row identity/path/action family. Omit routine
  document counts and healthy status; keep pending, unreadable, missing and failed
  states visible. Add opens a separate in-pane editor with Cancel; leaving or
  reclicking the category clears the draft, while wizard Back retains it. The optional
  Notes action appears in the editor only when Notes is not registered. Context
  unregister uses the same named in-app confirmation family from settings and the
  explorer, preserving Cancel-first focus, busy/error behavior and focus return.
- Dense tables use stable column zones, a subtle header surface, and row labels that remain available when secondary columns hide.
- Text in different faces or sizes on one line shares a baseline. Flex rows align on the baseline
  and table cells use `vertical-align: baseline`. A mono value centred beside UI-face labels
  carries a zero-width UI-face strut. A boxed text cue (`CL`, `CX`) sets its text on that
  baseline. Dots, icons and controls centre on the text.
- At the narrow breakpoint, a table either keeps the minimum meaningful columns or converts each row into a labeled card. Horizontal scrolling is reserved for data whose column comparison is essential.
- Variable titles and summaries truncate only inside an explicit bounded zone. Full values remain available through the destination, disclosure, or accessible label.
- Repeated cards align footer metadata independently of variable body length.

### Navigation, Tabs, Chips, And Status Badges

- Navigation items share one geometry and active-state treatment within their region.
- In-content navigation and master lists (Docs contents, Schema areas and tables, document and Atlassian trees, selected result rows, chart and map selections) mark the current or selected item with `--surface-brand-soft`, a green start edge or brand border, and primary text; `--surface-info` belongs to the info status family and never marks selection. Hover uses a neutral surface. Constellation uses its [field and focus roles](surfaces/sessions-chart.md#layout-and-interaction) inside the figure.
- Tabs represent mutually exclusive views; filters or tags use chips. A visual chip must not imply filtering unless it is interactive.
- Status badges use only the six semantic status families from Section 6 and always include readable text.
- Pills are limited to counts, compact filters, and status tokens; ordinary buttons and fields use `--radius-control`.

### User-managed Session profile cues

Session record cues follow the [provider/profile semantics](#6-semantic-tokens)
above. Settings use a compact diagonal
tag trigger and a vertical menu of horizontal tags with the point and hole on the
left. Match the menu frame to the trigger background's left and right edges, and
match the horizontal/diagonal painted glyph widths and both edges. Choices retain
accessible color names and radio selection without color-name hover tooltips;
a profile-colored outline and quiet fill indicate the selected color without a
check column. Keyboard focus remains distinct from selection, including arrow-key
navigation after a pointer open. Decorative tag glyphs pass pointer hits through
to the owning button so WebKit does not infer keyboard focus from an SVG hit.
The frame uses the
trigger's control width (32px by default, 40px in the narrow layout); choices fill
the space inside its border. Keep content-sized height and no inter-choice gap or
padding. Fine-pointer choices are 24px high (control height minus control gap);
coarse-pointer choices retain 40px height. This compact palette exception does not
resize other controls. Short-window scrolling has no width-consuming scrollbar
gutter; all choices remain reachable by scrolling and keyboard focus.
Source filter toggles use saved names without color dots or badges; names distinguish
same-provider profiles. TOML array order governs profile filters with All first.
Color choices use the profile roles above. The compact palette opens directly below
its tag trigger, above surrounding content; viewport space bounds its own scrolling.
Outside interaction, Escape, category change and movement of the anchor close it.
Up/Down and Home/End move through choices; Escape returns focus to the trigger.
Selection closes the palette and preserves existing saved-color/readback behavior;
reordering supports both a drag handle and keyboard, returns focus to that handle
and preserves the active numeric filter.

### Search And Filters

- Global search remains available from the shared header.
- Atlassian is the bounded exception that replaces the shared-header query
  with one surface-local query while its route is active. The shared header
  keeps its normal height, navigation alignment, and surrounding geometry so
  entering or leaving Atlassian does not read as a shell replacement. No
  Atlassian state may expose both query owners at once.
- Page search and filters preserve the user's query and selection when navigating between list and detail views whenever the route supports it.
- A zero-result state distinguishes “no data exists” from “no data matches these filters.”
- Filter rails become in-flow controls before they reduce the primary content column below a readable width.

### Dialogs And Drawers

- Dialogs use `--surface-overlay`, `--surface-scrim`, `--radius-dialog`, and `--elevation-overlay`.
- Floating panels (link menus, the Subsession dropdown, Terminal and Docs language menus, Settings selects and the toast) share `--surface-overlay` and one `--border-section` outline in both themes, with their raised or overlay elevation.
- Drawers use `--radius-sheet` on exposed corners and `--drawer-max-width`.
- Overlays trap focus, expose an accessible name, close through an explicit action, and restore focus to the trigger.
- Destructive confirmation states state the affected object and consequence.
- Settings speak in the app shell's voice: the dialog title uses the pixel panel
  face, its rules have section weight, the category rail reads like the app
  navigation (`--surface-navigation`, `--text-navigation-muted`, the current
  category on `--surface-navigation-active` with the green start edge), and a
  group of settings is open rows under one `--border-section` rule. Form fields
  keep their 3:1 boundary.
- Settings use a compact centered dialog: `--settings-width` and `--settings-height`
  cap it at 18 by 14 touch-control height units (720 by 560px at the default scale),
  shrinking within the viewport. The desktop category rail uses four such units
  (160px). The header and close action stay visible while the content pane owns
  vertical scrolling. At the shared 700px narrow breakpoint, categories become a
  horizontal scrollable row. Changing categories starts the new pane at its top;
  controls and text size retain the shared geometry. Leaving or reclicking the Session-source category discards its unsaved editor and returns to its list; wizard Back retains its draft.
  Save/error feedback is brought into view in the scrolling pane.
- Settings reads use a quiet header status that does not displace the content.
  Initial preference labels reflect the server-resolved values and stay disabled
  until their revision is ready. Unreadable registration and confirmed empty
  registration are distinct; read failures persist across category changes with
  retry. Model actions follow their own confirmed readiness.
- The About category uses a quiet identity row: existing LocalBrain mark, product
  name and application version. Keep the shared settings shell and type roles;
  omit operational paragraphs and reference-only licensing/build claims.
- First-use setup extends the same compact settings dialog above the real main
  surface. Keep a quiet header, a single content stage and a stable footer with
  Previous/Next/Skip above four small progress dots. Current progress uses shape
  and tone plus `aria-current` and accessible step names; dots are indicators,
  not shortcuts past form saves. Use existing control, type, spacing and surface
  tokens. Crossfade the content with a small directional offset using shared
  motion roles, isolate both panels during the handoff and focus the new heading
  afterward. Reduced motion swaps immediately. The main surface is inert before
  initialization. Optional skip and Set up later remain visible; failed writes
  retain the current step. At the shared narrow breakpoint, forms become one
  column and the footer can wrap without horizontal overflow.
- Before setup JavaScript initializes, the same settings frame provides a
  server-rendered preparation surface and an ordinary current-URL reload link
  above the inert main surface. Only the initialized modal handoff removes this
  preparation surface; asset failure must leave recovery usable.

### Empty, Loading, Error, And Working States

- Empty states explain what is absent and provide one relevant recovery path.
- Loading and working states remain inside the owning panel, list, or console; the persistent shell stays stable.
- Errors preserve the user's entered data and show a retry or correction path when recovery is possible.
- Skeletons match the approximate final content shape and do not pulse under reduced motion.

### Technical Content And Run Console

- Paths, identifiers, source excerpts, and Run output use mono type roles.
- The Run console uses `--surface-code`, `--text-inverse`, reading line height, and an independently scrollable output region inside the page.
- Markdown reading code uses the separate `--surface-code-reading`, `--surface-code-reading-header`, and `--text-code-*` roles. Its calmer syntax palette supports sustained reading and does not repurpose brand, status, provenance, or Run-console semantics.
- Learning-article code reuses those reading roles, with a language caption, line numbers, literal excerpt range and local horizontal overflow. Diff +/− markers carry change meaning independently of syntax color. Articles use the existing reading-width bound, `--type-prose-size` for sustained prose and native section typography. Numbered sections and connected paragraphs form the main reading flow; a quiet contents/reference rail sits alongside on desktop and references follow the article at the shared compact breakpoint. Heading levels follow the containing page.
- Console status, cancellation, errors, and completion remain outside or above the output stream so they do not disappear in long logs.
- Raw local paths wrap or truncate safely and never force the page wider than its container.

## 10. Core UI Patterns

### Persistent Shell

- Navigation and header remain visually stable across route changes; only the
  active location and contextual actions change.
- All sidebar destinations, including Sessions, Sessions Dashboard and Terminal,
  share the48px desktop header and32px search control with label typography.
  Narrow inputs keep40px touch targets; web headers may grow to contain them.
  Native fixed titlebars retain their48px frame with no block padding, keeping
  touch controls inside and content/sidebar offsets aligned. Search scope,
  shortcuts and ordinary page content/scroll remain unchanged.

### Workstream Hierarchy

- Workstream identity and status lead; Threads, checkpoint state, linked
  resources, Suggestions, and Runs follow in that order of responsibility.

### Browse And Inventory

- State shows only when it is not ordinary: an ordinary completed source scan carries no badge, and a Projects row says a missing path in words without a state dot. Sources cards use the outlined provenance cue, Projects rows name the folder over its full path, and inventory figures and times read in mono.
- Session title overrides use the existing heading typography and baseline.
  Pointer activation keeps a collapsed caret at the clicked text position;
  keyboard activation starts at the end. Pointing at a title shades only the
  title, its text width plus `--space-compact` on each side, with `--surface-hover`
  and no outline; editing widens the field to the line. Both keep the surrounding
  geometry stable.
  Clicking the title edits in place, independently of card navigation, pin and
  Subsession controls. Normal and editing states keep row geometry; pending,
  cancellation, clear-to-source and failure/retry states have truthful feedback.
  Source provenance and inventory filter/page/scroll context remain visible.

- Headings, filters, counts, rows or cards, and bounded empty states form one
  scan path.
- Sessions and Projects follow the Phosphor Desk study's inventory composition.
  The masthead (pixel eyebrow in `--text-tertiary`, title, one-line description)
  ends with a readout of inline counts instead of metric cards: labels in
  the UI face, numbers in mono, and `--text-warning` only on a nonzero problem
  count. One subtle hairline closes it. One toolbar row holds the view switch and
  the display and source filters, with the primary action at its end; it wraps at
  narrow widths with the filter and action sharing the last line. Rows sit flat
  under a `--border-section` top hairline with `--border-subtle` row hairlines,
  alternate `--surface-band` bands and `--surface-hover` on hover or focus, and
  `--radius-flat` corners. A Sessions row is two lines. The title line ends in
  fixed tracks for the Subsession menu, counts, date and pin, so every title ends
  at one edge. Above the 700px breakpoint the second line runs the row's full width
  in three mono tracks: the path, sized to the page's longest path (at most 40
  characters and 45% of the line) and cut at its start so the project folder
  stays; the branch, which so starts at one place on every row of the page and
  ends with an ellipsis when cut; and, at the line's end in `--text-warning`, one
  phrase for a missing path or original: `Path missing`, `Source missing`, or
  `Path, source missing` when both (spoken "Path missing, source missing"). The
  narrow layout stacks the state under the path. Provenance cues are compact and keep their profile
  color. Side sections are flat under a `--border-section` hairline with pixel
  headings in `--text-tertiary`. Mono is for numbers, paths and identifiers, not
  labels. The Sessions list, Projects view, Constellation and Session and Subsession
  details speak English in their own labels, notices and accessible names;
  owner and source content (titles, messages, paths, names) keeps its language.
- Pinned Sessions follows the study's pin list: each workspace heading is a
  disclosure button (a caret, the folder glyph, the home-abbreviated path in mono
  `--text-secondary`, `Path missing` when the folder is gone, and the group's pin
  count at its end), and it stays at the top of the scrolling list while its rows
  pass. A folded group shows only its heading; this browser remembers folded groups
  and keeps them folded when a pin change or Sync replaces the panel; each row is the source cue,
  a 13px semibold title and one mono 11px line: the branch at the left, cut with
  an ellipsis when long, a non-present original state, and a compact activity date in a right column of
  that line (clock time today, month-day within the year, the full date before,
  with the full stamp in its tooltip). The title ends before that column too, so
  dates form one column and no title runs over them. Rows keep `--space-micro` between them and no row
  rules; a `--border-subtle` rule separates groups. Each row has an unpin control
  at its end, a slim 7px pixel `×` with the accessible name "Unpin <title>", shown while the
  row has hover or focus and always on touch. Unpinning slides the row out,
  replaces the list and every pin control of that Session in place, moves focus
  to the row that took its place, and offers undo in a toast as wide as its
  content and centered at the bottom: "Session unpinned" and an Undo button with
  the pixel undo glyph. Undo restores the pin in place without leaving the page,
  on any list page, and the toast holds while the pointer or focus is on it; the
  list row's pin control stays the other way to restore it.
- Pinned Sessions uses one compact workspace heading per group, places
  Git-backed Project groups before non-Git path groups, alphabetizes within
  those sections by the displayed home-abbreviated path (fallback: workspace
  label), and keeps Session activity ordering inside each group. The
  heading owns repeated Project/path context; each row retains source, title,
  optional Session branch, and activity date without an empty branch
  placeholder. Group boundaries and row boundaries have single ownership
  rather than forming a double divider.
- A desktop Pinned Session list scrolls within `min(37.5rem, 64vh)` and keeps a
  `--space-compact` right inset beside the scrollbar lane; narrow in-flow
  presentation drops the nested scroller.

The [Session Constellation design](surfaces/sessions-chart.md) owns the modal layout, field geometry, interactions and recovery. [Sessions](../project/sessions.md) owns source, API and preference contracts.

### Detail And Read

Session and Subsession reading (the reader's frame, location line, title, metadata strip, Subsession list, conversation and rail, copy feedback and conversation role/completion appearance) follows [Session Reading Design](surfaces/session-reading.md).

- The Search family uses one shared-header query with the existing global
  placeholder and no visible mode labels. A visually hidden label preserves
  accessibility. Enter and the adjacent Search action submit the same query to
  the shared `/natural-search` route. Current activation and model availability
  select AI or model-free keyword retrieval under the
  [search contract](../project/natural-language-search.md#product-surface).
  Neither header nor results adds mode controls. The input and action remain reachable at
  narrow widths. Existing Atlassian header scope is preserved.
- AI-search results represent original Sessions or Local Context documents,
  with source cues and up to three linked evidence excerpts. After a query, show
  result counts and results or their empty/error state beneath the shared header;
  keep the introduction, extra search form and preparation/coverage details on
  the queryless landing page. Healthy readiness notices and model-install
  promotion do not precede results. Preparation, partial coverage and failure
  notices retain relevant recovery actions; completion offers an explicit rerun
  without restoring the readiness banner. Status updates preserve query,
  focus and results. Evidence readers show original-text provenance and a query
  return link; scores never appear as answer probabilities. Molecules do not
  create a user-visible document taxonomy.

- Title and source metadata precede the body; evidence and actions stay
  adjacent without shrinking the reading column.
- A primary Session's `References` rail presents only directly observed
  references. Its title has no duplicate aggregate count; the direct group
  retains its total and initially shows up to 100 retained rows. Material kinds
  have one alphabetically ordered heading each, with references ordered by
  oldest occurrence within each kind. The rail and Session header contain no
  Workstream/Thread membership strip, indirect organization material or
  organization badge. Existing organization links remain owned by their feature.
- The rail uses a descending heading scale from rail title to relationship
  group to material kind and ends each material-kind section with a stronger
  boundary while individual items rely on spacing instead of row rules.
- In the reader rail, `Questions` and `References` are two tabs over one
  viewport-bounded panel, so neither list waits below the other; the questions
  tab keeps its count and the related tab has none, since the direct group shows
  its total. Arrow keys, Home and End move between tabs and every Session opens
  on `Questions`; without script both lists stay visible in order. One
  `--signal-line` underline travels to the selected tab. Material rows lead with
  an inline glyph (`--icon-size-inline`) that says web link or document, then the name a reader recognizes
  in the UI face at 13px medium (Jira issue key, Confluence page title or
  `Page <id>`, web host, file name). The second line holds where it lives in mono
  11px `--text-tertiary` (site and space, address path, folder) and ends with the
  mentions as short marks (`You`, `Agent`, `Tool`, `MCP`, with a count above one)
  whose full labels stay available to assistive technology. Kinds group under
  plain headings (Confluence, Jira, Markdown, URL), the full address stays in the
  tooltip, and the rows keep `--space-compact` insets on both sides of the `--layout-side-width` (260px) rail.
  Past ten references one `Find in references` field heads the list outside its
  scroll, in the global search field's language (`--surface-subtle`,
  `--border-default`, the focus ring, `--control-compact-height`) with the pixel
  find glyph and the placeholder `Find in N references`; a mono `--text-tertiary`
  status under it reads `N of M` or `No references match` while a query is active.
- Retained overflow uses one reversible disclosure whose collapse control
  follows the expanded rows in DOM, visual, and keyboard-focus order. On desktop,
  the rail stays viewport-bounded and its material body scrolls independently
  while the document continues to own the primary reading scroll; at 920px and
  below the rail enters normal flow after the info strip and drops the nested
  scroller.

### Explorer

- Auto Work's full-history affinity view is a temporal flow canvas beside
  original evidence: actual message time runs left-to-right on one shared scale,
  while similarity groups form curved, inspectable strands. Each knot aggregates
  one strand's source occurrences in a period. Its capped size encodes occurrence
  volume, not distinct Sessions, cohesion, confidence or importance. Knots encode
  observed activity, not planned duration; empty intervals use interrupted/dashed traces.
  Unknown time stays explicitly unplaced. Vertical proximity and cross-strand
  curves are affinity only, never causal branch/merge arrows or confirmed identity.
  Group → subgroup → Session is observational scope, not a persisted work hierarchy.
  Selection preserves geometry; expansion and neighborhood zoom are explicit.
  Pan/zoom/fit/reset, a period evidence lens, and keyboard paths accompany complete
  paginated text navigation. The canvas is continuous: list pages never partition its matching strands or
  connections, nor reset its camera. Native bounded scrolling and visible time
  navigation reveal offscreen time and rows without shrinking labels.
  Motion confirms camera/focus changes and respects
  reduced motion; there is no perpetual jitter. Ordinary page scroll is not
  captured by zoom. The sampled comparator remains separately labeled.
- Hierarchy, inventory, and preview preserve selection context; panes collapse
  into sequential regions on narrow screens.
- Local Contexts use source/directory/document containment.
- Atlassian keeps `All`, `Jira`, and `Wiki` as reversible top scopes, then
  begins the hierarchy at `모든 도메인` followed by normalized Site domain
  without repeating Service as a parent. Each Site uses only persisted
  Project/Space children, deterministic canonical-URL container hints, and one
  honest `소속 미확인` child.
- Persisted containment and read-only URL hints remain visibly distinguishable
  when labels collide; Jira and Wiki remain distinguishable in `All` through a
  compact non-color-only cue. A URL hint never visually claims a confirmed or
  persisted Space, and the hierarchy does not imply a nested Confluence Page or
  Jira issue tree. `Wiki` remains a presentation label for stored Confluence
  identity.
- Wide layouts keep hierarchy, one mixed list of links/documents and
  URL-derived structure references, and the selected entity's read-first detail
  adjacent with intentional scroll ownership. Compact layouts keep the list
  primary and move hierarchy/detail into bounded disclosures. Narrow layouts
  are list-first with explicit sheets or sequential destinations.
- Unsupported pane state normalizes at breakpoint changes without hiding the
  selected link/document or structure reference, losing the mutually exclusive
  selection, or losing the matching full-detail destination.
- Structure-reference detail remains read-only and keeps its URL-derived
  provenance and availability/lifecycle state separate from Item editing,
  Refresh, and Connections authority.

### Atlassian Action Separation

- Local evidence Sync, one-URL manual Add, optional Connections and connected
  discovery, and remote Refresh are four distinct actions. Their labels,
  prerequisites, progress, completion, and recovery must not imply the same I/O
  or consequence. Local Browse, search, detail, Add, and Sync never require
  remote readiness.

### Atlassian Ordinary Terminology

- Jira-only context uses `링크`, Wiki-only context uses `문서`, and mixed
  context uses `링크/문서` across Explorer, Add, preview, full detail, Sync,
  Connections, Refresh, shared Search, and live announcements. `Item` remains
  an internal schema/API/diagnostic term and may remain in historical artifacts,
  but it is not ordinary task copy.

### Terminal Workspace

- The Terminal stage (tab strip, pane headers, canvases and the Terminal status bar) uses the forest stage roles in both themes; inside the stage region the semantic text, surface, border, success, warning and danger roles resolve to the matching `--stage-*` roles, so shared components render as a dark island without page-specific values; the app sidebar, header and Terminal rail follow the page theme. Output body text uses `--stage-ink`; `--stage-accent` is limited to prompts, the running dot, success marks, the selected-tab edge and the cursor.
- The Terminal status bar shows the focused pane's name and path (and branch when the product knows it) at the left and the tab summary (running, at prompt, shell counts) at the right. It does not show location, encoding or font settings.
- The stage sets its own text color and stage values for the ghost-action, focus-halo and other roles its controls read, so its controls look the same in both themes. Its icon controls are 28px with 18px pixel glyphs; a workspace row pictures a folder, and the rail footer names the service only when it is not running normally.
- Status is quiet and two-layered. Service-wide connection appears only when not ordinary, as the first item at the left of the Terminal status bar: `◐` in warning amber while connecting or reconnecting, `!` in stage error red when the service has stopped, each with its text (short text at 700px and below). Per-terminal state belongs to that pane's header.
- Pane headers carry a signal, not words: the running dot and the prompt ring keep their meaning, while abnormal pane states replace the dot in the same slot — amber half circle (connecting, reconnecting, restoring screen), red `!` (service stopped), red `×` (exited), muted lock with a Take control action (read-only). The meaning is in the tooltip and accessible name. A lost connection turns every pane's signal amber at once.
- With several panes in a tab, unfocused pane canvases use `--opacity-unfocused-pane` (0.66). This is the single recorded exception to the dim-output contrast rule; the focused pane meets it.

- On supported macOS app/development web, Settings has a Terminal pane using the existing path, label,
  input and Save control family. It holds default folder/shell and one short
  future-instance hint. New and Split open directly without a per-launch form;
  splits inherit the clicked pane. Keep the Settings shell and other feature exclusions.
- Management puts Background beside View and End Terminals for visible tabs;
  hidden tabs offer Open and End Terminals. Name visible/background state.
  All-background empty state leads to the retained-work list. These actions
  preserve the existing distinction between view removal and process termination.

- Terminal extends the technical console family with an edge-to-edge workspace directly beside shared app navigation: named workspaces in the upper rail, the Agents list of foreground agent terminals across groups below, background recovery/settings/management in its footer, compact top tabs and pane-header split actions, live canvas and small bottom status bar. A workspace has an optional default folder and may retain different-root tabs/panes or remain empty. Rail + creates a workspace; its ⋯ edits or removes an empty group. Retain the shared app header and an accessible logical heading; remove the large page-heading/action row. This viewport-contained Terminal exception does not change other reading routes. Its menu sits immediately above Sessions in the supported macOS app and development web.
- The live terminal's font alias uses the bundled, URL-only D2Coding faces, with
  the shared mono role for uncovered characters. Keep the13px default and2:1
  Hangul/Latin cell metrics without changing shell/UI typography. Disable coding
  ligatures. Wait for both faces before opening/measuring panes; a missing file
  exposes one contextual reload action rather than silently accepting fallback.
- Each tab groups terminals and has distinct select and × actions; its toolbar + creates a tab. Right/down split icon controls belong in each pane header, beside its title, short state, folder-choice menu and ×, and inherit that clicked pane's cwd/shell. Tabs allow up to four panes: the first split chooses side-by-side or stacked panes, and three/four use a balanced2×2 grid. At the shared 700px breakpoint show one selected pane with a pane switcher, preserving the underlying processes and layout.
- Tab background removes its strip entry and Agents rows while retaining execution; its agents stay in the footer's expandable inline Background list until the tab is restored. That list restores/ends it and marks reported hidden completion/error; do not require a separate modal. The list owns bounded scrolling while its disclosure and utilities stay reachable. Explicit Hide reveals it; polling preserves manual collapse. Agents rows expose ⋯ actions with explicit whole-tab background versus single-terminal End scope. Menus must escape rail clipping and preserve focus across refresh. Individual pane/tab × and Agents-row End are direct; service/bulk termination confirms its scope. Confirmed shell exit retires the GUI view regardless of exit code, while cleanup/input errors remain inspectable. Browser navigation never implies termination.
- Active tab text edits inline using the Sessions editor's save/cancel/composition/failure conventions; inactive clicks select. Mouse drag, Alt+Shift+Left/Right and menu actions reorder within a workspace without changing running work. A separate tab-menu action moves membership between workspaces through a same-panel list with current check and back control; do not layer a native select over it. Terminal action rows use shared label type and compact block padding for32px desktop/40px narrow controls. Anchor the panel below its trigger when possible, flip above only for space, and bound/scroll long lists within the viewport. Preserve keyboard navigation, Escape/back, outside dismissal and focused destinations across polling. Choose-folder actions create a tab or split without changing group identity. Reuse shared focus/input/menu tokens.
- A terminal owns input while focused. Shift+Escape moves focus to its pane menu without consuming ordinary Escape in a TUI. Other windows observe until explicit takeover. Reconnect restores supported screen state; unavailable connections and truncated history remain contextual and legible.
- Reuse shell spacing, type, border, focus, icon and dialog roles. Terminal aliases own rail width (13rem), dialog width (36rem), tab label bound (12rem), menu minimum width (11rem), code-surface foreground/background and the agent spinner's braille face (`--terminal-braille-font`, the system braille face because D2Coding has no braille). Terminal shares the48px desktop header and32px search control with every other route. Its group/task controls remain32px with single-line nonredundant context; preserve40px touch controls at700px and below. The canvas fills the remaining height without a fixed cap. Its rail lists, tab strip and terminal scrollback own overflow; other routes retain their content density and page scroll. The Terminal rail collapses separately from global navigation, starts collapsed at `--breakpoint-wide` (1100px) and below, and uses a closeable overlay at that width. Show one panel toggle per state: collapse in the open rail or reopen in the toolbar. Preserve narrow pane selection at700px.
- Primary Terminal indicators share one20px slot: hidden ◇ and current selection ✓ take precedence; otherwise small filled ● requires a live reported command/program execution and same-outer-diameter hollow ◦ requires all represented panes to be live and report prompt. A group uses running if any pane reports it, prompt only if all do, otherwise an unpainted reserved slot. Unknown metadata must not fabricate idle or running, and no default question mark is shown. These marks do not assert agent thinking. Keep selection underlines/frames and neutral remembered borders in inactive windows. The tab title control retains its12rem width/ellipsis and actual × target through status updates.
- Agents lists the foreground terminals whose program reports its state (OSC 7501), never every open terminal. Each row shows the agent signal, `workspace · tab` and the app (plus the pane in a multi-pane tab) and focuses that pane. The heading keeps its count and one quiet mono toggle between `grouped`, the default workspace, tab and pane order, and `priority`: blocked, error, done, working, idle, most recent first. With no reporting agent the list says so in one line. [Terminal policy](../project/terminal.md#program-status) owns parsing, lifecycle and the seen rule.
- Agent signals share the mono program slot beside the name in pane headers, tabs, Agents rows and Background rows: working is a braille spinner LocalBrain draws at `--motion-spinner-frame` from the program's report (a still dot under reduced motion), blocked a `?`, done a star, idle a ring and error a `!`. Working and done use the signal text role, blocked the warning role, error the danger role and idle the tertiary text role, so the stage resolves them to `--stage-accent`, `--stage-warn`, `--stage-err` and `--stage-dim`. The app, state and blocked kind live in the tooltip and accessible name. A tab or Background row shows its most urgent agent; an abnormal pane signal takes the pane header first. A program that does not report keeps its leading braille title glyph in the same slot as presentation only: preserve manual tab names, exact reported frame changes and removal, and represent a group's focused reporting pane, otherwise its first. Update signals in place without disrupting title editing, drag or menu focus. A live CLI process, shell execution, output, title text or silence never establishes agent state. This adds no native Dock menu.
- Shell command state is explicit in pane descriptions and tooltips, with completion/error/termination as separate badges when relevant. Hidden rows retain ◇ plus reported program and result indications. Use color with shape/text, preserve focus across refresh, and clear completion attention only after actual painted input focus in an active window; selection, hiding, headers or menus alone do not acknowledge it. [Terminal policy](../project/terminal.md#folder-workspace-and-status) owns metadata, lifecycle and priority.
- On the dark stage, symbols use the stage roles: `--stage-accent` for running and completion, `--stage-warn` for connecting, restoring and waiting, `--stage-err` for stopped, exited and failed, and `--stage-dim` for read-only. Light-theme feedback colors are not used on the stage. The same glyph and accessible state name keep their meaning on both surface tones.
- Keep primary UI to actions and current state. Setup, failures, ownership and termination consequences appear only in their relevant region; detailed lifecycle and CLI usage belong in Docs.
- An unclean manager loss warns that previous work may remain; an empty new list must not imply confirmed termination. Failed termination stays visible and retryable. Composition input retains ownership before the Shift+Escape menu shortcut is considered.

### Execution

- Configuration, queued/running state, output, artifacts, and terminal result
  remain distinguishable throughout the Run lifecycle.

### Workflow Focus

- Episode cards form a stable time-directed spine and fixed branch lanes;
  evidence remains grouped inside the selected Episode's adjacent Trace.
  Selection may illuminate ancestry and descendants but does not move nodes.
  Wide direction is left-to-right, compact direction is top-to-bottom, and
  narrow/no-script/render-failure presentation uses the complete textual
  lineage.
- Canvas controls follow the technical-content zoom/reset/fit and
  scroll-ownership contract. Consequential corrections live in contextual
  Trace disclosures, show exact before/after and supersession before one
  explicit submit, and become sequential ordinary forms at narrow widths; they
  do not use a modal, canvas gesture, or hidden optimistic mutation.

### Provenance Cues

- Imported source, inferred relation, user confirmation, and unavailable
  evidence use stable labels and placement across screen families.

## 11. Mobile Evolution Rules

- At the compact breakpoint, secondary rails enter document flow, multi-column dashboards become one column or two balanced columns, and sticky contextual rails become static without retaining a nested desktop scroller.
- At the narrow breakpoint, navigation becomes horizontal, grids and forms become one column, nonessential table columns hide, and split panes become sequential regions.
- Narrow layouts use `--control-min-height-touch`; desktop layouts use `--control-min-height`.
- Type roles, status vocabulary, action hierarchy, provenance cues, and radius families remain unchanged across widths.
- Text does not shrink to preserve desktop geometry. Content order and optional metadata simplify first.
- No desktop-only hover interaction may be the sole route to an essential action or full value.

## 12. Accessibility And Interaction Rules

- Text and essential icons meet WCAG AA contrast against their owning surface.
- Keyboard focus is always visible and follows the same order as the visual reading path.
- Status, selection, validation, and availability never depend on color alone.
- Touch-oriented controls use the narrow minimum control height and retain adequate separation.
- `prefers-reduced-motion` removes nonessential translation, pulsing, and animated skeletons. Live indicators stop on their still glyph, entrances end immediately, the Home sculpture shows only its final frame, and no information is lost.
- Theme follows the operating system appearance by default; an explicit Light or Dark choice in Settings overrides it, and System returns to following the OS. The chosen theme applies before first paint, so no page flashes the other theme.
- Both themes meet the same contrast rules. Body and secondary text reach 4.5:1 on their owning surfaces; control boundaries and essential graphics reach 3:1; disabled text is exempt but stays distinguishable from enabled text by more than color.
- Shell, header, and content transitions do not flash a blank or intermediate implementation state during ordinary navigation.
- Korean, English, long identifiers, and mixed-script content remain contained without clipping.
- Dates and times use one numeric form in the saved time zone: `2026-11-17 15:19` (24-hour), shortened to `11-17`, `2026-11-17`, `11-17 15:19` or `15:19` where space or context calls for it, and read in mono beside other numbers.
- Korean text wraps between words (`word-break: keep-all` on the document), so a word never splits across lines. Unbroken tokens such as paths, IDs and URLs keep their element's `overflow-wrap: anywhere` fallback.

## 13. Implementation Rules

- Primitive values are defined once in a shared token layer and are not referenced by component selectors.
- Semantic tokens consume primitive values; shell geometry is declared only in the semantic layer.
- Components consume semantic tokens only. If a role is missing, add a reusable semantic alias before implementing the component.
- Templates contain structure, state classes, and content; they do not contain design values or page-local inline styling.
- Breakpoint behavior follows Section 7 and Section 11. A page does not introduce a private breakpoint without a constitution update.
- In the dark theme the body renders text with grayscale antialiasing (`-webkit-font-smoothing: antialiased`, `-moz-osx-font-smoothing: grayscale`), because macOS's default smoothing dilates light strokes on a dark ground and reads heavy. Light mode keeps the platform default, and pixel type keeps `none`.
- New domain states are added to Section 8 before they are rendered.
- Current code and schema remain implementation truth for behavior. A durable visual rule changes here before implementation adopts a different contract.

## 14. AI Guardrails

AI may:

- extend an existing screen family using the locked token and component vocabulary
- add semantic aliases when a reusable role is genuinely missing
- adapt layouts for real content length, state, and provenance constraints
- use Design Evaluation as a reusable review layer

AI may not:

- treat an upstream source, `DESIGN.md`, or one existing screen as the complete system
- introduce commerce patterns, speculative controls, unsupported state values, or external write behavior
- invent raw colors, spacing, radii, shadows, motion, or private breakpoints in a component
- add gradients, glows, glass, blur, emoji, decorative illustration, stat-card grids, or a second accent hue to make a screen look finished
- use the pixel font for body text, long names or content, or mix another icon family into the pixel icon set
- add looping, bouncing or attention-seeking motion outside the live indicators defined in Section 6
- show a status badge for an ordinary state (connected, ready, idle) that the quiet-status rule keeps hidden
- replace LocalBrain's navigation or Workstream hierarchy with a generic dashboard pattern
- hide provenance, errors, or unavailable evidence to make a screen look cleaner

Any durable change to visual DNA, primitive families, semantic roles, shell geometry, state mapping, component families, accessibility rules, or screen families requires a constitution update and [governance version entry](../../plans/design/design-system-change-history.md#design-system-version-history).

## 15. Durable Screen Families

| Family | Current surfaces | Durable constraints |
|---|---|---|
| Home | Home (`/`) | one calm entry screen: the LOCAL BRAIN sand sculpture plays once on entry, its brightest strokes in `--signal-text` in both themes, then the mark, one line of purpose, at most three start actions and one quiet summary line. No feed, stat cards or promotion. |
| Overview and dashboard | Learning Dashboard, Sessions Dashboard | Dashboard shows one daily work-based article: context, preserved code, numbered explanatory sections, takeaway, then a collapsed optional question. A desktop contents/reference rail supports reading; compact screens place references below. Explicit reading and assisted-practice actions retain their separate meanings; selection guidance and complete evidence belong to library/reader; metrics are not decorative |
| Browse and inventory | Auto Work, Workstreams, Sessions, Projects, Sources, Search | supports filtering, long labels, empty results, source identity, and stable row/card metadata; Auto Work keeps inferred groups separate from user-defined Workstreams and uses source-backed adjacent or sequential detail |
| Detail and read | Lesson, Session, Subsession, Document, local Resource | prioritizes readable body width, source metadata, deep links and long technical content; lesson response precedes feedback, with explicit explanation-first access and self-assessment; code/command lessons keep essential conditions and numbered source visible beside reasoning, stack at the shared compact breakpoint, contain long lines locally, and use document flow for tall content; unsaved draft and saved response states stay distinct |
| Workstream workspace | Workstream detail | preserves Workstream → Thread → evidence hierarchy and separates confirmed organization from Suggestions |
| Explorer | Auto Work full-history affinity, Atlassian, Local Contexts, Schema, Session Workflow Focus | preserves source, subject, or Episode selection; hierarchy/tree/table/time orientation; progressive preview or Trace; unreadable, missing, honestly unassigned, unconnected, partial, and diagram-unavailable states; affinity remains undirected observation rather than persisted work identity, Workflow Focus keeps artifacts subordinate to Episodes on fixed lanes, and Atlassian keeps top service scopes outside its domain-first hierarchy |
| Run and console | maintenance Run, Terminal | represents the complete Run lifecycle, cancellation, output, artifacts, and terminal result |

New routes fit one of these families or justify a constitution change. A new feature does not create a new visual family merely because its data is new.

## 16. System Evolution Rules

- Add a primitive only when the current primitive families cannot express a durable need.
- Add a semantic alias when at least two components share a role or one fundamental screen family requires the role consistently.
- Add a component variant only when purpose or state changes; one-off polish is not a variant.
- Keep brand, information, success, warning, and danger meanings distinct even when they share visual ancestry.
