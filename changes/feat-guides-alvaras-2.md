# Alvarás e Licenças guides, second batch: Distrito de Mídia, publicity, laudos, partners, events, setback, sidewalk

## Changelog

`city_service_guide` gets seven hand-written guides that replace the generated guide for 9 services of the Carta
category Alvarás e Licenças (local copy), written from official pages read on 2026-12-10
([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). Publishes nothing.

- `distrito_midia`, `laudos_alvara`, `quadro_socios`, `eventos`, `recuo_frontal`, `protetor_passeio`: the public
  detail of their PROCEC subjects, through the same builder as the first batch; `eventos`, `recuo_frontal` and
  `protetor_passeio` are matched by name and say so.
- `alvara_publicidade`: the home page of the SMU's Portal do Requerente, with the letreiro exemption it states
  (Portaria 01/2026) and its exceptions.
- `scripts/coverage-report.mjs` gets the same Carta words; contracts regenerated; docs updated.

## Goal

A citizen or small business asking about a sign in the Distrito de Mídia, the publicity alvará, the laudos a CPV asked
for, a change of partners, a small event, a cover over the front setback or a sidewalk protector gets steps backed
by official pages instead of the fixed generic steps.

## Changes

Seven guides in `src/tools/cityServiceGuide.ts`, Carta words, tests, eval questions and docs.

## Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br` or
`www.curitiba.pr.gov.br`; skipped services are listed in the pull request.

## Check

`scripts/verify` (check-pack over the ceiling, a decision pending with the owner); `node scripts/coverage-report.mjs
--carta <local copy>`: Alvarás e Licenças generated 53 → 44.
