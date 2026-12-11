# Carta text cleanup, routing and Carta matching move to the tool module (part 4)

## Changelog

Internal only, no change to any `city_service_guide` answer. The Carta text cleanup (`cleanCartaText` and its patterns),
the routing of Carta titles to hand-written guides (`titleRoutesTo`, `matchCarta`, `BARE_FILLER`) and `cartaFor`, which
calls them, move verbatim from `src/tools/guideData.ts` to `src/tools/guideTool.ts`. In `guideData.ts` no string
changes: `CartaLinks` only gains the `export` keyword.

## Goal

Less logic in the guide data module, and no import from the data module back to the tool module.

## Changes

`src/tools/guideData.ts`, `src/tools/guideTool.ts`, `scripts/coverage-report.mjs` (comment path).

## Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

## Check

`scripts/verify` exit 0; `scripts/guide-parity.mjs` against `main` with no Carta copy, a synthetic one and a real one:
0 differ.
