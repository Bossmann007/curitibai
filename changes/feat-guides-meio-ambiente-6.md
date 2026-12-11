# One more Meio Ambiente guide, file-only: PRA recovery plan

## Changelog

`city_service_guide` gets one hand-written guide in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for one Carta service of Meio Ambiente (checked against a local Carta copy of 2026-12-09): it
replaces the generated guide there while the pinned file is readable. Written from the Secretaria Municipal do Meio Ambiente
page "Protocolo de Licenciamento Ambiental" and two documents it lists, read on 2026-12-11. Publishes nothing.

- `pra_plano_recuperacao` ("Autorização Ambiental para Execução de Plano de Recuperação Ambiental – PRA / Áreas Degradadas e
  Enriquecimento Florestal"): the Secretaria's orientations for the plano de recuperação ambiental (area, damage, repair actions,
  schedule) and for the plano de enriquecimento florestal (species, seedlings, documents).

## Goal

An owner or developer asking about this service gets what the Secretaria's documents require instead of generic steps, at no
cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (one guide), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteSixthFile.test.ts`, three
citizen questions (q343 to q345; q345 pins `data.service` to `carta` on purpose), synthetic Carta titles in `test/eval/world.ts`
(9150 and 9151) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`;
the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteSixthFile.test.ts` serves the committed file and checks `data.service`.
