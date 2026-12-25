# In-App Documentation

## Purpose And Scope

In-app Docs have six common bundled Korean and English guides for people using
LocalBrain, plus a conditional Terminal guide in the macOS app and development web. This policy defines their content ownership, page boundaries,
reader behavior and delivery contract.

- Korean-default and switchable English user guidance for the distributed app lives in `apps/web/content/docs/`. These Markdown bodies are the canonical content; do not copy the repository's policy or planning tree into the app.
- The root [README](../../../README.md) owns the public product overview, installation entry and short first-use path. It directs users to in-app Docs rather than accumulating screen contracts, development progress or build internals. The [Documentation Map](../../README.md) routes maintainers to internal owners; the [test distribution guide](standalone-test-app-guide.md) owns artifact-specific first-launch requirements and release verification limits.
- `apps/api/src/routes/guides.rs` owns the fixed page registry, titles, descriptions and corresponding content filenames. User input never selects a filesystem path.
- The six pages cover Getting Started, Settings, Sessions Dashboard, Sessions, Local Contexts and Search. They explain the distributed app as ordinary downloaded, installed software. Development-only functionality, unfinished-feature lists, personal-environment details and internal execution evidence remain outside the guide.
- The initial source-build trial lets Getting Started briefly point to the README's agent-assisted installation entry and explain pull → rebuild → replace for updates. Toolchain/build commands stay with the installation/developer guides. After installation, ordinary use and offline Docs do not depend on the checkout or that external link; this entry does not expose the development web edition as the trial app.
- Settings owns option meaning, registration and Storage procedures, including backup, restore and cache cleanup. Search owns model preparation, download requirements and readiness. Sessions, Local Contexts and Dashboard own visibility/coverage checks; Getting Started owns installation, quitting and updates. Other pages link to the owning explanation rather than repeating a separate Troubleshooting page.
- Preserve actual user-facing conditions and limits when generalizing prose, especially same-installation/computer/schema restore eligibility, explicit replacement and restart, recovery behavior, backup exclusions and original/model preservation. Neutral wording does not expand platform support.
- Search guidance distinguishes automatic preparation after a successful model download from manual preparation/retry for an installed model. It identifies eligible primary work Sessions and directs readers to the parent Session for subsessions, preserving existing registration/readability and search exclusions.
- Local Context source-removal guidance explains confirmation, stopped collection, exclusion from search/browsing, search-entry cleanup and retention of source details, imported documents and originals/Notes. Cleanup details for excluded integrations remain in internal behavior contracts rather than public app guidance. Session source removal retains its separate browsing and imported-record contract.

The conditional `/help/terminal` guide owns terminal setup, tabs/panes,
background/end behavior, service lifecycle and `lb terminal` commands. It is
admitted with the terminal feature in both hosts and included with their package
data. The six common guides retain their existing product scope.

## Routes And Reading

- `/help` is Getting Started. The remaining routes are `/help/settings`, `/help/sessions-dashboard`, `/help/sessions`, `/help/local-contexts` and `/help/search`. The retired `/help/troubleshooting` route returns 404 and has no packaged body.
- The web edition retains `/docs`, `/redoc`, `/docs/oauth2-redirect` and `/openapi.json` through native API-reference adapters. Desktop excludes them. Product Docs remain the separate `/help` destination.
- Guide prose holds about 44 Hangul widths a line (`calc(var(--type-prose-size) * 44)`), as Korean reading pages do; code blocks and tables keep the reader column's width.
- A Docs link appears immediately above Settings in the shared sidebar footer. Both remain reachable in the compact layout. Docs use the existing app shell, reading tokens, local assets and current-page semantics.
- The reader has no per-guide Settings action or release-version badge. Shared app Settings remains available. The Settings guide omits About, app-versus-data-format version explanations and fixed path-label rules as part of its content boundary. Sessions explains home-directory path labels beside its conversation metadata, preserving the distinction between display, saved locations and historical Project attribution.
- First-use setup does not automatically cover a Docs page. Docs remain available from the shared sidebar; reading a guide does not complete onboarding or register a source. The existing explicit setup request and normal app startup retain their behavior.
- Body text is marked with its selected Korean or English language. Guidance uses existing UI names and quotes Korean control labels where that helps users find the current control; Docs do not translate the rest of the app.
- Unknown guide names return 404. A registered guide whose packaged content cannot be read returns a bounded unavailable state, without a source path or private fallback.

