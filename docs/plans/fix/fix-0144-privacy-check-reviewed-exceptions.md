# FIX-0144: Privacy Check Reviewed Exceptions

## Metadata

- ID: `fix-0144`
- Status: `complete`
- Run: [RUN-263](../run/run-20261130-263-theme-type-and-motion-tokens.md)
- Attempt: owner-reported follow-up
- Feature: [FEAT-0185](../feature/feat-0185-theme-type-and-motion-tokens.md)
- Spec: [SPEC-0185](../spec/spec-0185-theme-type-and-motion-tokens.md)
- Execution Profile: `foundation-contract`
- Surface Lane: Repository privacy check (`scripts/check-repo-privacy.sh`, `.privacy-allowlist`)
- Created: `2026-12-25`
- Updated: `2026-12-25`

## Input Reports

The repository privacy check, which the pre-commit hook also runs, failed on three
files that hold no private data: the Neo Dunggeunmo font license (its author's
public contact address), the Noto Sans KR font (bytes that happen to read like an
address) and the rendering contract test (a synthetic path and two synthetic
addresses that show such text is not linked). In the thirteenth Phosphor Desk owner
review (2026-12-25) the owner asked for exceptions for the two font files, noted
that a test that carries such values on purpose is expected to be caught, and
asked why the same kind of exception was spread over several places.

## Fix Scope And Cause

- The scanner allowed one exact address in one test fixture through a hard-coded
  branch, while `.privacy-allowlist` held reviewed paths; a reviewed path still
  went through every content check except the local denylist, so reviewed public
  text and font bytes had no way through except another hard-coded branch.
- [FIX-0140](fix-0140-web-address-autolinks.md) later added two other synthetic
  addresses and a home-folder path to a second test file, outside the fixture the
  branch named. The vendor fonts arrived with
  FEAT-0185 as reviewed paths, whose content checks then failed.

## Changes Applied

- `scripts/check-repo-privacy.sh`: the hard-coded fixture branch is removed. Every
  reviewed file and match exception comes from `.privacy-allowlist` (three fixed
  path rules stay in the script): a line with one path admits a reviewed
  file as before; a `path<TAB>match` line accepts exactly that match of the content
  checks in that one file. Such a file is scanned as text match by match, so every
  other match in it is still reported; the list itself is checked against the
  matches it names.
- `.privacy-allowlist`: its header states both forms; four exact matches are
  recorded (the license address, the font bytes, and the one synthetic address in
  the fixture and in the rendering contract test).
- `crates/core/tests/native_rendering_contracts.rs`: the bare-address negative cases
  use the fixture's synthetic address and `file:///tmp/notes.md`, so tests share
  one reviewed address and need no home-path exception.
- [Privacy And Data Handling](../../policies/project/privacy-and-data.md#repository-enforcement)
  and the [Developer Guide](../../policies/project/developer-guide.md) describe the
  one exception list and the synthetic values tests use.

## Verification

- `./scripts/check-repo-privacy.sh`: passed (2,048 candidates).
- Negative probes, each reverted after the run: an untracked file with an
  unreviewed address and one with a home path were both reported; adding a second
  address to the reviewed test file reported that file, while its reviewed address
  alone did not.
- `cargo +1.90.0 test -p localbrain-core --test native_rendering_contracts --locked`:
  20 passed, 1 ignored.

## Contract Or Lane Impact

- Contract surfaces touched: repository privacy enforcement.
- Surface lanes touched: none in the product.
- Stale-assumption check needed: none; exact-path admission of binary and media
  files is unchanged (a path line has no tab, so a path may still contain spaces).

## Remaining Issues

- None.

## Recommended Route

- `re-evaluate`

## Continuity Notes

- `2026-12-25`: session closeout review: match lines are tab-separated (`path<TAB>match`), so a path or match may contain spaces; the rule text names the scanner's three fixed rules, states that a path line does not lift the content checks, that each file carrying the synthetic address needs its own line, and that the published list holds only public or synthetic values.
- `2026-12-25`: created and completed with the thirteenth owner review follow-up.
