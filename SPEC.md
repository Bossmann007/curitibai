# SPEC: v0.114.0 Bad-input tests for `school_ideb` and `fuel_prices`

Asked by the principles Part A audit of merged PRs 139 and 141 (FAIL): the rejects table in `test/tools.test.ts` had no
bad-input case for `school_ideb` or `fuel_prices`. **This change publishes nothing**: no `src` change, no workflow run,
no tag. Versions in the merge queue: 0.112.0 (PR 149), 0.113.0 (PR 148), 0.114.0 (this PR).

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Every input rule of the two tools is pinned by a test that fails when the rule is loosened.

## Changes

1. `test/tools.test.ts`, new table `input schema`, nine cases, each one field wrong and the rest valid:
   `school_ideb` `inep_code` "1234567", `query` "a", `stage` "medio", `limit` 0 and 51; `fuel_prices` `{}`,
   `product` "querosene", `bairro` "a", `limit` 101. Each asserts `isError`, the text starting
   `MCP error -32602: Input validation error: Invalid arguments for tool <name>:`, and no outgoing request.
2. Version 0.114.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.114.0.

## Out of scope

No change to `src/`, the tools or their schemas. A case that the schema accepts would be reported as a bug, not fixed
here (none was found).

## Check

`scripts/verify` exits 0. Mutation check: `limit` of `school_ideb` loosened to `max(500)` makes the `limit: 51` case
fail; `src` restored.
