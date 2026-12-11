# Four Meio Ambiente guides, file-only: tree cuts consultation, licensing paperwork, 2nd-instance appeal, MHNCI collections

## Changelog

`city_service_guide` gets four hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for eight Carta services of Meio Ambiente (checked against a local Carta copy of 2026-12-09):
they replace the generated guide there while the pinned file is readable. Written from two Secretaria Municipal do Meio
Ambiente pages and the public detail of seven PROCEC subjects, read on 2026-12-10. Publishes nothing.

- `consulta_corte_arvore` ("Árvore - Consulta a Poda e Corte Autorizados"): how to check, by year and month, whether a
  cut or pruning was authorized, and how to verify a document.
- `licenciamento_administrativo` (2ª via de parecer ou licença, declaração de nada consta, ressarcimento de taxa ambiental):
  the PROCEC subjects and the documents each lists.
- `recurso_infracao_ambiental` (recurso em 2ª instância de auto de infração ambiental): the PROCEC subject and its documents.
- `mhnci_colecoes` (consulta ao material zoológico, carta de aceite, depósito de material científico): the three PROCEC
  subjects of the Museu de História Natural do Capão da Imbuia and their conditions.

## Goal

A citizen asking about these services gets the right page, login and documents instead of generic steps, at no cost in
packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (four guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteSimaFile.test.ts`,
seven citizen questions (q293 to q299), synthetic Carta titles in `test/eval/world.ts` and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Meio Ambiente entries (reasons in the pull request).

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteSimaFile.test.ts` serves the committed file and checks `data.service`.
