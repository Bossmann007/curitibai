# The Central 156 topic guide and the generated guide move to the tool module (part 3)

## Changelog

Internal only, no change to any `city_service_guide` answer. The Central 156 topic guide (`guideForTopic`) and the
guide generated from the Carta copy (`generatedGuide`, `cartaText`, `handWrittenFor`, `reachesCartaService`) move
verbatim from `src/tools/guideData.ts` to `src/tools/guideTool.ts`. In `guideData.ts` no string changes: eleven
declarations only gain the `export` keyword so the tool module can use them.

## Goal

Less logic in the guide data module.

## Changes

`src/tools/guideData.ts`, `src/tools/guideTool.ts`.

## Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

## Check

`scripts/verify` exit 0; `scripts/guide-parity.mjs` against `main`, with and without a Carta copy: 0 differ.
