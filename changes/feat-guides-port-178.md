# Four Saúde guides with an emergency first step: urgência, saúde mental, dentista, zoonoses

## Changelog

`city_service_guide` gets four hand-written guides, new `service` values `urgencia`, `saude_mental`, `dentista` and
`zoonoses`, for eight Saúde services of the Carta that had only the generated guide. Ported from the closed pull
request 178 and written again from official pages read on 2026-12-10; bundled in the package, since each starts with an
emergency step ([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)). Public service navigation, never
medical advice; nothing is sent to the Prefeitura.

- Step 1 gives the emergency channel first: SAMU 192 and a UPA 24 horas, SIATE 193 in `urgencia`, and the CVV 188
  (free call, 24 hours, per the Ministério da Saúde) in `urgencia` and `saude_mental`. It asks no symptom, diagnosis,
  medicine name or Cartão SUS number.
- The 156 step where the citizen writes the request and the assistant never sees the text is one shared step
  (`WRITE_156_OWN`), used by `zoonoses` and the 156 category guides, whose output is unchanged.

## Goal

A citizen asking about urgency, mental health, a dentist or zoonoses gets the emergency channel first, then steps backed
by official pages instead of the fixed generic steps.

## Changes

`src/tools/cityServiceGuide.ts`, the tool contract snapshot (four `service` values), `scripts/coverage-report.mjs`
(Carta words), `test/cityServiceGuide.test.ts`, citizen questions q243 and q244, and docs. Packed size 247,999 bytes
(4,001 spare).

## Out of scope

The three non-risk Saúde guides of pull request 178 (`especialidades`, `dengue`, `medicamentos`: file-only, their own
pull request); `MAX_PACKED_BYTES`; the link allowlist (the CVV site is named, not linked); any network call by the
server; reading `servicos.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; the four guides start with their emergency numbers (summary and step 1).