## Rendering And Link Authority

- Docs use the shared `render_markdown` renderer, `.markdown-body`, heading anchors and safe fallback behavior. Do not introduce a separate Markdown parser.
- The shared renderer keeps a source line break inside a paragraph as a visible line break, so each guide paragraph and list item is written on one source line.
- Only this first-party consumer supplies `app_doc_routes`: the exact registered Docs and distributed-app destination links used in the guide. The shared renderer admits only recognized product path shapes from that set. It does not admit APIs, filesystem paths, arbitrary routes or executable schemes through this exception.
- Ordinary source-authored Sessions, Documents, Notes and reports retain their existing link rules when this argument is absent. The existing report-specific Session-route exception is unchanged.
- Docs links and section fragments must render as usable anchors. Reading does not fetch an external reference, resolve private files or register the guide as a Local Context source.

## Delivery And Privacy

- Content, templates, styles and required assets ship from `apps/web` into the native web bundle and the desktop backend resource. `scripts/build-api.py` and `scripts/build-desktop.py` own that inclusion; no Python package or PyInstaller payload is shipped.
- Guide rendering reads package content, not repository-relative files. No checkout, model, network or registered personal source is required for ordinary reading.
- Desktop Docs routes retain the loopback, per-launch authentication and development-feature restrictions. A Docs request causes no source collection, model setup, preference change or personal search indexing.
- Keep examples synthetic. Add no telemetry or external content dependency. A release provides one guide matching its running version; update the relevant content in the same change as a public behavior change.
- A successful source/server or package-data check is not evidence that an older distributed `.app` has been rebuilt. Native release and recipient validation retain their existing owners.

## Validation

- Check route/authentication boundaries, fixed source lookup, shared link rendering and preserved source-authored Markdown behavior.
- Check all page bodies and links against current settings, search, source and recovery contracts, including exact defaults, optionality, preservation and stop conditions.
- Verify desktop and compact rendering, keyboard access, history, Settings entry and offline reading using a synthetic local runtime. Check package-data inclusion separately from a full native rebuild.

## Implementation Ownership

- `apps/api/src/routes/guides.rs`, `apps/web/content/docs/`, `apps/web/templates/app-docs.html` and `apps/web/static/app-docs.css`: fixed user-guide registry, canonical Korean/English content and in-app reader. [In-App Documentation](app-documentation.md) owns the product routes, shared Markdown link exception, package delivery and content boundary.

## Language Contract

Bare Docs entries default to Korean. `?lang=ko` or `?lang=en` selects one of two
fixed package locations; unsupported values fall back to Korean. English bodies
remain directly under `content/docs/`; Korean bodies live under its `ko/` folder.
The shared app header provides chronological Back under the [navigation contract](navigation-and-history.md). Docs keep their current article h1 and use Contents/목차 for the rail heading. The reader exposes one shared Docs language dropdown in that contents header,
separate from the article heading/body. It displays the current language and
reveals Korean/English options; Escape closes it and returns focus, and an outside
click dismisses it. Native disclosure links remain usable without its script.
This option applies only to the Docs reader. It translates the fixed registry and
error copy, keeps the same topic on
language switches, and retains language in contents, adjacent and authored guide
links. Browser history records those ordinary links. No persisted language setting
or source registration is created. The shared renderer adds the selected language
only to admitted first-party guide links; its existing source-authored link rules
and exact product route admission remain unchanged.
