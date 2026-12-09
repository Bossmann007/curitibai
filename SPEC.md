# SPEC: v0.93.0 Slimmer outputSchema

Approved: task brief from Boss (Enzo's target of at least 35 tools, 2026-12-08), not reviewed by Enzo
**This change publishes nothing**: no workflow run, no tag, no merge. It is based on v0.92.0 (PR 131, merged as b857ee9).

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Free whole-list bytes so about 8 more tools fit under the 160,000-byte ceiling of
[ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md), with no change in behaviour. At v0.92.0 the whole
`tools/list` is 138,118 bytes of 160,000 and `outputSchema` is 94,086 of them. A tool costs about 1,300 bytes a model
reads plus 2,000 to 5,000 of `outputSchema`, so 8 tools need about 40,000.

## Measure (stdio smoke, v0.92.0)

Per tool, name + description + `inputSchema` and `outputSchema` (the table is in the pull request body). The largest
`outputSchema`: `place_at_point` 19,746, `city_calendar` 7,364, `river_levels` 5,026, `procurement_search` 4,686,
`city_facilities_search` 4,483. Counting the JSON of all tools: about 20,700 bytes are field `description` entries, about
13,300 are the leap-year `pattern` zod writes for each `.date()` and `.datetime()` field (259 to 423 bytes, 46 fields),
about 6,650 are the `-9007199254740991` to `9007199254740991` range of 128 `.int()` fields.

## Changes

1. **Three output scalars** in `src/tools/common.ts`: `IsoDate`, `IsoDateTime` and `Int`. Each is a zod `refine` over
   zod's own `z.iso.date()`, `z.iso.datetime()` and `Number.isSafeInteger`, so the server checks exactly what it did,
   plus `.meta()` so the JSON Schema is `{type: "string", format: "date"}`, `{type: "string", format: "date-time"}` and
   `{type: "integer"}`. They replace `z.string().date()`, `z.string().datetime()` and `z.number().int()` in output
   schemas only: every `inputSchema` is byte for byte what it was (`city_calendar`'s `date` input keeps zod's own).
2. **Shorter descriptions** where one sentence was repeated across tools (the service-areas "Empty ... Null ..." note,
   the rounded-point note, the agency note, `skipped_rows`) and one that only repeated the field name. Meaning is kept.
3. **Not done: `$ref` and `$defs`.** zod writes shared schemas inline by default (`reused: "ref"` is an option the SDK
   does not pass), each tool's schema is converted alone so a shared definition saves bytes inside one tool only, and a
   client that does not resolve `$ref` would lose the whole schema. Checked in the zod 4.6.7 and MCP SDK 1.32.2 docs
   (Context7) and by running it.
4. **Contract snapshot** `test/fixtures/tool-contracts.json` changes in `outputSchema` only: no `pattern` on date and
   date-time fields (`format` stays), no safe-integer `minimum` or `maximum`, shorter descriptions, and a nullable
   integer as `"type": ["integer", "null"]`. This loosens what the schema advertises to a client that validates with the
   pattern or the range alone; what the server returns is the same.
5. **Tests**: `test/outputSchemas.test.ts` checks 70 outputs recorded on v0.92.0 (`test/fixtures/structured-outputs.json`,
   at least one for each of the 27 tools) against the published JSON Schema (the SDK's Ajv with formats) and the zod
   schema; that the three scalars accept and refuse what zod's own do (leap days, offsets, 2^53, NaN, `.min`,
   `.nullable`); and that no `outputSchema` carries a date `pattern` or a safe-integer range.
6. **Ceilings**: not changed. The whole-list ceiling stays 160,000 ([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)
   fixes it by owner approval and says nothing about lowering it; lowering it would take back the room this version
   frees). `MAX_PACKED_BYTES` is untouched.
7. **Version and docs**: 0.93.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.93.0; ADR 0005 has a
   dated note with the new numbers; `docs/development.md` names the three scalars.

## Result (stdio smoke)

Name, description and `inputSchema` 36,228 of 50,000 bytes (unchanged). Whole list 138,118 to 116,786 of 160,000;
`outputSchema` 94,086 to 72,754.

## Out of scope

- Any change to what a tool returns, to an input or to a tool description; a new tool.
- Raising or lowering a ceiling; changing `MAX_PACKED_BYTES`.
- `$ref` and `$defs`, removing `additionalProperties: false` or other strictness from the schemas.
- Publishing: no npm, no MCP Registry, no tag, no merge, no `publish.yml` change.

## Check

- `scripts/verify` exits 0 (typecheck, lint, tests, build, pack size, stdio smoke with the tool-list size line).
- `npx vitest run test/outputSchemas.test.ts test/contracts.test.ts`.
- `structuredContent` identical: 758 outputs recorded from the whole test suite on v0.92.0 and on this version, compared
  with timestamps masked (done once by hand, in the pull request).
- `grep -n '^Approved:' SPEC.md`.
