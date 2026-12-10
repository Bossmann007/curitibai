# Assistência Social guides, third batch: Gás do Povo, Tarifa Social de Energia, IR donations to the municipal funds

## Changelog

`city_service_guide` gets three hand-written guides that replace the generated guide for 4 services of the Carta
category Assistência Social (local copy), written from official pages read on 2026-12-10
([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). Publishes nothing.

- `gas_do_povo`: the MDS page on gov.br; never says a family qualifies, sends to the `cadunico` guide first.
- `tarifa_social`: the ANEEL page on gov.br; the discount is automatic, the guide gives no discount amount.
- `doacao_fundos` (both "Doação IR Devido" services): the SMDH donations page; links the page, not the donation forms.
- `scripts/coverage-report.mjs` gets the same Carta words; contracts regenerated; docs updated.

## Goal

A citizen asking about the Gás do Povo voucher, the social electricity tariff or donating part of the income tax to
the children's or older people's fund gets steps backed by official pages instead of the fixed generic steps.

## Changes

Three guides in `src/tools/cityServiceGuide.ts`, Carta words, tests and docs.

## Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br` or
`www.curitiba.pr.gov.br`; skipped services are listed in the pull request. The package is 141 bytes under its packed
size ceiling after this change, so a further batch needs a trim of what the package ships first.

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 45 → 41.
