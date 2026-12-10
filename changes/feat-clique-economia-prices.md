# Clique Economia reader

## Changelog

- Clique Economia reader (`src/sources/cliqueEconomia.ts`) for the daily files the user saves in
  `CURITIBAI_DATA_DIR/clique_economia/`: day window, newest survey per chain, store and product, `.` or `,` prices, 0 or
  empty as "not offered", the data dictionary skipped, a reason when no row has a `YYYY-MM-DD` date. No tool yet
  ([ADR 0017](docs/adr/0017-clique-economia-grocery-prices.md)). `scripts/check-no-catalog` refuses a tracked
  `*Clique_Economia*.csv`.

## Goal

Part 1 of `grocery_prices` (issue #128 item 3): read the files the user downloads, no network.

## Changes

The reader, the check-no-catalog rule, ADR 0017, `docs/sources.md`, synthetic fixtures.

## Out of scope

The tool (part 2), any automated download, distance ranking.

## Check

`scripts/verify` exit 0; reader tests committed first and failing. Approved: Enzo 2026-12-08
