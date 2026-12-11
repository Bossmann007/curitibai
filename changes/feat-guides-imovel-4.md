# Four more Imóvel e Construção guides, file-only: parcelamento do solo, Subvenção Econômica do Centro, Domingo no Centro

## Changelog

`city_service_guide` gets four hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for five Carta services of Imóvel e Construção (checked against a local Carta copy of 2026-12-09):
they replace the generated guide there while the pinned file is readable. Written from the public detail of five PROCEC
subjects, read on 2026-12-11, in this project's own words. Publishes nothing.

- `recolhimento_10_area_liquida` ("Recolhimento de valores - 10% área líquida"): the CMU decision it needs and what the
  protocol produces (only the guia de recolhimento), PROCEC 7640.
- `termo_execucao_obra_viaria` ("Compromisso de execução de arruamento"): the Termo de Compromisso de Execução de Obra
  Viária and its garantia, PROCEC 7779, matched by name because the Carta entry has no link.
- `subvencao_economica_centro` ("Subvenção Econômica - Comércios Ativos" and "- Intervenções Globais"): reimbursement
  limits and the document list, PROCEC 7776 and 7775 (identical texts); it does not say whether registrations are open.
- `domingo_centro_patrocinio` ("Solicitar análise de Domingo no Centro - Edital de Chamamento Público"): sponsor
  conditions and documents, PROCEC 7677; it gives no emergency contact.
- `notFor` keeps cancelamento, retificação, prorrogação, prestação de contas and recurso titles on the generated guide.

## Goal

A citizen or a company asking about these services gets what the PROCEC subject says (who, which documents, what the
protocol produces) instead of generic steps, at no cost in `tools/list` size.

## Changes

`guides/source.mjs` (four guides through `procec()`), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesImovelFourthFile.test.ts`, ten citizen questions (q353 to q362) and eight synthetic Carta titles in
`test/eval/world.ts` (9160 to 9167), and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist,
`src/tools/guideData.ts`, `src/tools/guideTool.ts` or `MAX_PACKED_BYTES`; any network call by the server; submitting
anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br` or the Serviço Digital portal (robots.txt `Disallow: /`);
the other Imóvel e Construção entries (reasons in the pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesImovelFourthFile.test.ts` serves the committed file and checks `data.service`.
