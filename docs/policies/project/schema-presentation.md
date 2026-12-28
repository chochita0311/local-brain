# Schema Presentation

## Purpose

This contract defines the deterministic, package-owned data consumed by LocalBrain's read-only Schema surfaces. It is a derived presentation of the complete [Data Model](data-model.md), never executable DDL, a migration source, or an authority over runtime rows.

## Source Ownership

- `crates/core/resources/schema.sql` owns fresh executable structure.
- Native `db.rs` and `storage/migrations.rs` order preserving compatible structure
  and runtime-only indexes through their domain modules. Generation initializes
  a disposable synthetic database with isolated paths, emits DDL only and
  rehydrates it in SQLite `:memory:`; it never loads user configuration or opens
  an application database. The source fingerprint covers `db.rs`,
  `storage/migrations.rs` and every domain migration `.rs` file, so a change
  cannot hide behind an unchanged entrypoint.
- `docs/policies/project/data-model.md` and its eleven subject documents own order, subject ownership, lifecycle/recovery semantics, column explanations, application relations, and Mermaid definitions.
- `scripts/schema_presentation_builder.py` owns transformation and validation only; `scripts/schema_migration_sources.py` provides its shared ordered source manifest and digest.
- `crates/core/resources/schema-presentation.json` is committed derived output and is packaged with LocalBrain.
- `crates/core/src/backend/schema.rs` is the only application loader. Consumers must not parse repository Markdown or introspect a runtime database as fallback.

## V1 Shape

The top-level `schema` is exactly `localbrain.schema-presentation.v1` and `derived` is exactly `true`.

| Field | Contract |
| --- | --- |
| `baseline` | Baseline ID, current object/relation/index/subject counts, and repository-relative source roles plus SHA-256 digests. No generation timestamp is stored. |
| `global.mermaid` | Exact reviewed global Mermaid definition from Data Model. |
| `subjects` | Eleven ordered entries with stable kebab-case `id`, display `label`, repository-relative semantic `document`, ordered `table_ids`, and exact focused `mermaid`. |
| `tables` | Ordered table/FTS catalogs grouped by subject order. Each table occurs exactly once. |
| `relationships.physical` | SQLite-FK facts derived from `PRAGMA foreign_key_list`, including source/target columns and update/delete actions. |
| `relationships.application` | Dotted global-ERD relations parsed from semantic truth, including source/target tables, cardinalities, label, and application enforcement. |

Each table contains:

| Field | Contract |
| --- | --- |
| `id`, `kind`, `subject_id`, `semantic_document` | Stable object identity, ordinary/FTS5 kind, one primary subject owner, and semantic source. |
| `columns` | Effective ordered columns with SQLite type, nullability, default SQL, primary-key position, and Markdown semantic contract. |
| `constraints` | Ordered primary key, unique column groups, balanced `CHECK` expressions, and the owning document's constraint explanation. |
| `indexes` | Effective explicit indexes after compatible structure, with uniqueness, partial state, ordered columns, and sort direction. SQLite autoindexes are excluded. |
| `foreign_keys` | Table-local physical target, columns, and update/delete behavior. |
| `semantics` | Purpose/authority, lifecycle contract and class, rebuildability code, producers, consumers, deletion effect, recovery path, DDL/migration ownership, and documented constraints. |

The current baseline has eleven subjects, 52 ordinary tables plus one FTS5 object, 560 effective columns, 52 explicit indexes, 66 physical relations, and 29 application relations. Count changes are accepted only with the implementation and semantic owners updated together.

## Determinism And Failure

Generation uses subject order, marker table order, SQLite column/key order, and sorted relation/index/JSON keys. It stores no wall-clock time, absolute path, environment, configured source, or row value. Two builds from identical sources must be byte-identical.

```bash
python3 scripts/build-schema-presentation.py build
python3 scripts/build-schema-presentation.py check
```

Both modes run the pinned local Mermaid parser first. Build writes the package output. Check regenerates in memory and fails when the output is missing or byte-stale. Missing owners, lifecycle mappings, semantic bullets, columns, counts, relations, diagrams, or source digests fail with a bounded owner/object message.

`load_schema_presentation()` returns:

- `available=True` with the v1 manifest when its minimal shape and exact object ownership are valid;
- `available=False`, `error_code="manifest-unavailable"` when package data cannot be read;
- `available=False`, `error_code="manifest-invalid"` for decoding, JSON, version, derived-status, count, or ownership failure.

The loader never exposes parser internals to a screen and never falls back to docs, SQLite, Node, npm, a CDN, or network access.

## Product Consumer

`backend::schema` is the bounded read model for `GET /schema`. It normalizes optional `area` and `table` query state against v1, projects only the selected table's related physical and application edges, and supplies ordinary server-rendered links plus approved text and Mermaid definitions. An invalid area returns the global overview; an invalid or cross-area table returns the valid area overview. Raw invalid query values are not reflected.

The route never opens the configured database or reads repository Markdown. Missing or invalid package data produces the loader's intentional unavailable state. JavaScript progressively replaces only the Schema region for history and focus continuity, but it is not a data producer and the complete selected table catalog remains executable HTML without it.

Every global and subject Schema ERD requests the locally bundled official ELK layout through adapter-owned transient configuration; the manifest Mermaid source remains byte-identical to its reviewed Data Model owner. ELK is the single default and has no selector or persisted state. If ELK rendering fails, the adapter retries the unchanged source exactly once with Dagre and labels the bounded fallback; a second failure keeps zoom unavailable and the textual catalog authoritative. Other LocalBrain Mermaid consumers do not opt into ELK.

Successfully rendered diagrams start at their existing `100%` width and expose bounded `10%–300%` local presentation controls. `Ctrl`/`Cmd` plus wheel, including browser-normalized trackpad pinch, zooms around the pointer; an unmodified wheel remains ordinary scroll input. Reset restores `100%`, and width fit only reduces diagrams that exceed the current viewport. Zoom changes the rendered wrapper and local scroll position only: it never reruns Mermaid, alters presentation data, enters URL state, or persists user data.

Shared Back, bounded entry identity and scroll restoration follow [App Navigation And History](navigation-and-history.md); feature URL, selection, preview and fallback semantics remain owned here.

## Privacy And Packaging

Only schema identifiers and approved semantic text enter the manifest. Runtime rows, configured or source paths, source names, document/session content, private or runtime URLs, credentials, Run artifacts, and machine state are prohibited. Repository-relative owner paths and source hashes are allowed provenance. Reviewed public documentation citations in repository-owned semantic text are also allowed; the schema-presentation test pins their exact URLs. This exception does not admit imported URLs or fetch anything during generation, loading, or page rendering.

The native Rust backend embeds `crates/core/resources/schema-presentation.json` in the executable. The installed catalog loader must read the embedded data independently of the source checkout, Node, the runtime database, and network access.

## Change Rule

Update the executable and Data Model owners first, run their parity checks, rebuild the manifest, and review the JSON delta. Run the manifest check, tests, and privacy scanning, and verify the catalog through [Local Runtime Delivery](developer-guide.md#local-runtime-delivery). Product surfaces consume v1 but do not hand-edit it. A breaking shape requires a new schema identifier and an approved consumer migration.

## Implementation Ownership

- `crates/core/src/backend/schema.rs`: manifest-only Schema query normalization and read model; it never opens the runtime database

- `crates/core/src/backend/schema.rs` and `schema-presentation.json`: bounded loader and derived package data for read-only Schema consumers
