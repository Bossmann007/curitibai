# Meio Ambiente guides: trees, animals, wild animals, Adote uma Praça and PROCEC

## Changelog

`city_service_guide` gets seven hand-written guides that replace the generated guide for 12 services of the Carta
category Meio Ambiente (local copy), written from official pages read on 2026-12-10
([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). Publishes nothing.

- `arvore_rua` and `animais_156`: the Central 156 category pages "Árvore" and "Animais"; step 1 gives the report
  channel the page gives (Central 156, site or phone 156) and says not to ask for personal data or the account of what
  happened. `animais_156` takes only the bare title "Proteção Animal" (`needs`), so the Rede de Proteção Animal services
  keep the generated guide.
- `fauna_silvestre`: the Portal Fauna Silvestre pages (register, orientation, CAFS address and hours).
- `adote_praca`: the Adote uma Praça site (modalities, documents, map, Serviços Digitais protocol).
- `ressarcimento_arvore`, `notificacao_ambiental`, `infracao_animais`: PROCEC subjects 7679, 7089 and 7502, 7470 to
  7472, through `procecGuide`, which takes an optional `checkedAt` (2026-12-10 for these).
- `scripts/coverage-report.mjs` gets the same Carta words and `needs`; `test/fixtures/tool-contracts.json` regenerated;
  `docs/tools.md` and `docs/sources.md` updated.

## Goal

A citizen asking about a street tree, animal abuse, a wild animal, adopting a square, tree damage or an environmental
notice gets steps backed by official pages instead of the fixed generic steps.

## Changes

Seven guides in `src/tools/cityServiceGuide.ts`; Carta words in `scripts/coverage-report.mjs`; tests in
`test/cityServiceGuide.test.ts` and `test/coverageReport.test.ts`; docs.

## Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br`, `sima` or
`protecaoanimal`; skipped services are listed in the pull request.

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Meio Ambiente generated 116 → 104.
