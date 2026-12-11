# Three more Meio Ambiente guides, file-only: ARA studies, AAT earthworks, CVC environmental certificate

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for five Carta services of Meio Ambiente (checked against a local Carta copy of 2026-12-09):
they replace the generated guide there while the pinned file is readable. Written from the Secretaria Municipal do Meio
Ambiente page "Protocolo de Licenciamento Ambiental" and five documents it lists, read on 2026-12-11. Publishes nothing.

- `ara_estudos_ambientais` (ARA "Investigação e Diagnóstico ambiental de área contaminada", "Investigação Detalhada de Passivo
  Ambiental" and "Estudo Hidrogeológico-Laudo Geológico"): the Secretaria's term of reference for fuel contamination, the minimum
  guidelines of the geological/hydrogeological report and the technical responsibility declaration. The term's step-by-step stops
  at the confirmatory stage; for the investigação detalhada it points to Annex VII of Resolução SEDEST 003/2020 (not read).
- `aat_movimentacao_solo` ("Autorização Ambiental para movimentação de solo - aterro, escavação, terraplenagem (AAT)"): the
  responsibility term for cut, fill and earth movement.
- `cvc_restricoes_ambientais` ("Certificado de Conclusão de Obra – CVC integrado com a emissão do CVC do Urbanismo"): the
  responsibility term for the environmental conditions of the CVC.

## Goal

A citizen asking about these services gets the right documents, conditions and the limits of what was read instead of
generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (three guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteFifthFile.test.ts`,
eight citizen questions (q313 to q320; q316 and q320 pin `data.service` to `carta` on purpose), synthetic Carta titles in
`test/eval/world.ts` (9120 to 9127; 9122 and 9123 are the real titles plus "de Curitiba", which the bare-title match ignores) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteFifthFile.test.ts` serves the committed file and checks `data.service`.
