# Two more Meio Ambiente guides, file-only: PRA recovery plan and RAP environmental report

## Changelog

`city_service_guide` gets two hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for two Carta services of Meio Ambiente (checked against a local Carta copy of 2026-12-09): they
replace the generated guide there while the pinned file is readable. Written from the Secretaria Municipal do Meio Ambiente
page "Protocolo de Licenciamento Ambiental" and three documents it lists, read on 2026-12-11. Publishes nothing.

- `pra_plano_recuperacao` ("Autorização Ambiental para Execução de Plano de Recuperação Ambiental – PRA / Áreas Degradadas e
  Enriquecimento Florestal"): the Secretaria's orientations for the plano de recuperação ambiental (area, damage, repair actions,
  schedule) and for the plano de enriquecimento florestal (species, seedlings, documents).
- `rap_relatorio_ambiental_previo` ("Relatório Ambiental Prévio - RAP / Portal SIMA Online / ..."): the term of reference
  (minimum content, mandatory documents, traffic study, compensation, delivery). The term says delivery is on paper at the
  Secretaria while the Carta title says SIMA Online; the guide reports both and says they were not reconciled.

## Goal

A developer or owner asking about these services gets what the Secretaria's documents require instead of generic steps, at no
cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (two guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteSixthFile.test.ts`, six
citizen questions (q343 to q348; q345 and q348 pin `data.service` to `carta` on purpose), synthetic Carta titles in
`test/eval/world.ts` (9150 to 9153) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`;
the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteSixthFile.test.ts` serves the committed file and checks `data.service`.
