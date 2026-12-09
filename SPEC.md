# SPEC: v0.126.0 Version at release from change fragments

Asked by the owner's decision of 2026-12-09 (yes to the proposal): parallel PRs stop conflicting on the version files.
**This change publishes nothing**: no workflow run, no tag, no merge. This PR still follows ADR 0006 (0.126.0, after
the parallel PRs 0.121.0 to 0.125.0).

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A feature PR adds one `changes/<branch>.md` and touches no version file, `CHANGELOG.md` or `SPEC.md`; a release PR
made by a script writes them. ADR 0016 is Proposed: the owner approves it before the merge.

## Changes

1. [ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md) (8 options, the risk of PRs merged behind
   `main`, the undo); ADR 0006 amended; `docs/development.md`, `CONTRIBUTING.md`.
2. `scripts/release.mjs` and `--check` in `scripts/verify`; `scripts/pr-size.mjs` skips lines deleted under `changes/`.
3. Version 0.126.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.126.0.

## Out of scope

A check that a feature PR leaves the five files alone (CI has no reliable base), a merge queue, a release workflow.

## Check

- `scripts/verify` exit 0; `scripts/check-release.mjs` unchanged and passing.
- `test/release.test.ts`: fragments to heading, version bump, empty `changes/`, bad fragment, CLI.
- Two branches that each add a fragment merge without conflict and `scripts/release.mjs` releases both.
