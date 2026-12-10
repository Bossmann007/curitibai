# Three Saúde guides, file-only: specialist visits and exams, dengue notices, SUS medicines

## Changelog

`city_service_guide` gets three hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for six Saúde services of the Carta that had only the generated guide, ported from the
closed pull request 178 and written again from official pages read on 2026-12-10. Public service navigation, never
medical advice; nothing is sent to the Prefeitura.

- `especialidades`: the Saúde Já FAQ (the unit refers; confirm or cancel in the app; no date promised).
- `dengue`: the SMS Dengue page and the Central 156 flow, where the citizen writes the request and the assistant never
  sees the text.
- `medicamentos` (not for "controlados"): the Farmácia Curitibana list and the SMS procedure for supplying medicines;
  the assistant never asks which medicine or disease.

## Goal

A citizen asking about a specialist visit or exam, a possible dengue breeding site or SUS medicines gets steps backed by
official pages instead of the fixed generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs`, `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesSaudeFile.test.ts`, citizen questions
q245 and q246 (two invented Carta services in the eval's own data) and docs.

## Out of scope

The bundled Saúde guides with an emergency first step (their own pull request), any change to the package's guides,
`service` values, contracts or `scripts/coverage-report.mjs`; the link allowlist; any network call by the server;
reading `servicos.curitiba.pr.gov.br`.

## Check

`scripts/verify` exit 0; `test/guidesSaudeFile.test.ts` serves the committed file and checks `data.service`.
