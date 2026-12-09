# 0017. Clique Economia prices: a tool that returns rows from a known local file

Status: Accepted (owner approval of the Clique Economia SPEC, 2026-12-08, OpenBot card curitibai-specs-2026-12-08,
"Aprovar com essas escolhas"). Issue #128, backlog item 3.

## Context

Issue #128 ranks Clique Economia (SMSAN grocery prices, CC BY 4.0, a daily CSV of about 750 items in medium and large
markets) third. Its files are on `mid-dadosabertos.curitiba.pr.gov.br`, which robots.txt disallows
([ADR 0004](0004-user-downloads-for-blocked-hosts.md)). `local_csv_summary` cannot answer "where is it cheapest": it
never returns rows, refuses address columns by name and refuses a filter with `group_by`, by design for files that may
hold personal data ([ADR 0008](0008-local-csv-summary-small-counts.md)). A mode returning rows inside it would break
the contract that protects the 156 file.

## Decision

A new tool, `grocery_prices`, reads the daily files the user saves, names unchanged, in
`CURITIBAI_DATA_DIR/clique_economia/`: the newest file's date and the files of the `days` before it (default 7, at most
14 files, 8 MB each), keeping the newest survey per chain, store address and product. It returns offers with chain,
store address and survey date, ranked by the lowest published price (regular, promotion or loyalty; wholesale only when
it is the only one). A price of 0 or empty is "not offered". It takes no location: `address` is a word filter, there is
no distance ranking, and it makes no request.

Returning store addresses is allowed here because the dataset is known (its 12 columns are required by name) and the
column is a business address; the name-based refusal in `local_csv_summary` stays for unknown CSVs. Free text still
passes the contact-data mask. This is a new tool under [ADR 0005](0005-extend-a-tool-before-adding-one.md) because
source, guards and answer shape differ.

Where it is written: `src/sources/cliqueEconomia.ts`, `src/tools/groceryPrices.ts`, their tests,
`scripts/check-no-catalog` (no tracked `*Clique_Economia*.csv`), `docs/sources.md`.

## Consequences

- Prices are as fresh as the user's last download; the answer gives each offer's survey date and says so.
- Not verified with the publisher: that `0.00` means "not offered", the real file's separator and encoding (both `;`
  and `,`, UTF-8 and Latin-1 are read), and whether one `id_produto` is the same product in every chain.
- Distance ranking needs a geocoder (a new host and decision). Automated download, including the RSYNC route the portal
  recommends, is a separate decision; out of scope.
