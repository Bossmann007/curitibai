# Seven Alimentação guides, file-only: Restaurante Popular, Armazém and Sacolão da Família, Mesa Solidária, Banco de Alimentos, markets, Fazenda Urbana

## Changelog

`city_service_guide` gets seven hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for the 16 Carta services of Alimentação listed by the closed pull request 177 (not checked
again against a Carta copy): they replace the generated guide there while the pinned file is readable. Written from
official pages read again on 2026-12-10. Publishes nothing.

- `restaurante_popular`, `sacolao_familia`, `mercado_municipal`, `fazenda_urbana`: Locais portal pages (addresses,
  hours, contacts); no meal or per-kilo price, which no page read gives.
- `armazem_familia`: Locais pages, the SMSAN price table and the 156 category; no income rule or document list.
- `mesa_solidaria`, `banco_alimentos`: the Banco de Alimentos site and FAQ; no unit address is written.

## Goal

A citizen asking about these food services gets steps backed by official pages instead of the fixed generic steps, at
no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs`, `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesAlimentacaoFile.test.ts`, citizen
questions q233 to q242 (eight invented Carta services in the eval's own data) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; the link allowlist;
any network call by the server; reading `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br` or
`feiraslivres.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; `test/guidesAlimentacaoFile.test.ts` serves the committed file and checks `data.service`.
