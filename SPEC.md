# SPEC: v0.135.0

Release of 3 changes merged since 0.134.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Three more Imóvel e Construção guides, file-only: lote cadastramento e regularização, planta aprovada do lote, Consulta Informativa de Lote

### Goal

People asking about these services get what the SMU pages and manuals say, with each source's limits stated, not generic steps.

### Changes

`guides/source.mjs` (three guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `guides/skip-reasons.json`,
`test/guidesImovelFifthFile.test.ts`, ten citizen questions (q403 to q412; q410 to q412 pin `data.service` to `carta` on purpose),
synthetic Carta titles in `test/eval/world.ts` (9210 to 9216) and docs.

### Out of scope

`src/tools/guideData.ts`, `src/tools/cityServiceGuide.ts`, `scripts/coverage-report.mjs`, the link allowlist, `MAX_PACKED_BYTES`, any network call
by the server, `servicos.curitiba.pr.gov.br`, the Serviço Digital portal, `legisladocexterno`, and the other Imóvel e Construção entries.

### Check

`scripts/verify` exit 0; `test/guidesImovelFifthFile.test.ts` serves the committed file and checks `data.service`.

## Two more Meio Ambiente guides, file-only: public works licensing and native forest suppression

### Goal

An owner or developer asking about these services gets what the Secretaria's documents require on top of the SIMA request instead
of generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (two guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteSeventhFile.test.ts`, six
citizen questions (q373 to q378; q375 and q378 pin `data.service` to `carta` on purpose), synthetic Carta titles in
`test/eval/world.ts` (9180 to 9183) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`
or SIMA; the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteSeventhFile.test.ts` serves the committed file and checks `data.service`.

## One more Meio Ambiente guide, file-only: appeals of the Fiscalização Ambiental

### Goal

A citizen who got an auto de infração from the Fiscalização Ambiental and asks about the appeals gets what the PROCEC subjects say
instead of generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (one guide; the `procec` helper takes an optional `noteExtra`), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesMeioAmbienteEighthFile.test.ts`, one edit to `test/guidesMeioAmbienteThirdFile.test.ts` (it pinned the title of this guide as
generated; it now expects the new guide, and its check that a title has no package guide now covers it), four citizen questions (q393 to q396; q395 pins `data.service` to `carta` and q396 to
`recurso_hidrossanitario` on purpose), synthetic Carta titles in `test/eval/world.ts` (9200 to 9202) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`
or SIMA; the generic 2ª instância title (1336), which keeps the generated guide; the other Meio Ambiente entries (reasons in the
pull request and in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteEighthFile.test.ts` serves the committed file and checks `data.service`.
