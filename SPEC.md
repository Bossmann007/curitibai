# SPEC: v0.126.0 Version at release from change fragments

Asked by the owner's decision of 2026-12-09: parallel PRs stop conflicting on the version files. Publishes nothing. This
PR still follows [ADR 0006](docs/adr/0006-spec-holds-the-current-version.md) (0.126.0, after 0.121.0 to 0.125.0); this
file describes the current version only.

## Goal

A feature PR adds one `changes/<branch>.md` and leaves the version files, `CHANGELOG.md` and `SPEC.md` alone; a
release PR made by `scripts/release.mjs` writes them. [ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)
is Proposed: the owner approves it before the merge.

## Changes

ADR 0016, ADR 0006 amended, `scripts/release.mjs` (`--check` in `scripts/verify`), `scripts/pr-size.mjs`,
`docs/development.md`, `CONTRIBUTING.md`; version 0.126.0.

## Out of scope

A check that a feature PR leaves the five files alone, a merge queue, a release workflow.

## Check

`scripts/verify` exit 0; `test/release.test.ts`; two branches adding fragments merge cleanly and release as one.
