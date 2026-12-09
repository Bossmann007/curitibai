# SPEC: v0.94.0 Slimmer tool descriptions

Approved: task brief from Boss (room for four planned tools, 2026-12-08), not reviewed by Enzo
**This change publishes nothing**: no workflow run, no tag, no merge. It is based on v0.93.0 (PR 132, merged as e91f669).

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Free at least 1,300 characters under the descriptions guard (`MAX_DESCRIPTIONS_SUM` = 9,600 in
`test/contracts.test.ts`, the sum of every description measured as JSON), with no change in behaviour. At v0.93.0 the
sum is 9,595, so 5 are free; four planned tools need about 1,171 characters. The guard dates from v0.25.0: it keeps
what a model reads to choose a tool short.

## Method (the v0.25.0 one)

Move explanatory notes out of tool descriptions, keep in each description what a model needs to choose the tool and
call it correctly: what it does, when to use it instead of its siblings, the required inputs, what is sent where, the
privacy and precision promises, "not for emergencies", "not real-time", the local file needed, "Read-only",
"(not affiliated)", the untrusted-text warnings. A sentence is removed only when the same fact is still read by the
model somewhere else: the tool's `inputSchema` field description, the `note` or error of the result, the result
itself, or the server `instructions`. The list per tool, with where each fact still is, is in
[docs/tools.md](docs/tools.md#moved-out-in-0940).

Moved, not dropped, and said in the pull request: four caveats and one pointer that are now read only in an input
description or in the answer, not before choosing the tool: `next_buses_near` "holidays not detected" (`day` input),
`tax_reform_curitiba` "from 2027 simulated: true" (`date` input and answer), `events_search` and `useful_phones`
"stale after 3 days" (`stale` flag and the `note` of a stale answer), `city_service_guide` "carta_id from
city_services_search" (`carta_id` input).

## Changes

1. Text of 22 tool descriptions in `src/tools/*.ts`. No name, title, input, output, `outputSchema`, annotation or
   handler changes.
2. `docs/tools.md`: the section "Moved out in 0.94.0".
3. Not changed: the 400-character limit, `MAX_DESCRIPTIONS_SUM` (not raised, not lowered: lowering it would take back the
   room this version frees), the ADR 0005 ceilings (50,000 model-read, 160,000 whole list), `MAX_PACKED_BYTES`,
   `test/fixtures/tool-contracts.json` (inputSchema and outputSchema only, so its diff is empty).
4. Version 0.94.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.94.0; a dated note in ADR 0005.

## Result (stdio smoke, rebuilt `dist/`)

Descriptions sum 9,595 to 8,259 of 9,600 (1,341 free). Name, description and `inputSchema` 36,228 to 34,891 of 50,000.
Whole list 116,786 to 115,449 of 160,000.

## Out of scope

- Any change to what a tool returns, to an input or to an `outputSchema`; a new tool.
- Raising or lowering a ceiling; changing `MAX_PACKED_BYTES`.
- Publishing: no npm, no MCP Registry, no tag, no merge, no `publish.yml` change.

## Check

- `scripts/verify` exits 0.
- `npm run contracts:update` leaves `git diff test/fixtures/tool-contracts.json` empty.
- `grep -n '^Approved:' SPEC.md`.
