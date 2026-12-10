# Hand-written guides read at run time: loader, checks and pinned file (step 1 of 2)

## Changelog

[ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md): non-risk hand-written guides will be read from
`guides/guides.json` at the release tag, sha256-pinned, refused whole on any fault. This adds the loader, the checks,
`scripts/build-guides.mjs`, `scripts/guide-parity.mjs` and an empty file; `city_service_guide` makes no request yet.

## Goal

Keep the package under the 252,000-byte cap while guides keep being added.

## Changes

`src/tools/remoteGuides.ts`, `loadFixed` in `src/sources/publishedData.ts`, `guides/`, two scripts, tests, ADR, docs.

## Out of scope

Moving the guides, wiring the tool and its fallback, `scripts/coverage-report.mjs` (step 2).

## Check

`test/remoteGuides.test.ts`; `scripts/guide-parity.mjs` against `main`: 694 calls, 0 differ.
