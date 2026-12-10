# Three Meio Ambiente guides, file-only: waste, street sweeping and seedlings

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for six Carta services of Meio Ambiente listed by the closed pull request 180 (checked
against a local Carta copy of 2026-12-09): they replace the generated guide there while the pinned file is readable.
Written from official pages read again on 2026-12-10. Publishes nothing. The four PROCEC guides of that pull request
come in a separate pull request, which also keeps the citizen question ids q257 to q260.

- `descarte_lixo` (bare title "Limpeza Pública"): toxic and electronic waste, Câmbio Verde, Ecopontos; no date or place
  that was not read.
- `varricao_rocada`: what the Plano de Varrição covers and the owner's duty (art. 90, Lei 11.095/2004).
- `hortos_mudas`: seedlings, community planting (Meio Milhão de Árvores) and visits to the Hortos Municipais.

## Goal

A citizen asking where to take toxic or electronic waste, who sweeps and mows a street or how to get tree seedlings gets
steps backed by official pages instead of the fixed generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (three guides and a license-note helper), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesMeioAmbienteFile.test.ts`, citizen questions q253 to q256, q261 and q262, and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; the link allowlist;
any network call by the server; reading `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br` or `sima`.

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteFile.test.ts` serves the committed file and checks `data.service`.
