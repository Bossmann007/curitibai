# Assistência Social guides: CadÚnico, BPC and CRAS

## Changelog

`city_service_guide` gets hand-written guides `cadunico`, `bpc` and `cras`, which replace the generated guide for 8
services of the Carta category Assistência Social (local copy of 2026-12-09), written from official pages read on
2026-12-09 ([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). Publishes nothing.

- `cadunico`: the gov.br Cadastro Único service and app pages (in person, free, documents, two-year update; no benefit
  promised). `bpc`: the two gov.br BPC service pages; Meu INSS is named as text (not on the link allowlist); login,
  choice, data and sending are separate consent steps. `cras`: the FAS Proteção Social Básica and FAS para Elas pages;
  keeps the matched service's Carta online link. Each has `checked_at` 2026-12-09 and a licence note naming its pages
  and saying the Carta page was not read.
- `scripts/coverage-report.mjs` `GUIDE_TERMS` gets the same Carta words; `test/fixtures/tool-contracts.json`
  regenerated (the `service` enum); `docs/tools.md` and `docs/sources.md` list the guides and pages.

## Goal

A citizen asking about CadÚnico, the BPC or a CRAS gets steps backed by official pages instead of the fixed generic
steps.

## Changes

Guides `cadunico`, `bpc` and `cras` in `src/tools/cityServiceGuide.ts`; Carta words for them in
`scripts/coverage-report.mjs`; tests in `test/cityServiceGuide.test.ts`; docs.

## Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br`; the services this
change skips are listed in its pull request.

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 78 → 70.
