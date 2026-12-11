# Two more Meio Ambiente guides, file-only: 2ª instância appeals by kind of auto and municipal environmental law, and ten skip reasons

## Changelog

`city_service_guide` gets two hand-written guides in `guides/guides.json` (file-only, [ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)),
reached through `carta_id` for two Carta services of Meio Ambiente (checked against a local Carta copy of 2026-12-09): each replaces the
generated guide there while the pinned file is readable. Written from the public detail of PROCEC subjects 7087, 7210, 7471 and 7546 and
from the Secretaria Municipal do Meio Ambiente page "Legislação Municipal sobre Meio Ambiente" with its four lists, read on 2026-12-11.
Ten more services get a written skip reason. Publishes nothing.

- `recurso_2a_instancia_ambiental` ("Solicitação de Recurso Administrativo em 2ª Instancia de Auto de Infração Ambiental"): the four PROCEC
  subjects for a 2ª instância appeal (Fiscalização Ambiental, limpeza pública, fauna, hidrossanitário), each with its own deadline and
  document list. It reverses the earlier decision to leave this title generated, because the guide lists every kind instead of picking one.
- `legislacao_ambiental_municipal` ("Legislação Ambiental Municipal"): opens the Secretaria's page and its lists of leis, decretos,
  portarias and resoluções; it gives the content of no act.

## Goal

A citizen who asks about a 2ª instância appeal of an environmental fine, or about the municipal environmental law, gets what the PROCEC
subjects and the Secretaria's page say instead of generic steps, at no cost in packed bytes or `tools/list` size.

## Changes

`guides/source.mjs` (two guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `guides/skip-reasons.json` (358, 674, 1086, 1269, 1270,
1276, 1277, 1329, 2001, 2109), `test/guidesMeioAmbienteNinthFile.test.ts`, eight citizen questions (q423 to q430; q395 now expects the new
guide), the pins of the 2ª instância title in `test/guidesMeioAmbienteThirdFile.test.ts`, `test/guidesMeioAmbienteProcecFile.test.ts` and
`test/guidesMeioAmbienteEighthFile.test.ts`, synthetic Carta titles in `test/eval/world.ts` (9230 to 9234) and docs.

## Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`, SIMA or
`legisladocexterno`; the MASE appeal titles (1335, 1717); health, sanitary and emergency services (963, 885 and the animal-health titles),
left for a separate batch; the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

## Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteNinthFile.test.ts` serves the committed file and checks `data.service`, links and the
deadlines and document lists of each subject.
