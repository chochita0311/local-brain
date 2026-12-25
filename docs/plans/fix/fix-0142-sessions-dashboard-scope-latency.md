# FIX-0142: Sessions Dashboard Scope Latency

## Metadata

- ID: `fix-0142`
- Status: `complete`
- Run: [RUN-228](../run/run-20261031-228-session-dashboard-cost-and-history.md)
- Attempt: owner-reported follow-up
- Feature: [FEAT-0022](../feature/feat-0022-usage-summary-and-history.md)
- Spec: [SPEC-0022](../spec/spec-0022-usage-summary-and-history.md)
- Execution Profile: `fullstack-product`
- Surface Lane: Sessions Dashboard scope changes in the development server
- Created: `2026-12-02`
- Updated: `2026-12-02`

## Input Reports

The owner reported that changing the Sessions Dashboard source, Weekly/Monthly or
metric after the first screen still took more than a second (2026-12-02).

## Fix Scope And Cause

- Measured read-only on the owner's running development server (338k Usage
  Records): the default scope came from its saved summary in 0.02 s, while Weekly
  took 4.0 s, Monthly 5.1 s, Tokens 2.2 s and a Model breakdown 2.2 s.
- A `sample` profile of a Monthly request showed the time in per-record work: the
  bundled SQLite compiled at `-O0` in development builds (about 30%), Decimal
  parsing through big-integer text conversion (about 45% with the aggregation),
  and later ISO timestamp parsing (34% once SQLite was optimized).
- Only the default scope had a saved summary, so every other scope was computed
  again on each visit, and the page gave no sign of work while it waited.

## Changes Applied

- Development builds optimize every dependency (`[profile.dev.package."*"]`),
  replacing the `sha2`-only override; workspace crates stay unoptimized.
- Stored UTC timestamps in the canonical form are read directly and amounts of up
  to 19 digits avoid big-integer text conversion; other values take the full
  parsers with the same results.
- Each non-default scope keeps its last summary in the server process for the same
  database revision (main and WAL) and local day, up to twelve scopes.
- The page moves the pressed choice at once, quiets the old figures and runs a scan
  along the summary rule after a short delay, then carries bars and headline
  numbers over to the new values.
- Usage and Cost policy, the developer guide, the design constitution and the
  Sessions Dashboard guides describe the behavior.

## Verification

- Same requests on a scratch copy of the owner's database with the new build (the
  copy was deleted after measuring): Weekly 1.2 s, Monthly 1.8 s, Tokens 0.84 s,
  Model 0.72 s on first visit; 0.004 s when revisited.
- Clock test: the direct path matches the full ISO parser for the frozen fixture
  inputs and edge cases; it fails when the millisecond scale is broken.
- Browser check on the isolated server: the selection moves at once, the scope
  loads in place and no glide element remains.
- Limits: first visits stay above one second in development builds for Weekly and
  Monthly; release builds were not measured. The cache lives in the server
  process and is lost on restart.
