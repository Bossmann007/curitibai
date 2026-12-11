# Three Trânsito guides, file-only: Alerta de Autuação for companies, extrato de débitos and CNH points

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for three Carta services of Trânsito (checked against a local Carta copy of 2026-12-09): they
replace the generated guide there while the pinned file is readable. Written from the Detran-PR pages the Carta entries
link, read with `GET` only on 2026-12-10. Publishes nothing. First batch of Trânsito: most other Trânsito entries link a
login-only or script-only page, a host the link allowlist does not hold, or no page, so nothing citable was found.

- `alerta_autuacao_pj` ("Multa - Alerta de Autuação para Pessoa Jurídica"): who may ask, the documents, the Central de
  Segurança login, the 30-day analysis, free, the Detran-PR central.
- `extrato_debitos_veiculo` ("Extrato de débitos de multa do veículo"): the Detran-PR "Consulta Consolidada do Veículo"
  form needs the Renavam and the text of an image; its Carta link is http, so the generated guide had no link to it.
- `pontuacao_cnh` ("Multa - Consulta Pontuação na Carteira Nacional de Motorista"): the link opens the Central de
  Segurança login of the Estado do Paraná, not the e-Cidadão; the Carta link is http, so the generated guide had none.

## Goal

A citizen or a company asking about the Alerta de Autuação, the extrato de débitos of a vehicle or the points on a CNH
gets the right Detran-PR page, the right login and what to prepare, instead of generic steps, at no cost in packed
bytes or `tools/list` size.

## Changes

`guides/source.mjs` (three guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesTransitoFile.test.ts`,
four citizen questions (q273 to q276) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs` or
`src/tools/cityServiceGuide.ts`; the link allowlist; any network call by the server; submitting anything to the Detran-PR
or the Prefeitura; reading `servicos.curitiba.pr.gov.br`; the other Trânsito entries (reasons in the pull request).

## Check

`scripts/verify` exit 0; `test/guidesTransitoFile.test.ts` serves the committed file and checks `data.service`.
