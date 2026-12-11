# Seven Trânsito PROCEC guides, file-only: Guia Amarela alerts, via local, arruamento, PGT term and signage analysis

## Changelog

`city_service_guide` gets seven hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for nine Carta services of Trânsito (checked against a local Carta copy of 2026-12-09): they
replace the generated guide there while the pinned file is readable. Written from the public detail of eight PROCEC
subjects read on 2026-12-10. Publishes nothing. Second batch of Trânsito, after the Detran-PR guides.

- `alerta_guia_amarela` (7599): the alerts on the lot's Guia Amarela and the four documents the subject lists.
- `via_local_projeto` (7579) and `arruamento_projeto` (7583): the Projeto Geométrico and the paisagismo/calçamento
  project, the decree the pages cite (and the law, on 7579 only), trees and the complementary projects; the subjects list no documents.
- `termo_referencia_pgt` (7644): the traffic-study term of reference and its two documents.
- `sinalizacao_projeto_geometria` (7777, 7778), `sinalizacao_guia_rebaixada` (7412), `sinalizacao_vaga_condominio`
  (7413): the signage project analysis and the documents each subject lists.
- Not ported: "Aprovação - Projeto Viário" (its Carta text and its link point at different subjects) and "Diretriz de
  Arruamento - Informações" (no PROCEC subject for it); both keep the generated guide.

## Goal

A citizen or an engineer asking about a lot's Guia Amarela alerts, a via local or arruamento project, a PGT study or a
signage project gets the documents and rules of the real PROCEC subject instead of the fixed generic steps, at no cost
in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (seven guides on the existing `procec` builder), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesTransitoProcecFile.test.ts`, citizen questions q283 to q290 and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs` or
`src/tools/guideData.ts`, `src/tools/guideTool.ts`; the link allowlist; any network call by the server; submitting anything to PROCEC;
reading `servicos.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; `test/guidesTransitoProcecFile.test.ts` serves the committed file and checks `data.service`.
