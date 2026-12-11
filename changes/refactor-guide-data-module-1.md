# The service guides file becomes the guide data module; the tool entry moves out (part 1)

## Changelog

Internal only, no change to any `city_service_guide` answer. `src/tools/cityServiceGuide.ts` is renamed
`src/tools/guideData.ts`, to hold only the guide data, and the tool entry (handler, guide lookup with its run-time file
fallback, generated guide answer) moves verbatim to `src/tools/guideTool.ts`. Later parts move the rest of the logic.

## Goal

Split the 2,601-line file so the guide text (health and emergency steps included) sits apart from the tool logic,
without touching a line of guide text.

## Changes

`src/tools/guideData.ts` (renamed: 145 lines out, 13 declarations exported, imports trimmed), `src/tools/guideTool.ts`
(new); module paths in `src/tools/index.ts`, `src/tools/remoteGuides.ts`, `scripts/guide-parity.mjs`,
`scripts/coverage-report.mjs` (comments), `docs/sources.md` and the tests.

## Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

## Check

`scripts/verify` exit 0; every answer byte-identical to `main` (service ids, 156 topics, Carta ids, every `open_step`
and consent reply, remote reading on and off).
