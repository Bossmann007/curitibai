# Hand-written guides with no package stub (file-only guides)

## Changelog

`city_service_guide` can serve a hand-written guide that lives only in `guides/guides.json`, id, title and Carta routing
included ([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md), amended): it is reached through
`carta_id`, after every package guide, and costs nothing in the package or in `tools/list`. With the file unavailable
the generated guide answers. `data.service` may now be such a guide's id. No guide is added or moved by this change.

## Goal

Room for a hand-written guide for each of the about 640 Carta services that have only the generated guide: a stub per
guide costs about 37 packed bytes and 105 bytes of `tools/list`, which allows about 11 more under the 252,000-byte cap
with 4,000 bytes spare (`main` packs 247,578 after PR #189) and fails `scripts/smoke.mjs` near 266.

## Changes

`parseGuidesFile` takes ids beyond the stubs and refuses one that is a package id or `carta`; `cartaGuideResult` tries
the file-only guides after the package routing; `scripts/coverage-report.mjs` counts them; ADR 0019 amended with the
measurement and the threat rows.

## Out of scope

Moving `legisladoc` and `ipardes` (part 5, closed PR #187): a follow-up PR. Writing the new guides. Raising
`GUIDES_MAX_BYTES` (1 MB, about 320 guides at today's length): Enzo's decision.

## Check

`test/fileOnlyGuides.test.ts` (a file-only guide by `carta_id`, the generated guide when the file is unavailable, a
package guide never waits on the file, `open_step` names the file guide), `test/remoteGuides.test.ts` (the new load
checks). Pack: `main` 247,578, this change 247,799 (+221, code only); `tools/list` 132,080 to 132,131 (+51, the id
pattern). With 350 file-only guides added: the same 247,799 and 132,131, so 0 bytes per guide.
