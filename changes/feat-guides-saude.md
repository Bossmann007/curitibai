# Saúde guides: urgência, saúde mental, dentista, especialidades, dengue, zoonoses, medicamentos

## Changelog

`city_service_guide` gets seven hand-written guides that replace the generated guide for 14 services of the Carta
category Saúde (local copy), written from official pages read on 2026-12-10
([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). Public service navigation, never
medical advice. Publishes nothing.

- `urgencia`, `saude_mental`, `dentista`, `zoonoses`: step 1 gives SAMU 192 (and SIATE 193 in `urgencia`) and the
  UPA, as the Saúde Já urgency page does, and asks for no symptoms, diagnosis, medicine name or Cartão SUS number.
- `especialidades`: the Saúde Já FAQ (the app books only the first visit; confirm or cancel what the unit booked).
- `dengue` and `zoonoses`: the Secretaria Municipal da Saúde pages and the Central 156.
- `medicamentos`: the Farmácia Curitibana page and the SMS procedure for handing out medicines.
- The Central 156 write step without review is now a shared constant; `scripts/coverage-report.mjs` gets the same
  Carta words; contracts regenerated; docs updated.

## Goal

A citizen asking about an emergency, mental health or CAPS, the dentist, specialist visits and exams, dengue, zoonoses
or SUS medicines gets steps backed by official pages instead of the fixed generic steps.

## Changes

Seven guides in `src/tools/cityServiceGuide.ts`, Carta words, tests, four eval questions (q243 to q246) and docs.

## Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br` or
`www.curitiba.pr.gov.br`, the vaccination and health unit titles (already answered by their tools); skipped services
are listed in the pull request.

## Check

`scripts/verify`; `node scripts/coverage-report.mjs --carta <local copy>`: Saúde generated 69 → 55.
