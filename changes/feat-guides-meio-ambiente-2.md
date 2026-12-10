# Meio Ambiente guides, second batch: waste, street sweeping, seedlings and PROCEC (sewage notices, appeals)

## Changelog

`city_service_guide` gets seven hand-written guides that replace the generated guide for 14 services of the Carta
category Meio Ambiente (local copy), written from official pages read on 2026-12-10
([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). Publishes nothing.

- `descarte_lixo` (bare title "Limpeza Pública"): toxic and electronic waste, Câmbio Verde, Ecopontos, from the
  Secretaria Municipal do Meio Ambiente and Coleta de Lixo pages; no date or place that was not read.
- `varricao_rocada`: what the Plano de Varrição covers and the owner's duty (art. 90, Lei 11.095/2004).
- `hortos_mudas`: seedlings, community planting (Meio Milhão de Árvores) and visits to the Hortos Municipais.
- `bloqueio_hidrossanitario`, `notificacao_hidrossanitaria`, `recurso_hidrossanitario`, `recurso_malp`: PROCEC
  subjects 6998, 7027, 6999, 7530, 7078, 7080, 7546, 7209 and 7210.
- `scripts/coverage-report.mjs` gets the same Carta words; contracts regenerated; docs updated.

## Goal

A citizen asking where to take toxic or electronic waste, about street sweeping, tree seedlings, a sewage block, a
sewage notice or an environmental fine gets steps backed by official pages instead of the fixed generic steps.

## Changes

Seven guides in `src/tools/cityServiceGuide.ts`, Carta words, tests, eval questions q253 to q259 and docs.

## Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br`,
`www.curitiba.pr.gov.br`, `sima` or `protecaoanimal`; skipped services are listed in the pull request.

## Check

`scripts/verify`; `node scripts/coverage-report.mjs --carta <local copy>`: Meio Ambiente generated 104 → 90.
