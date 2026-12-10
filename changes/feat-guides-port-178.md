# Seven Saúde guides: four bundled with an emergency first step (urgência, saúde mental, dentista, zoonoses), three file-only

## Changelog

`city_service_guide` gets hand-written guides for 14 Saúde services of the Carta that had only the generated guide,
ported from the closed pull request 178 and written again from official pages read on 2026-12-10. Public service
navigation, never medical advice; nothing is sent to the Prefeitura.

- New `service` values `urgencia`, `saude_mental`, `dentista` and `zoonoses` (bundled, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)):
  step 1 gives the emergency channel first (SAMU 192, a UPA 24 horas; SIATE 193 in `urgencia`) and the CVV 188 (free,
  24 hours, per the Ministério da Saúde) in `urgencia` and `saude_mental`, and asks no symptom, diagnosis, medicine or
  Cartão SUS number.
- `especialidades`, `dengue` and `medicamentos`: file-only guides in `guides/guides.json`, reached through `carta_id`.
- The 156 "the citizen writes, the assistant never sees the text" step is one shared step (`WRITE_156_OWN`), also used
  by the 156 category guides; their output is unchanged.

## Goal

A citizen asking about urgency, mental health, a dentist, zoonoses, specialist visits, dengue or SUS medicines gets the
emergency channel first where risk can come up, then steps backed by official pages instead of the fixed generic ones.

## Changes

`src/tools/cityServiceGuide.ts` (four guides, shared step), `guides/source.mjs` and `guides/guides.json` with the
`GUIDES_SHA256` pin, the tool contract snapshot (four `service` values), `scripts/coverage-report.mjs` (Carta words),
tests (`test/cityServiceGuide.test.ts`, `test/guidesSaudeFile.test.ts`), citizen questions q243 to q246 and docs.

## Out of scope

`MAX_PACKED_BYTES`, the link allowlist (the CVV site is named, not linked), any network call by the server, reading
`servicos.curitiba.pr.gov.br`, and the Saúde services pull request 178 left for later (vaccination and Unidade de
Saúde titles stay with their data tools).

## Check

`scripts/verify` exit 0; the four bundled guides start with their emergency numbers (summary and step 1); the file-only
guides pass the loader checks and the emergency-channel test, and are served by `carta_id`.
