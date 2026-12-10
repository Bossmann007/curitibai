# Clique Economia reader

## Changelog

- Clique Economia reader (`src/sources/cliqueEconomia.ts`): the dated daily files the user saves in
  `CURITIBAI_DATA_DIR/clique_economia/`, a day window, the newest survey per chain, store and product, prices in `.` or
  `,`, 0 or empty as "not offered"; the daily data dictionary file is skipped, and a file whose rows all have a
  `data_pesquisa` that is not `YYYY-MM-DD` says so. Not yet used by a tool (`grocery_prices` follows,
  [ADR 0017](docs/adr/0017-clique-economia-grocery-prices.md)). `scripts/check-no-catalog` refuses a tracked
  `*Clique_Economia*.csv`. Docs: ADR 0017, `docs/sources.md`.

## Goal

Part 1 of `grocery_prices` (issue #128 item 3, SPEC approved by Enzo on 2026-12-08): read the SMSAN Clique Economia
files the user downloads, with no network call.

## Changes

1. `src/sources/cliqueEconomia.ts`: file window, header by name, row skips, merge of the newest survey.
2. `scripts/check-no-catalog`: no tracked Clique Economia file.
3. ADR 0017 and the `docs/sources.md` entry; synthetic fixtures in `test/fixtures/clique_economia/`.

## Out of scope

The tool itself (part 2), any automated download (file host, c3sl mirror, RSYNC), distance ranking.

## Check

`scripts/verify` exit 0; `test/cliqueEconomia.test.ts` committed before the reader and failing there.
Approved: Enzo 2026-12-08
