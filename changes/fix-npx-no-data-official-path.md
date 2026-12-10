# A plain npx install never answers a bare "no data"

## Changelog

The eight tools that need a file a plain `npx` install does not have now start their missing-data error with the
official place to get the answer: the five bus tools (`bus_lines_search`, `bus_line_stops`, `bus_departures`,
`next_buses_near`, `bus_route_between`; also `bus_stops_near` with `line_code`) with `city_service_guide` `itibus` and
the URBS site or the 156; `city_services_search` and `city_points_search` with the Carta de Serviços page and the
Central 156 (site and phone 156), and for a health category or none, `city_points_search` also ends with 192 (SAMU) and 193 (Bombeiros); `grocery_prices` with the Clique Economia dataset page. `grocery_prices` with no
`CURITIBAI_DATA_DIR` now explains itself instead of a bare `data_dir_not_set`. Error codes are unchanged.

The 1.0 scoreboard counts a row as data (✓) only when its tools work on a plain `npx` install with no extra data file
(the owner's rule of 2026-12-10): the Consultas, Transport information and Education information rows become `partial`, and the count goes
from 17 of 17 gated rows covered to 14 of 17 ([docs/roadmap-1.0.md](docs/roadmap-1.0.md)).

## Goal

A citizen who installs CuritibAI with a plain `npx` install never hits a bare "no data" answer: each tool that lacks its
data file starts its answer with the official place to get the information.

## Changes

One helper, `officialFirst` in `src/tools/common.ts`, builds every such message (`Official source: ...` first, then how
to add the file). `urbsFailure` picks the bus lead, or the Carta and 156 lead for the points file; `OPEN_156_URL` moves
next to `CITY_SERVICES_SOURCE_URL` so the bus tools can reuse it without an import cycle. No new URL or host.

ADR 0016 is amended: a release's approval is the review of its release PR, so `SPEC.md` has an `Approved:` line only
when a fragment carried one.

## Out of scope

Shipping the data files in the package, a new error code, and the tools that already work on a plain install through
the published copy or a public API (`events_search`, `fuel_prices`, `useful_phones`, `city_statistics`).

## Check

`test/coverageReport.test.ts` (the real table: Consultas, Transport information and Education information not covered, 14 of 17);
`test/bus.test.ts` (the five bus tools with no data folder start with the ItiBus guide and the URBS site),
`test/cityServices.test.ts` (`city_services_search` and `city_points_search` start with the Carta page and the 156; bad
input and a refused file get no lead), `test/groceryPrices.test.ts` (missing folder, missing file and no data folder
start with the Clique Economia page); `scripts/verify`.
