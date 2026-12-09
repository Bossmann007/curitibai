# SPEC: v0.128.0 `grocery_prices`, Clique Economia prices from files the user downloads

Approved: Enzo 2026-12-08 (OpenBot card curitibai-specs-2026-12-08, "Aprovar com essas escolhas"). Choices: new tool
grocery_prices; store addresses returned; address word filter only; days 7 / max 14; 0.00 = absent; rsync out of scope.
Issue #128, backlog item 3. This file condenses that SPEC for the version being built (decision:
[ADR 0017](docs/adr/0017-clique-economia-grocery-prices.md)). **Publishes nothing**: no tag, no merge.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)).

## Goal

"Onde o arroz 5 kg está mais barato?", "quanto custa o café X no mercado Y?", "tem promoção de leite?": offers from the
Prefeitura's own survey, lowest published price first, each with its survey date. "Perto de mim" only as a word filter
on the store address.

## Changes

1. `src/sources/cliqueEconomia.ts`: dated files in `CURITIBAI_DATA_DIR/clique_economia/`, the `days` window ending at
   the newest date (at most 14 files, 8 MB each), header by name, `.` or `,` decimals, rows with a wrong cell count, a
   bad date or no positive price skipped and counted, newest survey per (chain, address, product).
2. `src/tools/groceryPrices.ts` (`grocery_prices`): `query` and/or `product_id`, `chain`, `address`, `days`, `limit`, `offset`; `lowest` =
   smallest of regular, promotion, loyalty (wholesale only when alone); `products` when words match several products.
3. `scripts/check-no-catalog` refuses a tracked `*Clique_Economia*.csv`; synthetic fixtures only.
4. Docs, citizen eval, version 0.128.0 (`package.json`, `package-lock.json`, `server.json`, CHANGELOG).

## Out of scope

Any automated download (file host, c3sl mirror, RSYNC), distance ranking or geocoding, unit prices, price history,
category names.

## Check

`scripts/verify` exit 0 with both tools/list ceilings; `test/cliqueEconomia.test.ts` and `test/groceryPrices.test.ts`
committed before the code and failing there. Manual check on a real file (owner): `grocery_prices` with
`{"query": "arroz 5 kg"}`, offers sorted by `lowest`, `files[0].skipped` near 0.
