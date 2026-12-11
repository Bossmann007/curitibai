# SPEC: v0.132.0

Release of 8 changes merged since 0.131.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## The citizen eval is renamed the contract evaluation and pins fixture values on 21 questions

### Goal

A green evaluation no longer reads as "the answers are right": the name says what is checked, and some questions check a
real value.

### Changes

`test/eval/check.ts`, `test/eval/check.test.ts`, `test/eval/citizenEval.test.ts`, `test/eval/world.ts`,
`test/eval/citizen-questions.json`, `scripts/eval-summary.mjs`, `scripts/verify` (step text) and
`docs/roadmap-1.0.md` (section renamed, `values` described, a note on the older counts).

### Out of scope

Rewriting the older "answers N of M" lines of the roadmap and the CHANGELOG (history, left as written); values from
bundled data (Detran calendar, SUS list, guides); live network; `MAX_PACKED_BYTES`.

### Check

`scripts/verify` exit 0; `test/eval/check.test.ts` shows a wrong value is reported.

## Coverage report: written skip reasons for generated-only Carta services

### Goal

The program's exit condition, "every Carta service has a hand-written guide or a written skip reason", can be measured:
`generated_only_unreviewed` reaches 0.

### Changes

`scripts/coverage-report.mjs` (`parseSkips`, `cartaId`, `--skips`) and its `scripts/coverage-report.d.mts`,
`guides/skip-reasons.json`, `test/coverageReport.test.ts` and `docs/roadmap-1.0.md`. The report's `generated_only`
entries now carry the Carta `id`, so one assertion of `test/cartaGuide.test.ts` changed to expect it.

### Out of scope

Which other services get a reason (the owner decides); any hand-written guide; `scripts/check-pack.mjs` and
`MAX_PACKED_BYTES`; any tool, contract or package change; any network call; reading `servicos.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; packed size unchanged; `node scripts/coverage-report.mjs --carta <copy>` shows
unreviewed = generated only minus 2.

## Three Meio Ambiente guides, file-only: tree cuts consultation, licensing paperwork, MHNCI collections

### Goal

A citizen asking about these services gets the right page, login and documents instead of generic steps, at no cost in
packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (three guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteThirdFile.test.ts`,
nine citizen questions (q293 to q301; q297 asks about a title that keeps the generated guide, on purpose), synthetic Carta titles in `test/eval/world.ts` and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Meio Ambiente entries (reasons in the pull request).

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteThirdFile.test.ts` serves the committed file and checks `data.service`.

## Three Trânsito guides, file-only: Alerta de Autuação for companies, extrato de débitos and CNH points

### Goal

A citizen or a company asking about the Alerta de Autuação, the extrato de débitos of a vehicle or the points on a CNH
gets the right Detran-PR page, the right login and what to prepare, instead of generic steps, at no cost in packed
bytes or `tools/list` size.

### Changes

`guides/source.mjs` (three guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesTransitoFile.test.ts`,
four citizen questions (q273 to q276) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs` or
`src/tools/cityServiceGuide.ts`; the link allowlist; any network call by the server; submitting anything to the Detran-PR
or the Prefeitura; reading `servicos.curitiba.pr.gov.br`; the other Trânsito entries (reasons in the pull request).

### Check

`scripts/verify` exit 0; `test/guidesTransitoFile.test.ts` serves the committed file and checks `data.service`.

## Seven Trânsito PROCEC guides, file-only: Guia Amarela alerts, via local, arruamento, PGT term and signage analysis

### Goal

A citizen or an engineer asking about a lot's Guia Amarela alerts, a via local or arruamento project, a PGT study or a
signage project gets the documents and rules of the real PROCEC subject instead of the fixed generic steps, at no cost
in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (seven guides on the existing `procec` builder), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesTransitoProcecFile.test.ts`, citizen questions q283 to q290 and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs` or
`src/tools/guideData.ts`, `src/tools/guideTool.ts`; the link allowlist; any network call by the server; submitting anything to PROCEC;
reading `servicos.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; `test/guidesTransitoProcecFile.test.ts` serves the committed file and checks `data.service`.

## Guide follow-ups: login identifier wording and the hosts the guides link to

### Goal

The guide text and the docs say only what the sources record: the login identifier on the shared step, and which hosts a
step may link to.

### Changes

`src/tools/cityServiceGuide.ts` (one `types` entry), `test/fixtures/structured-outputs.json` (the same text in one
sample), `docs/privacy.md` and `docs/licences.md`.

### Out of scope

`NO_HEALTH_DATA` and every emergency text; the link allowlist; `docs/tools.md` and `docs/sources.md` (dated read
records); `MAX_PACKED_BYTES`; any network call by the server; reading `servicos.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; packed size under 252,000 bytes with at least 4,000 spare.

## The service guides file becomes the guide data module; the tool entry moves out (part 1)

### Goal

Guide text (health and emergency steps included) apart from the tool logic, with no line of guide text touched.

### Changes

`src/tools/guideData.ts` (renamed: 145 lines out, 13 declarations exported), `src/tools/guideTool.ts` (new); module
paths in `src/tools/`, `scripts/`, `docs/sources.md` and the tests.

### Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

### Check

`scripts/verify` exit 0; every answer, `open_step` and consent prompt byte-identical to `main`.

## The guide answer and its envelope move from the guide data module to the tool module (part 2)

### Goal

Less logic in the guide data module, with no line of guide text touched.

### Changes

`src/tools/guideData.ts`, `src/tools/guideTool.ts`, `scripts/guide-parity.mjs`.

### Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

### Check

`scripts/verify` exit 0; `scripts/guide-parity.mjs` against `main`: 0 differ. Against the last commit before the split
(older `guides/guides.json`): 0 differ with remote reading off, or without a Carta copy.
