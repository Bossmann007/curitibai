# The guide answer and its envelope move from the guide data module to the tool module (part 2)

## Changelog

Internal only, no change to any `city_service_guide` answer. The answer builder (`guideResult`, `answer`, the consent
prompt text, the licence notes, the Autorização Digital note and the Carta copy reader) moves verbatim from
`src/tools/guideData.ts` to `src/tools/guideTool.ts`. `scripts/guide-parity.mjs` now takes the dist module of each
checkout, so it compares a checkout from before the split too; it also compares the consent prompt and link sent to the
client under every client reply, and runs without a Carta copy.

## Goal

Less logic in the guide data module, with no line of guide text touched.

## Changes

`src/tools/guideData.ts`, `src/tools/guideTool.ts`, `scripts/guide-parity.mjs`.

## Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

## Check

`scripts/verify` exit 0; `scripts/guide-parity.mjs` against `main`: 0 differ. Against the last commit before the split
(older `guides/guides.json`): 0 differ with remote reading off, or without a Carta copy.
