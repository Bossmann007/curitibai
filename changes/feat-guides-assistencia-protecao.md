# Assistência Social guides: CREAS and women in violence

## Changelog

`city_service_guide` gets hand-written guides `creas` and `mulher_violencia`, which replace the generated guide for 9
services of the Carta category Assistência Social (local copy of 2026-12-09), written from official pages read on
2026-12-09. Both start with the emergency numbers their sources give, in `what` and in step 1, and step 1 says not to
ask for personal data or the account of what happened. Publishes nothing.

- `creas`: the FAS Média and Alta Complexidade pages and the gov.br Disque 100 page; 190 and Disque 100 first.
- `mulher_violencia`: the Prefeitura's 2026 folder for women, the Casa da Mulher Brasileira Locais page, the FAS Alta
  Complexidade page and the Ligue 180 page; 190, 153 (Guarda Municipal / Patrulha Maria da Penha) and 180 first; no
  shelter address; the Delegacia Eletrônica named as text with the folder's caveat. CRAM CIC keeps the generated guide
  (`notFor` "cic"): no page of that unit was read.
- Both keep the matched service's Carta online link. `scripts/coverage-report.mjs` gets the same Carta words and
  `notFor`; `test/fixtures/tool-contracts.json` regenerated; `docs/tools.md` and `docs/sources.md` updated.

## Goal

A citizen asking about a CREAS, rights violations or a woman in violence gets the emergency numbers first and steps
backed by official pages, instead of the fixed generic steps.

## Changes

Guides `creas` and `mulher_violencia` in `src/tools/cityServiceGuide.ts`; Carta words in `scripts/coverage-report.mjs`;
tests in `test/cityServiceGuide.test.ts`; docs.

## Out of scope

Shelter addresses, any network call by the server, reading `servicos.curitiba.pr.gov.br`; skipped services are listed
in the pull request.

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 70 → 61.
