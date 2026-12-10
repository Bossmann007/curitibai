# PR-size exempts a verified release PR

## Changelog

`scripts/pr-size.mjs` no longer fails a release PR made by `scripts/release.mjs`: over the 400-line limit, it rebuilds
the release from the base fragments and files (git objects only) and passes when the diff is exactly that output
([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). Any other change falls back to the normal
count.

## Goal

Release PRs fold every fragment into `CHANGELOG.md` and `SPEC.md` and grew past the limit (0.127.0: 632 lines), while
that text was already counted in the fragment PRs.

## Changes

`verifyRelease` (pure) and a git wrapper in `scripts/pr-size.mjs`; types in `scripts/pr-size.d.mts`; tests in
`test/prSize.test.ts`; a paragraph in `CONTRIBUTING.md` and a Consequences entry and a Status amendment in ADR 0016 (and its row in `docs/adr/README.md`).

## Out of scope

The version, the release files and `.github/workflows/verify.yml` are unchanged; no branch-name check.

## Check

- `scripts/verify` exit 0; the bypass tests in `test/prSize.test.ts` fail the exemption.
- A 0.127.0 release built from `main` in a scratch clone prints `pr-size: verified release 0.127.0 from 14 fragments`.
