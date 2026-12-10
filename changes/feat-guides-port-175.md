# Three Assistência Social guides, file-only: Gás do Povo, Tarifa Social de Energia, IR donations to the municipal funds

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for the Carta services titled Gás do Povo, Tarifa Social de Energia Elétrica and Doação IR
Devido (two titles), as listed by the closed pull request 175 and not checked again against a Carta copy: they replace the
generated guide there while the pinned file is readable. Written from official pages read again on 2026-12-10. Publishes
nothing.

- `gas_do_povo`: the MDS page on gov.br; never says a family qualifies, sends to the `cadunico` guide first.
- `tarifa_social`: the ANEEL page on gov.br; the discount is automatic, the guide gives no discount amount.
- `doacao_fundos` (both "Doação IR Devido" services): the SMDH donations page; links the page, not the donation forms.

## Goal

A citizen asking about the Gás do Povo voucher, the social electricity tariff or donating part of the income tax to
the children's or older people's fund gets steps backed by official pages instead of the fixed generic steps, at no
cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs`, regenerated `guides/guides.json` and the `GUIDES_SHA256` pin; `test/guidesAssistenciaFile.test.ts`;
ten citizen questions (q213 to q222) with four invented Carta services in the eval's own data folder (the three
`open_step` questions fail when the file guide is not the one served; the others check the shape only); docs.

## Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; widening the link
allowlist; any network call by the server; reading `servicos.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; `test/guidesAssistenciaFile.test.ts` serves the committed file and checks `data.service`.
