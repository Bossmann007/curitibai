# Four Saúde guides, file-only: licença sanitária, taxa de Vigilância Sanitária, RT de farmácia, receituários

## Changelog

`city_service_guide` gets four hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for 17 Carta services of Saúde (checked against a local Carta copy of 2026-12-09): they
replace the generated guide there while the pinned file is readable. Written from three Secretaria Municipal da Saúde
pages, three of its PDFs and the public detail of 15 PROCEC subjects, read on 2026-12-11. Publishes nothing; no guide
names an emergency channel or gives clinical advice.

- `licenca_sanitaria` ("Licenciamento Sanitário", "Dispensa de Licenciamento Sanitário - Isentos"): digital filing and
  renewal, the optional dispensation, the MEI rule; `notFor: ["equipamento"]` keeps the public-body title generated.
- `taxas_visa` (isenção for SUS providers, restituição): PROCEC 7664 and 7088.
- `rt_farmacia` (ingresso and baixa of the pharmacist in charge, pharmacy and hospital pharmacy): PROCEC 7617, 7618, 7629, 7630.
- `receituarios` (the nine "Notificação de Receita" titles and "Receituários Controlados"): one protocol per type, the
  60-day numbering authorization, the documents by who holds the alvará.

## Goal

A pharmacy, clinic or prescriber asking about these Vigilância Sanitária services gets the right PROCEC subject, documents
and rules instead of generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (four guides; `procec()` and `saude()` take the reading date), `guides/guides.json`, the
`GUIDES_SHA256` pin, `test/guidesSaudeThirdFile.test.ts`, ten citizen questions (q333 to q342), synthetic Carta titles in
`test/eval/world.ts` (9140 to 9149) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Saúde entries (reasons in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesSaudeThirdFile.test.ts` serves the committed file and checks `data.service`.
