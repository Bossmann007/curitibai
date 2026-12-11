# Two more Imóvel e Construção guides, file-only: cancelling an unregistered unificação or subdivisão, and street paving projects

## Changelog

`city_service_guide` gets two hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for two Carta services of Imóvel e Construção (checked against a local Carta copy of 2026-12-09):
each replaces the generated guide there while the pinned file is readable. Six services get a written skip reason.
Publishes nothing.

- `cancelamento_parcelamento_solo` ("Cancelamento de Projeto Aprovado"): the conditions of the PROCEC subject for
  cancelling a unificação or subdivisão project not yet taken to the Registro de Imóveis, the owners' authorization, the
  IPTU and debt consequences and the complementação rule; no fee amount, no analysis deadline.
- `pavimentacao_projetos_vistorias` ("Pavimentação - Projetos e Vistorias"): the SMOP page and its June 2019 procedure
  (documents to file, analysis rule, Termo de Responsabilidade, recebimento), dated, with the protocol address, phones and hours.

## Goal

A citizen or a responsible technician asking about these two services gets what the Prefeitura's pages say, with every
condition they state, instead of generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (two guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `guides/skip-reasons.json` (176, 178, 700, 819,
1925, 2314), `test/guidesImovelSixthFile.test.ts`, ten citizen questions (q433 to q442), synthetic Carta titles in
`test/eval/world.ts` (9240 to 9247) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, `src/tools/guideData.ts`,
`src/tools/guideTool.ts`, the link allowlist or `MAX_PACKED_BYTES`; any network call by the server; submitting anything to the
Prefeitura; reading `servicos.curitiba.pr.gov.br` or `legisladocexterno`; the other Imóvel e Construção entries (listed in
`docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesImovelSixthFile.test.ts` serves the committed file and checks `data.service`, the
conditions, phones and the negative titles.
