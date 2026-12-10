# Alimentação guides: Restaurante Popular, Armazém and Sacolão da Família, Mesa Solidária, Banco de Alimentos, markets, Fazenda Urbana

## Changelog

`city_service_guide` gets seven hand-written guides that replace the generated guide for 16 services of the Carta
category Alimentação (local copy), written from official pages read on 2026-12-10
([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). Publishes nothing.

- `restaurante_popular`, `sacolao_familia`, `mercado_municipal`, `fazenda_urbana`: the SMSAN page and unit pages on
  the Locais portal (addresses, hours, service contacts); no meal or per-kilo price, which no page read gives.
- `armazem_familia`: the same Locais pages and the SMSAN weekly price table; it points to the existing 156 category and
  to the Carta online link (its purpose not verified), opened and logged into by the citizen; no income rule or
  document list is stated. "Consultar Tabela de Preços" routes here only as that bare title.
- `mesa_solidaria` and `banco_alimentos`: the Banco de Alimentos de Curitiba site and FAQ; the guide never donates,
  pays or registers.
- `scripts/coverage-report.mjs` gets the same Carta words; contracts regenerated; docs updated.

## Goal

A citizen asking about the Restaurante Popular, the Armazém or Sacolão da Família, the Mesa Solidária, the Banco de
Alimentos, the municipal markets or the Fazenda Urbana gets steps backed by official pages instead of the fixed
generic steps.

## Changes

Seven guides in `src/tools/cityServiceGuide.ts`, Carta words, tests, eval questions q233 to q242 and docs.

## Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br`, `guia.curitiba.pr.gov.br` or `feiraslivres.curitiba.pr.gov.br`; skipped services are listed
in the pull request.

## Check

`scripts/verify`; `node scripts/coverage-report.mjs --carta <local copy>`:
Alimentação generated 50 → 34.
