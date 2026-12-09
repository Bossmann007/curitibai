# Assistência Social guides: people living on the street and children's rights

## Changelog

`city_service_guide` gets hand-written guides `pop_rua` and `crianca_direitos`, which replace the generated guide for 6
services of the Carta category Assistência Social (local copy of 2026-12-09), written from official pages read on
2026-12-09. Both start with the emergency numbers their sources give, in `what` and in step 1, and step 1 says not to
ask for personal data or the account of what happened. Publishes nothing.

- `pop_rua`: the FAS Média and Alta Complexidade, contacts and questions pages and the Central 156 category "Abordagem
  Social - Situação de Rua"; SAMU 192 and 190 first; says the FAS pages give no way to ask for a shelter place directly.
  Keeps the matched service's Carta online link.
- `crianca_direitos`: the gov.br Disque 100 page and the FAS Alta Complexidade page; 190 and Disque 100 first; the
  children's shelter is asked only by the Judiciário, the Ministério Público or the Conselho Tutelar; no Conselho
  Tutelar contact (none read).
- `scripts/coverage-report.mjs` gets the same Carta words; `test/fixtures/tool-contracts.json` regenerated;
  `docs/tools.md` and `docs/sources.md` updated.

## Goal

A citizen asking about someone living on the street or a child whose rights are violated gets the emergency numbers
first and steps backed by official pages, instead of the fixed generic steps.

## Changes

Guides `pop_rua` and `crianca_direitos` in `src/tools/cityServiceGuide.ts`; Carta words in
`scripts/coverage-report.mjs`; tests in `test/cityServiceGuide.test.ts`; docs.

## Out of scope

Shelter vacancies and addresses, a Conselho Tutelar contact, any network call by the server, reading
`servicos.curitiba.pr.gov.br`; skipped services are listed in the pull request.

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 61 → 55.
