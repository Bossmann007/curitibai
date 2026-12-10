# Assistência Social guides, second batch: Libras, CRAM CIC, Bolsa Família, disability, migrants, older people, CREAFRO

## Changelog

`city_service_guide` gets eight hand-written guides that replace the generated guide for 10 services of the Carta
category Assistência Social (local copy), written from official pages read on 2026-12-10
([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). Publishes nothing.

- `libras`, `pcd_direitos`, `pcd_emprego`: the Departamento dos Direitos da Pessoa com Deficiência pages (Central de
  Libras, Atendimento Psicossocial, Apoio à Empregabilidade).
- `cram_cic`: the CRAM folder (June 2026) and the Prefeitura's folder for women; step 1 gives 190, 153 and 180.
- `bolsa_familia`: the gov.br service page; never promises the benefit, sends to the `cadunico` guide first.
- `migrante` and `pessoa_idosa`: the Secretaria Municipal do Desenvolvimento Humano pages.
- `creafro`: the Locais page and Disque 100; step 1 gives 190 and Disque 100, as in `pcd_direitos`. No guide asks
  for personal data or the account of what happened.
- `scripts/coverage-report.mjs` gets the same Carta words; `test/fixtures/tool-contracts.json` regenerated;
  `docs/tools.md` and `docs/sources.md` updated.

## Goal

A citizen asking about the Central de Libras, the CRAM CIC, Bolsa Família, a person with disability whose rights were
violated, jobs for people with disability, migrants, older people's ConViver spaces or the CREAFRO gets steps backed
by official pages instead of the fixed generic steps.

## Changes

Eight guides in `src/tools/cityServiceGuide.ts`; Carta words in `scripts/coverage-report.mjs`; tests in
`test/cityServiceGuide.test.ts`; docs.

## Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br` or
`www.curitiba.pr.gov.br`; skipped services are listed in the pull request.

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 55 → 45.
