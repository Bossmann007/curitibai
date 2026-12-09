# SPEC: v0.115.0 Pin the `cleanField` and zod `max()` code-point agreement

Asked by the Change Reviewer (PR 150). **This change publishes nothing**: no workflow run, no tag, no merge. Built on
main at 0.110.0; 0.111.0 to 0.114.0 are taken by open PRs.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

`cleanField` cuts at `max` code points and the fuel reader (`src/sources/anp.ts`) checks `z.string().max(120)`. With the
pinned zod 4.6.7 `.max()` counts code points too (`node_modules/zod/v4/core/checks.js`), so a 120-emoji field (240
UTF-16 units) is valid. Pin that agreement, so a zod that counts UTF-16 units fails `scripts/verify` instead of
rejecting the whole fuel file on a Monday.

## Changes

1. `test/fetchFuelPrices.test.ts`, one test: `cleanField` keeps 120 emoji whole and cuts 121 to 119 plus "…"; the
   collector writes both; `buildFuel` accepts the file.
2. Version 0.115.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.115.0.
3. **No change to `src/`**, the tools or their descriptions.

## Out of scope

Cutting `cleanField` at UTF-16 units (it fixes nothing and halves the cap for astral text in every caller), and any
other change.

## Check

- `scripts/verify` exit 0.
- With the reader's `Text` schema changed to count UTF-16 units, the new test fails with `FuelLayoutError`.
