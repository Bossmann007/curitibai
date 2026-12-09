# SPEC: v0.111.0 The PR-size guard counts tests and accepts only checkable reasons

Asked by the principles Part A audit (FAIL, PR <= 400 lines). **This change publishes nothing**: no workflow run, no
tag, no merge. Merged with main at 0.107.0; the brief reserves 0.108.0 to 0.110.0 (open PR 145 is 0.109.0), so 0.111.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A pull request over 400 changed lines fails unless it is generated files or a mechanical rename. PR 139 (2671 lines) and
PR 141 (1720) passed through the free-text "Large PR because:" escape, and PR 140 said 211 lines when it was 397,
because `test/` was not counted.

## Changes

1. `scripts/pr-size.mjs` (+ `.d.mts`): `test/` counts; excluded are lockfiles and the two generated snapshots
   `test/fixtures/tool-contracts.json` and `test/fixtures/structured-outputs.json`. Over the limit, the body line is
   accepted only as `generated: <paths>` (named files of the diff with an `@generated` or `DO NOT EDIT` marker in their first 10 lines stop
   counting, the rest must fit in 400) or
   `mechanical rename OLD -> NEW` (each deleted line with OLD replaced by NEW equals its paired added line, no other line changes); otherwise exit 1 with the reason.
2. `test/prSize.test.ts`: a blocked and an allowed case for each kind; PR 140's 397 lines.
3. `CONTRIBUTING.md` "Tamanho do pull request"; CHANGELOG 0.111.0; version in `package.json`, `package-lock.json` and
   `server.json`.

## Out of scope

Already merged PRs; the workflow file; any server, tool or ceiling change.

## Check

`scripts/verify` exit 0; `node scripts/pr-size.mjs origin/main HEAD` on this branch.
