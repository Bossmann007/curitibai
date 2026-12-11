# Three more Meio Ambiente guides, file-only: AES for events, PGRCC and RGRCC, research in conservation units

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for five Carta services of Meio Ambiente (checked against a local Carta copy of 2026-12-09):
they replace the generated guide there while the pinned file is readable. Written from two Secretaria Municipal do Meio
Ambiente pages and five official forms, read on 2026-12-11. Publishes nothing.

- `aes_evento_sonoro` ("Licenciamento Ambiental – Evento com uso de Equipamento Sonoro - AES"): what the AES instructions
  and memorial descritivo ask of an event with sound equipment.
- `pgrcc_rgrcc` (PGRCC with the Alvará de Construção, PGRCC for demolition, RGRCC for demolition): the forms and the
  responsibility terms of the Secretaria.
- `pesquisa_unidade_conservacao` ("Solicitar Autorização para Pesquisa em Unidade de Conservação"): the requerimento the
  Carta links, which says the filing is in person.
- `licenciamento_administrativo` (third batch) gets `notFor: ["debitos"]`, so a "Nada Consta de Débitos" title no longer routes to it.

## Goal

A citizen asking about these services gets the right forms, conditions and contacts instead of generic steps, at no cost in
packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (three guides, `notFor` on one, the `procec()` helper passes `notFor`), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesMeioAmbienteFourthFile.test.ts`, seven citizen questions (q303 to q309; q308 and q309 pin `data.service` to
`carta` on purpose, and the pinned-values check of the bank now accepts the `guide` status), synthetic Carta titles in `test/eval/world.ts` (9110 to 9116) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteFourthFile.test.ts` serves the committed file and checks `data.service`.
