# 0014. `bus_route_between`: one transfer from the local itineraries, not a planner

Status: Accepted (issue #128 item 2, owner approval 2026-12-08). Amends [ADR 0013](0013-direct-bus-lines-between-two-points.md).

## Context

ADR 0013 left transfers out: route planners that model transfers and times need a new host, a new dependency or a
disallowed source. Citizen eval q111 (Rodoferroviária to Parque Barigui) gets one direct line, the Linha Turismo, at
500 m; the trip needs a transfer.

A transfer without times does not need a planner: it is the same leg rule as ADR 0013, applied twice and joined at a
stop. On the 2026-11-20 `pontosLinha` file (17,496 rows, 7,248 stops, 695 itineraries), the join's upper bound is
195,920 comparisons; a prototype answered q111 in under 20 ms including the file read.

## Decision

- An optional `max_transfers` (0 or 1, default 0) on `bus_route_between`, not a new tool (ADR 0005: same source,
  guards and envelope; the direct answer in `items` is unchanged and the transfer options are an additional field).
- A transfer joins a stop reached by line 1 after boarding near `from` to a stop where line 2 boards before alighting
  near `to`, the two stops at most 200 m apart, straight line (the same stop included). The two lines differ. The
  change is labelled `same_stop`, `same_group` (the stops share a `GRUPO` in the URBS file; a label, never a join of
  its own, since the widest group was 168 m) or `walk`.
- A pair is dropped when one of its lines is a direct line with no more walking, or when its ride is more than 3x the
  straight-line trip.
- Ranking: total walk, then ride metres, then codes; at most 10 pairs, `transfers_total` gives the count.
- No times, waits, connection check, fares or fare integration; the note says so and points to `bus_departures` at the
  change stop. Distances stay straight-line.
- Data, privacy and errors as in ADR 0013; no new host, no dependency.

Where it is written: `src/tools/busRouteBetween.ts`, `test/busRouteBetween.test.ts`,
`scripts/perf-bus-route-between.mjs`, CHANGELOG 0.96.0.

## Consequences

- 27 tools, unchanged; tools/list grows by 157 bytes (model-read, 34,891 to 35,048 of 50,000) and 2,453 (whole list,
  115,449 to 117,902 of 160,000), measured by the stdio smoke test against 0.94.0.
- The answer can propose a change that does not work in time or on the street; the note says what is not checked.
- Two transfers, times or fares would need a planner: ADR 0013's objection applies to them unchanged.
