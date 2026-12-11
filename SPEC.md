# SPEC: v0.133.0

Release of 4 changes merged since 0.132.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Four more Imóvel e Construção guides, file-only: CVCO and Certidão de Demolição, alvará de obra, events in public areas

### Goal

A citizen asking about these services gets the manual's conditions instead of generic steps, at no cost in packed bytes or
`tools/list` size, and a guide that says which edition of the manual it follows.

### Changes

`guides/source.mjs` (four guides, `procec()` takes the reading date), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesImovelThirdFile.test.ts`, ten citizen questions (q323 to q332) and nine synthetic Carta titles in
`test/eval/world.ts` (9130 to 9138), and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br` or the Serviço Digital portal (robots.txt `Disallow: /`); the other Imóvel e Construção
entries (reasons in the pull request and in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesImovelThirdFile.test.ts` serves the committed file and checks `data.service`.

## Three more Meio Ambiente guides, file-only: AES for events, PGRCC and RGRCC, research in conservation units

### Goal

A citizen asking about these services gets the right forms, conditions and contacts instead of generic steps, at no cost in
packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (three guides, `notFor` on one, the `procec()` helper passes `notFor`), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesMeioAmbienteFourthFile.test.ts`, seven citizen questions (q303 to q309; q308 and q309 pin `data.service` to
`carta` on purpose, and the pinned-values check of the bank now accepts the `guide` status), synthetic Carta titles in `test/eval/world.ts` (9110 to 9116) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteFourthFile.test.ts` serves the committed file and checks `data.service`.

## Three more Meio Ambiente guides, file-only: ARA studies, AAT earthworks, CVC environmental certificate

### Goal

A citizen asking about these services gets the right documents, conditions and the limits of what was read instead of
generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (three guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteFifthFile.test.ts`,
eight citizen questions (q313 to q320; q316 and q320 pin `data.service` to `carta` on purpose), synthetic Carta titles in
`test/eval/world.ts` (9120 to 9127; 9122 and 9123 are the real titles plus "de Curitiba", which the bare-title match ignores) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteFifthFile.test.ts` serves the committed file and checks `data.service`.

## The Central 156 topic guide and the generated guide move to the tool module (part 3)

### Goal

Less logic in the guide data module.

### Changes

`src/tools/guideData.ts`, `src/tools/guideTool.ts`.

### Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

### Check

`scripts/verify` exit 0; `scripts/guide-parity.mjs` against `main`, with and without a Carta copy: 0 differ.
