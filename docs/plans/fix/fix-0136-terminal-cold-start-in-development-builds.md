# FIX-0136: Terminal Cold Start In Development Builds

## Metadata

- ID: `fix-0136`
- Status: `complete`
- Run: [RUN-249](../run/run-20261112-249-terminal-workspace.md)
- Attempt: owner-reported follow-up
- Feature: [FEAT-0169](../feature/feat-0169-terminal-workspace.md)
- Spec: [SPEC-0169](../spec/spec-0169-terminal-workspace.md)
- Execution Profile: `fullstack-product`
- Surface Lane: Terminal service start in the development server
- Created: `2026-12-01`
- Updated: `2026-12-01`

## Input Reports

The owner, running LocalBrain through the `cargo run` development launcher, asked
why opening a new terminal responds so slowly.

## Fix Scope And Cause

Measured on the isolated server with a synthetic home:

| Step | Time |
| --- | --- |
| Click to pane and first output, service running | 0.19–0.23s and 0.26–0.30s |
| Create request, service running | 0.10–0.16s |
| Create request, service stopped (debug build) | 2.6–2.7s |
| Service start through the release runtime binary | 0.8s |

The terminal manager exits after 60s without terminals or connections, so the
next terminal starts it again. A sampled start spent about 1.5s of 2.7s in SHA-256
verification of the cached 123MB runtime payload, run twice inside
`Payload::prepare`; the `sha2` code is unoptimized in development builds. The
shell's own startup (the user's zsh configuration) adds its time after the pane
appears and is outside LocalBrain.

## Changes Applied

- `Cargo.toml` optimizes only the `sha2` package in the dev profile; workspace
  crates stay unoptimized for debugging. Release builds are unchanged.
- The developer guide and Terminal policy describe the start verification and the
  dev-profile exception.

## Verification

- Create request with the service stopped: 0.67s and 0.67s after the change (two
  runs), 0.11–0.14s with the service running.
- Not changed: the 60s idle exit and the verification itself, which protects the
  runtime that the service executes.
