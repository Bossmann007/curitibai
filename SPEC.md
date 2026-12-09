# SPEC: v0.120.0 Real-time buses: a guide to the official ItiBus page, no network call

Asked by the owner's decision of 2026-12-09 in issue 122 (map 118; research in 119, 120, 121): the Curitiba App row
"Real-time buses" is covered by a guide that gives the official no-login URBS ItiBus link for the citizen to open.
**This change publishes nothing**: no workflow run, no tag, no merge. It is merged with main at f4bfdd0
(0.119.0, the Receita check, PR 154), so 0.120.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A citizen who asks where a bus is now gets the ItiBus link, a one-line note on where positions come from, and a pointer to
the timetable tools. CuritibAI calls neither ItiBus, the URBS site nor the URBS WebService (personal, non-transferable
login; the site refuses non-browser clients). The 1.0 gate row moves from none to guide.

## Changes

1. `city_service_guide` `service` `itibus` (`src/tools/cityServiceGuide.ts`), extending the tool per
   [ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md): it already links `www.urbs.curitiba.pr.gov.br` through
   the allowlist and is the tool the scoreboard counts as a guide. 31 tools, unchanged.
2. [ADR 0015](docs/adr/0015-realtime-buses-guide-to-itibus.md) with the options not chosen; ADR 0010 marked amended.
3. Rule 1 of `docs/roadmap-1.0.md` counts a guide for an official live page with no login and no open feed or terms.
4. `docs/tools.md` row Real-time buses: guide. The count comes from `scripts/coverage-report.mjs` (`GUIDE_TERMS` gets
   `itibus`), never by hand.
5. Citizen eval q106, q107 answer with the guide; `APP_GAPS` is empty.
6. Version 0.120.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.120.0.

## Out of scope

A data tool, a call to ItiBus or the URBS WebService, a LAI request to URBS (open questions of 119 and 120), a position
or arrival time of any bus, the Curitiba App in visitor mode (not verified).

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings of issue 127 still passing (smoke test).
- The test commit fails before the code (guide missing, eval q106 and q107, the table row); all pass after it.
- `node scripts/coverage-report.mjs --tools docs/tools.md` prints 17 gated rows, 17 covered.
