# Two more Meio Ambiente guides, file-only: public works licensing and native forest suppression

## Changelog

`city_service_guide` gets two hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for two Carta services of Meio Ambiente (checked against a local Carta copy of 2026-12-09): each
replaces the generated guide there while the pinned file is readable. Written from the Secretaria Municipal do Meio Ambiente
page "Protocolo de Licenciamento Ambiental" and three documents it lists, read on 2026-12-11. Publishes nothing.

- `lic_obras_servicos_publicos` ("Licenciamento Ambiental de Obras ou Serviços Públicos (LP,LI,LO,RLO)/Portal SIMA Online"): what
  the Secretaria's complementary document asks to attach to the Licença Prévia, de Instalação, de Operação and its renewal, and its
  criteria for plants, projects and surveys.
- `lic_empreendimento_bosque` ("Licenciamento Ambiental de Empreendimentos Imobiliários com previsão de supressão de vegetação nativa
  ... Bosque Nativo Relevante"): the Secretaria's additional documents for projects that cut native forest, the same plant criteria
  and the page's model declaration of no wetland.

## Goal

An owner or developer asking about these services gets what the Secretaria's documents require on top of the SIMA request instead
of generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (two guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteSeventhFile.test.ts`, six
citizen questions (q373 to q378; q375 and q378 pin `data.service` to `carta` on purpose), synthetic Carta titles in
`test/eval/world.ts` (9180 to 9183) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`
or SIMA; the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteSeventhFile.test.ts` serves the committed file and checks `data.service`.
