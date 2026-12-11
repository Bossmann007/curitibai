# The service guides file becomes the guide data module; the tool entry moves out (part 1)

## Changelog

Internal only, no change to any `city_service_guide` answer. `src/tools/cityServiceGuide.ts` is renamed
`src/tools/guideData.ts`, which will hold only the guide data, and the tool entry (the handler, the guide lookup with
its run-time file fallback and the generated guide answer) moves verbatim to `src/tools/guideTool.ts`. Later parts move
the rest of the logic out of `guideData.ts`.

## Goal

Split the 2,601-line file so the guide text (health and emergency steps included) sits apart from the tool logic,
without touching a line of guide text.

## Changes

`src/tools/guideData.ts` (renamed; 145 lines removed, 13 internal declarations exported, imports trimmed),
`src/tools/guideTool.ts` (new), `src/tools/index.ts`, `src/tools/remoteGuides.ts`, `scripts/guide-parity.mjs` and the
test imports (module path only).

## Out of scope

Any guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

## Check

`scripts/verify` exit 0; every answer byte-identical to `main` (all service ids, 156 topics and Carta ids, every
`open_step` and consent reply, remote reading on and off).
