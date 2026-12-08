# SPEC: v0.91.0 The AI assistant row leaves the 1.0 gate count

Approved: task brief relaying the owner's decision of 2026-12-08 (Enzo), not reviewed by Enzo
**This change publishes nothing**: no workflow run, no tag, no merge.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Owner decision, 2026-12-08: the "AI assistant" row of "Compared with the Curitiba App" in `docs/tools.md` leaves the
1.0 gate count and stays visible in the table. CuritibAI is a read-only MCP server that gives tools to the assistant
the user picks (Claude, ChatGPT) and does not answer by itself, so the row can never be covered by design.

## Changes

1. `docs/roadmap-1.0.md` gate item 1: a row may be marked `out of scope` when the owner decides CuritibAI cannot offer
   it by design; it stays in the table with its reason, is not counted, and the decision is dated. "Leaves the table
   only when the app no longer offers it" is unchanged.
2. `docs/tools.md`: the AI assistant row is `out of scope` (was `partial`) with "owner decision 2026-12-08"; the line
   above the table and the refresh note say so.
3. `scripts/coverage-report.mjs` (and its `.d.mts`): the exact status `out of scope` is the class `out_of_scope`, left
   out of the gated rows like `extra` and reported as its own count; `rows` is the gated count.
4. `test/coverageReport.test.ts`: such a row is parsed, counted in `out_of_scope` and not in `rows`, `covered` or
   `not_covered`; near-miss statuses still fail.
5. CHANGELOG 0.91.0, version 0.91.0 in `package.json`, `package-lock.json`, `server.json`.

## Out of scope

Any other row, any tool code under `src/`, any new file, any new question or source.

## Check

- `scripts/verify` exits 0 on the PR head.
- `node scripts/coverage-report.mjs --tools docs/tools.md` (part (a) only): 17 gated rows, 16 covered, `out of scope 1`;
  not covered: Real-time buses (none).
