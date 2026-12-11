# Link allowlist moves to the tool module, which is cityServiceGuide.ts again (part 6)

## Changelog

Internal only, no change to any `city_service_guide` answer or to which links pass. The step-link allowlist
(`EXACT_HOSTS`, `CITY_ZONE`, `UNSAFE_RAW`, `allowedUrl`, `isAllowedUrl`) moves verbatim from `src/tools/guideData.ts`
to the tool module, which is renamed back from `src/tools/guideTool.ts` to `src/tools/cityServiceGuide.ts`. The
temporary `export * from "./guideData.js"` is gone: guide data is imported from `guideData.ts`, the tool from
`cityServiceGuide.ts`. A test keeps one definition of `allowedUrl` and `EXACT_HOSTS` in `src/` and checks that
`loadRemoteGuides` still receives `allowedUrl` from the tool.

## Goal

Closes the split of principles finding A1 #13: `cityServiceGuide.ts` holds the tool, `guideData.ts` holds guide data
only.

## Changes

`src/tools/cityServiceGuide.ts` (renamed), `src/tools/guideData.ts`, `src/tools/index.ts`, test imports,
`test/guideAllowlistSingle.test.ts`, `scripts/coverage-report.mjs` and `scripts/guide-parity.mjs` (paths in text),
`SPEC.md` (path).

## Out of scope

Guide text, the allowlist's hosts and rules, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

## Check

`scripts/verify` exit 0; an allowlist fuzz against `main`'s built `dist`: 0 differ; `scripts/guide-parity.mjs`
against `main` with no Carta copy, a synthetic one and a real one: 0 differ.
