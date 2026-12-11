# Four Cohab guides, file-only: alvará simplificado de moradia popular, 2ª via do boleto, transferência de financiamento, escritura

## Changelog

`city_service_guide` gets four hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for six Carta services of Cohab (checked against a local Carta copy of 2026-12-09): they replace the
generated guide there while the pinned file is readable. Written from pages of the Cohab site read on 2026-12-11, in this project's
own words. Publishes nothing.

- `cohab_alvara_simplificado` ("Emitir Alvará Simplificado Para Moradia Popular", "Alvará de Moradia Popular"): the conditions, the two
  documents and the contacts the Cohab page gives; the page is undated and linked from no page read, and the guide says so.
- `cohab_segunda_via_boleto` ("2ª Via do boleto para pagamento da prestação"): the three channels, the CNR and where to find it.
- `cohab_transferir_financiamento` ("Transferir imóveis com financiamento ativo"): the initial documents, the conditions and the care
  to take when buying from a third party; the final document list comes from Cohab after the analysis.
- `cohab_escritura` ("Escritura definitiva do imóvel", "Solicitar orientação sobre escritura ou registro de imóvel popular"): what
  the pages say before and after the escritura; the Carta de Encaminhamento is tied to the FCVS discount and negotiated debts, as the page does.
- No skip entry. The fila group (73, 82, 74, 1094, 2107, 81, 2104) stays generated: the Cohab pages disagree on income, age and
  scheduling, so it needs its own batch.

## Goal

People asking about these services get what the Cohab pages say, with each page's limits stated, not generic steps.

## Changes

`guides/source.mjs` (four guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesCohabFirstFile.test.ts`, ten citizen
questions (q443 to q452; q451 and q452 pin `data.service` to `carta` on purpose), synthetic Carta titles in `test/eval/world.ts`
(9250 to 9259) and docs.

## Out of scope

`src/tools/guideData.ts`, `src/tools/guideTool.ts`, `src/tools/cityServiceGuide.ts`, `scripts/coverage-report.mjs`, the link allowlist,
`MAX_PACKED_BYTES`, any network call by the server, `servicos.curitiba.pr.gov.br`, `legisladocexterno`, the `cohabct.com.br` hosts and
the other Cohab entries.

## Check

`scripts/verify` exit 0; `test/guidesCohabFirstFile.test.ts` serves the committed file and checks `data.service`.
