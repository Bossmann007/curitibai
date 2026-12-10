# SPEC: v0.129.0

Release of 4 changes merged since 0.128.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Server instructions say how to answer

### Goal

Short, consistent answers from any MCP client, without a card per tool.

### Changes

`src/server.ts`: one static sentence group appended to the instructions, after the existing safety line.

### Out of scope

MCP Apps cards for other tools; tool descriptions.

### Check

`test/answerMethod.test.ts`: the instructions end with the unchanged safety line followed by each answer-method
sentence, exactly, and each emergency number is next to its service.

## Hand-written guides read at run time: two more guides moved (part 5)

### Goal

Free package bytes for new guides under the 252,000-byte cap.

### Changes

Two guides moved by the committed generator, stubs keep title and routing, pin updated, unused constants removed.

### Out of scope

The guides built by the `procecGuide` factory, from `alvara_pj` on: moving them needs that factory in
`guides/source.mjs` too (next part).

### Check

`scripts/guide-parity.mjs` against `main` 0de754f on the operator's Carta copy: 1454 calls, 0 differ. Pack: 247,578 to
245,570 (-2,008).

## Hand-written guides with no package stub (file-only guides)

### Goal

Room for a hand-written guide for each of the about 640 Carta services that have only the generated guide: a stub per
guide costs about 37 packed bytes and 105 bytes of `tools/list`, which allows about 11 more under the 252,000-byte cap
with 4,000 bytes spare (`main` packs 247,578 after PR #189) and fails `scripts/smoke.mjs` near 266.

### Changes

`parseGuidesFile` takes ids beyond the stubs and refuses one that is a package id or `carta`; `cartaGuideResult` tries
the file-only guides after the package routing; `scripts/coverage-report.mjs` counts them; ADR 0019 amended with the
measurement and the threat rows.

### Out of scope

Moving `legisladoc` and `ipardes` (part 5, closed PR #187): a follow-up PR. Writing the new guides. Raising
`GUIDES_MAX_BYTES` (1 MB, about 320 guides at today's length): Enzo's decision.

### Check

`test/fileOnlyGuides.test.ts` (a file-only guide by `carta_id`, the generated guide when the file is unavailable, a
package guide never waits on the file, `open_step` names the file guide), `test/remoteGuides.test.ts` (the new load
checks). Pack: `main` 247,578, this change 247,860 (+282, code only); `tools/list` 132,080 to 132,131 (+51, the id
pattern). With 350 file-only guides added: the same 247,860 and 132,131, so 0 bytes per guide.

## weather_forecast shows a card in MCP Apps hosts

### Goal

A readable forecast in MCP Apps hosts, with no new dependency and no network from the card.

### Changes

`src/tools/weatherForecastCard.ts`: a constant HTML card with a hash-pinned CSP; source text only via `textContent`.

### Out of scope

Other tools; following theme changes after the handshake; answering `ui/resource-teardown` and `ping`.

### Check

`test/weatherForecastCard.test.ts` (fixed bytes, CSP hash, hostile texts under a strict DOM stub, text output
byte-identical to 0.128.0).
