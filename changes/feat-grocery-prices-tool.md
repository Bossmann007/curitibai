# grocery_prices: Clique Economia supermarket prices from files you download

## Changelog

- New tool `grocery_prices` ([ADR 0017](docs/adr/0017-clique-economia-grocery-prices.md)): supermarket offers of a
  product from SMSAN's Clique Economia files in `CURITIBAI_DATA_DIR/clique_economia/`, lowest published price first,
  with chain, store address and survey date; `query` and/or `product_id`, `chain`, `address` (words), `days` (7, at
  most 14), `limit`, `offset`; `products` and a "not comparable" note when words match several products; a note when
  the newest file is over 7 days old. No network, no location. 32 tools. Errors `file_not_found` (with the dataset
  link), `invalid_data`, `invalid_argument` (also for a query, chain or address with no word).
- Security review of 3d053ae: short-code ids and categories only, text cut at 120 and masked, file names
  `[0-9A-Za-z._-]`, finite wholesale quantity, `.gitignore` for `clique_economia/` and `*Clique_Economia*.csv`.
- Docs: README, `docs/tools.md`, `docs/local-data.md`, `docs/licences.md`, `docs/privacy.md`, server instructions;
  citizen eval q200 to q202; `test/fixtures/tool-contracts.json` regenerated.

## Goal

"Onde o arroz 5 kg está mais barato?", "tem promoção de leite?": offers from the Prefeitura's own survey, lowest price
first, each with its survey date; "perto de mim" only as a word filter on the store address.

## Changes

`src/tools/groceryPrices.ts` on the part 1 reader: filters, ranking by `lowest` (regular, promotion or loyalty;
wholesale only when alone), `products`, notes, errors; hardening of the reader from the security review.

## Out of scope

Any automated download (file host, c3sl mirror, RSYNC), distance ranking or geocoding, unit prices, price history.

## Check

`scripts/verify` exit 0 with both tools/list ceilings; tests committed before the code. Owner, on a real file:
`{"query": "arroz 5 kg"}` gives offers sorted by `lowest` and `files[0].skipped` near 0. Approved: Enzo 2026-12-08
