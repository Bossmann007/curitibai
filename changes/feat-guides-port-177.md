# Seven Alimentação guides, file-only: Restaurante Popular, Armazém and Sacolão da Família, Mesa Solidária, Banco de Alimentos, markets, Fazenda Urbana

## Changelog

`city_service_guide` gets seven hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for the 16 Carta services of Alimentação that the closed pull request 177 listed (not
checked again against a Carta copy): they replace the generated guide there while the pinned file is readable. Written
from official pages read again on 2026-12-10. Publishes nothing.

- `restaurante_popular`, `sacolao_familia`, `mercado_municipal`, `fazenda_urbana`: the SMSAN page and unit pages on
  the Locais portal (addresses, hours, service contacts); no meal or per-kilo price, which no page read gives.
- `armazem_familia`: the same Locais pages, the SMSAN weekly price table and the Central 156 category page; no income
  rule or document list is stated. "Consultar Tabela de Preços" routes here only as that bare title.
- `mesa_solidaria` and `banco_alimentos`: the Banco de Alimentos de Curitiba site and FAQ; the guide never donates,
  pays or registers; the Mesa Solidária units are pointed to `city_facilities_search`, no address is written.

## Goal

A citizen asking about the Restaurante Popular, the Armazém or Sacolão da Família, the Mesa Solidária, the Banco de
Alimentos, the municipal markets or the Fazenda Urbana gets steps backed by official pages instead of the fixed
generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs`, regenerated `guides/guides.json` and the `GUIDES_SHA256` pin; `test/guidesAlimentacaoFile.test.ts`;
ten citizen questions (q233 to q242) with eight invented Carta services in the eval's own data folder; docs.

## Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; widening the link
allowlist; any network call by the server; reading `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br`,
`guia.curitiba.pr.gov.br` or `feiraslivres.curitiba.pr.gov.br`; the skipped services listed in the pull request.

## Check

`scripts/verify` exit 0; `test/guidesAlimentacaoFile.test.ts` serves the committed file and checks `data.service`.
