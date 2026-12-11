# One more Meio Ambiente guide, file-only: appeals of the Fiscalização Ambiental

## Changelog

`city_service_guide` gets one hand-written guide in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for one Carta service of Meio Ambiente (checked against a local Carta copy of 2026-12-09): it replaces the
generated guide there while the pinned file is readable. Written from the Secretaria Municipal do Meio Ambiente page "Protocolo de
Fiscalização Ambiental" and the public detail of PROCEC subjects 7086 and 7087, read on 2026-12-11. Publishes nothing.

- `recurso_fiscalizacao_ambiental` ("Fiscalização Ambiental - Recursos Administrativos"): the defesa prévia (recurso em 1ª instância)
  and the recurso em 2ª instância of an Auto de Infração Ambiental of the Fiscalização, as the two PROCEC subjects describe them:
  the deadline is the one in the auto and in Lei Municipal 15.852/2021, and the document items are listed in full.

## Goal

A citizen who got an auto de infração from the Fiscalização Ambiental and asks about the appeals gets what the PROCEC subjects say
instead of generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (one guide; the `procec` helper takes an optional `noteExtra`), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesMeioAmbienteEighthFile.test.ts`, one edit to `test/guidesMeioAmbienteThirdFile.test.ts` (it pinned the title of this guide as
generated; it now expects the new guide, and its check that a title has no package guide now covers it), four citizen questions (q393 to q396; q395 pins `data.service` to `carta` and q396 to
`recurso_hidrossanitario` on purpose), synthetic Carta titles in `test/eval/world.ts` (9200 to 9202) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`
or SIMA; the generic 2ª instância title (1336), which keeps the generated guide; the other Meio Ambiente entries (reasons in the
pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteEighthFile.test.ts` serves the committed file and checks `data.service`.
