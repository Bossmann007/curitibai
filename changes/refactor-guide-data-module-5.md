# Guide schemas and step building move to the tool module (part 5)

## Changelog

Internal only, no change to any `city_service_guide` answer or schema. `GuideId`, `GUIDE_IDS`, `CONSENT_RULE`, the
input and output schemas, `CartaInfo`, `StepOut`, `CartaLinks`, `CARTA_HOW_TO` and `buildSteps` move verbatim from
`src/tools/guideData.ts` to `src/tools/guideTool.ts`. The temporary exports added in parts 1 to 4 on `CONSENT_RULE`,
`CartaText`, `CartaInfo`, `StepOut`, `CartaLinks` and `CARTA_HOW_TO` are dropped.

## Goal

The guide data module holds guide data and the URL allowlist only; it no longer imports zod.

## Changes

`src/tools/guideData.ts`, `src/tools/guideTool.ts`.

## Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`, the rename back to `cityServiceGuide.ts` (part 6).

## Check

`scripts/verify` exit 0; `scripts/guide-parity.mjs` against `main` with no Carta copy and a synthetic one: 0 differ;
the tool's input and output JSON schemas are equal to `main`'s.
