# Three more Imóvel e Construção guides, file-only: lote cadastramento e regularização, planta aprovada do lote, Consulta Informativa de Lote

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for four Carta services of Imóvel e Construção (checked against a local Carta copy of 2026-12-09):
they replace the generated guide there while the pinned file is readable. Written from pages and two manuals of the
Departamento de Cadastro Técnico of the Secretaria Municipal do Urbanismo, read on 2026-12-11, in this project's own words.
Publishes nothing. Four generated-only services get a skip entry.

- `lote_cadastramento_regularizacao` ("Lote - Cadastramento", "Lote - Regularização"): cadastramento, regularização and retificação
  told apart, the prova de domínio cases, the form of the 2025 manual and what follows. The requester is the responsável técnico and
  the documents of each case vary.
- `prancha_autenticada_lote` ("Prancha Autenticada - Loteamento/projeto/croqui"): the Mapa Cadastral search and where plantas and
  projetos are; the manual does not confirm the download is the authenticated copy, and the guide says so.
- `consulta_informativa_lote` ("Consulta Informativa de Lote - CIL"): what to compare the CIL with and its alvará situations; the Carta
  link (`guiaamarela`, robots 403) was not read and the guide says so.
- `notFor` keeps cancelamento and retificação titles of the lote guide and the alertas titles of the CIL on the generated guide.
- Skip entries: 285, 689, 918 (`source_conflict`: the PROCEC subject the link opens is not what the Carta text describes) and 2350
  (`no_primary_source`: PROCEC subject 7478 answers with an empty body).

## Goal

Someone asking about these services gets what the SMU pages and manuals say, with each source's limits stated, instead of generic steps,
at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (three guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `guides/skip-reasons.json`,
`test/guidesImovelFifthFile.test.ts`, ten citizen questions (q403 to q412; q410 to q412 pin `data.service` to `carta` on purpose),
synthetic Carta titles in `test/eval/world.ts` (9210 to 9216) and docs.

## Out of scope

`src/tools/guideData.ts`, `src/tools/guideTool.ts`, `scripts/coverage-report.mjs`, the link allowlist, `MAX_PACKED_BYTES`, any network
call by the server, submitting anything to the Prefeitura, reading `servicos.curitiba.pr.gov.br`, the Serviço Digital portal or
`legisladocexterno`, and the other Imóvel e Construção entries (reasons in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesImovelFifthFile.test.ts` serves the committed file and checks `data.service`.
