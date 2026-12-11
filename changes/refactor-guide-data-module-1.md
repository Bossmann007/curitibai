# The service guides file becomes the guide data module; the tool entry moves out (part 1)

## Changelog

Internal only, no change to any `city_service_guide` answer. `src/tools/cityServiceGuide.ts` is renamed
`src/tools/guideData.ts`, to hold only the guide data, and the tool entry moves verbatim to `src/tools/guideTool.ts`.

## Goal

Guide text (health and emergency steps included) apart from the tool logic, with no line of guide text touched.

## Changes

`src/tools/guideData.ts` (renamed: 145 lines out, 13 declarations exported), `src/tools/guideTool.ts` (new); module
paths in `src/tools/`, `scripts/`, `docs/sources.md` and the tests.

## Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

## Check

`scripts/verify` exit 0; every answer, `open_step` and consent prompt byte-identical to `main`.
