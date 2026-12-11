# SPEC: v0.136.0

Release of 11 changes merged since 0.135.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## README: every tool that reads `CURITIBAI_DATA_DIR`, and what is not done yet

### Goal

The README says exactly which tools need the local folder, and a reader sees what is still open before 1.0.

### Changes

`README.md` (summary, Contents, Optional settings, How data stays updated, Not done yet), `docs/roadmap-1.0.md`
(new Not done yet section, 2026-12-11).

### Out of scope

Any source or test change, new guides, the version bump and the release.

### Check

`CURITIBAI_SKIP_AUDIT=1 bash scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <copy of 2026-12-09>`
prints `guide_generated` 489, `generated_only_skipped` 80, `generated_only_unreviewed` 409.

## Node.js 22.18.0 or newer: `engines` lowered from 26.13.1, CI runs three Node lines

### Goal

People on the Node 22 or 24 LTS lines can run CuritibAI without installing Node 26, and CI proves each line instead of assuming it.

### Changes

`package.json` and `package-lock.json` (`engines`); `.github/workflows/verify.yml` (a `verify-node` matrix of 22.18.0, 24 and `.nvmrc`, and a final
`verify` job that keeps the required check name), `test/workflows.test.ts`; README, CONTRIBUTING and `docs/development.md` text. `.nvmrc` stays 26.13.1: the publish job
requires npm 11.20.0, the npm of that Node, and the nightly jobs read it. `@types/node` stays 26.6.11: `tsc` also passes with `@types/node@22`.

### Out of scope

`.nvmrc`, the publish and nightly workflows, `@types/node`, `scripts/check-pack.mjs`, `MAX_PACKED_BYTES`, any source change, Node 20 and older.

### Check

`CURITIBAI_SKIP_AUDIT=1 bash scripts/verify` exit 0 on 22.18.0, 24.24.0 and 26.13.1; on 22.13.0 it fails in `test/inepTls.test.ts`
(`getCACertificates` missing) and on 22.15.0 in the stdio smoke test (`.ts` not loadable); the three CI legs and the `verify` job are green.

## README storefront: npx first, Portuguese summary, Curitiba banner and a real example

### Goal

Someone who opens the page from a LinkedIn post understands in a few lines what CuritibAI does, how to try it with one command, and that it is not official.

### Changes

`README.md`, `docs/assets/banner.svg`.

### Out of scope

`package.json` (including `engines`), `.nvmrc`, `scripts/check-pack.mjs` and `MAX_PACKED_BYTES`, any code, the MCP Registry listing, an npm publish, `servicos.curitiba.pr.gov.br`. The npm page shows the new README only after the next release.

### Check

`scripts/verify` exit 0; `node scripts/check-pack.mjs` OK, 80 files, packed size reported in the PR; `xmllint --noout docs/assets/banner.svg`.

## Three more Assistência Social guides, file-only: CMAS registration, COMTIBA ofício and ILPI in the CMDPI

### Goal

An organization asking about these services gets what the PROCEC subject says instead of generic steps, at no cost in
packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (three guides; the `procec` helper takes an optional `help` line), `guides/guides.json`, the
`GUIDES_SHA256` pin, `guides/skip-reasons.json` (1314, 1780, 1781, 1824), `test/guidesAssistenciaFourthFile.test.ts`, eight
citizen questions (q413 to q420), synthetic Carta titles in `test/eval/world.ts` (9220 to 9226) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`;
the other Assistência Social entries (listed in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesAssistenciaFourthFile.test.ts` serves the committed file and checks `data.service`,
phones and e-mails.

## Four Cohab guides, file-only: alvará simplificado de moradia popular, 2ª via do boleto, transferência de financiamento, escritura

### Goal

People asking about these services get what the Cohab pages say, with each page's limits stated, not generic steps.

### Changes

`guides/source.mjs` (four guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesCohabFirstFile.test.ts`, ten citizen
questions (q443 to q452; q451 and q452 pin `data.service` to `carta` on purpose), synthetic Carta titles in `test/eval/world.ts`
(9250 to 9259) and docs.

### Out of scope

`src/tools/guideData.ts`, `src/tools/guideTool.ts`, `src/tools/cityServiceGuide.ts`, `scripts/coverage-report.mjs`, the link allowlist,
`MAX_PACKED_BYTES`, any network call by the server, `servicos.curitiba.pr.gov.br`, `legisladocexterno`, the `cohabct.com.br` hosts and
the other Cohab entries.

### Check

`scripts/verify` exit 0; `test/guidesCohabFirstFile.test.ts` serves the committed file and checks `data.service`.

## Five Serviços Funerários guides, file-only: certidão de inteiro teor, restituição, reclamação ou sugestão, recurso de 2ª instância and alteração de contrato social

### Goal

A person dealing with a funeral service gets what the PROCEC subject says, in plain words, instead of generic steps, at no
cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (five guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `guides/skip-reasons.json` (431, 537, 1335,
1416, 1470, 1513, 1517, 1521, 1573, 1612, 1653, 1715, 1743, 1746), `test/guidesFunerarioFirstFile.test.ts`, ten citizen
questions (q453 to q462), synthetic Carta titles in `test/eval/world.ts` (9260 to 9269) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`;
the services that touch health, sanitary or social-assistance channels (535 translado, 1035 dúvidas frequentes, 1745 licença
para trabalhar em cemitério, left generated for a separate batch).

### Check

`scripts/verify` exit 0; `test/guidesFunerarioFirstFile.test.ts` serves the committed file and checks `data.service`, the
links, the absence of fees, phones and e-mails, and the dated deadline.

## Two more Imóvel e Construção guides, file-only: cancelling an unregistered unificação or subdivisão, and street paving projects

### Goal

A citizen or a responsible technician asking about these two services gets what the Prefeitura's pages say, with every
condition they state, instead of generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (two guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `guides/skip-reasons.json` (176, 178, 700, 819,
1925, 2314), `test/guidesImovelSixthFile.test.ts`, ten citizen questions (q433 to q442), synthetic Carta titles in
`test/eval/world.ts` (9240 to 9247) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, `src/tools/guideData.ts`,
`src/tools/guideTool.ts`, the link allowlist or `MAX_PACKED_BYTES`; any network call by the server; submitting anything to the
Prefeitura; reading `servicos.curitiba.pr.gov.br` or `legisladocexterno`; the other Imóvel e Construção entries (listed in
`docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesImovelSixthFile.test.ts` serves the committed file and checks `data.service`, the
conditions, phones and the negative titles.

## Two more Meio Ambiente guides, file-only: 2ª instância appeals by kind of auto and municipal environmental law, and nine skip reasons

### Goal

A citizen who asks about a 2ª instância appeal of an environmental fine, or about the municipal environmental law, gets what the PROCEC
subjects and the Secretaria's page say instead of generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (two guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `guides/skip-reasons.json` (674, 1086, 1269, 1270,
1276, 1277, 1329, 2001, 2109), `test/guidesMeioAmbienteNinthFile.test.ts`, eight citizen questions (q423 to q430; q395 now expects the new
guide), the pins of the 2ª instância title in `test/guidesMeioAmbienteThirdFile.test.ts`, `test/guidesMeioAmbienteProcecFile.test.ts` and
`test/guidesMeioAmbienteEighthFile.test.ts`, synthetic Carta titles in `test/eval/world.ts` (9230 to 9234) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`, SIMA or
`legisladocexterno`; the MASE appeal titles (1335, 1717); health, sanitary and emergency services (963, 885 and the animal-health titles),
left for a separate batch; the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteNinthFile.test.ts` serves the committed file and checks `data.service`, links and the
deadlines and document lists of each subject.

## Carta text cleanup, routing and Carta matching move to the tool module (part 4)

### Goal

Less logic in the guide data module, and no import from the data module back to the tool module.

### Changes

`src/tools/guideData.ts`, `src/tools/guideTool.ts`, `scripts/coverage-report.mjs` (comment path).

### Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

### Check

`scripts/verify` exit 0; `scripts/guide-parity.mjs` against `main` with no Carta copy, a synthetic one and a real one:
0 differ.

## Guide schemas and step building move to the tool module (part 5)

### Goal

The guide data module holds guide data and the URL allowlist only; it no longer imports zod.

### Changes

`src/tools/guideData.ts`, `src/tools/guideTool.ts`.

### Out of scope

Guide text, `allowedUrl`, `EXACT_HOSTS`, `CITY_ZONE`, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`, the rename back to `cityServiceGuide.ts` (part 6).

### Check

`scripts/verify` exit 0; `scripts/guide-parity.mjs` against `main` with no Carta copy and a synthetic one: 0 differ;
the tool's input and output JSON schemas are equal to `main`'s.

## Link allowlist moves to the tool module, which is cityServiceGuide.ts again (part 6)

### Goal

Closes the split of principles finding A1 #13: `cityServiceGuide.ts` holds the tool, `guideData.ts` holds guide data
only.

### Changes

`src/tools/cityServiceGuide.ts` (renamed), `src/tools/guideData.ts`, `src/tools/index.ts`, test imports,
`test/guideAllowlistSingle.test.ts`, `scripts/coverage-report.mjs` and `scripts/guide-parity.mjs` (paths in text),
`SPEC.md` (path).

### Out of scope

Guide text, the allowlist's hosts and rules, `NO_HEALTH_DATA`, emergency numbers, `guides/guides.json`,
`GUIDES_SHA256`, `MAX_PACKED_BYTES`.

### Check

`scripts/verify` exit 0; an allowlist fuzz against `main`'s built `dist`: 0 differ; `scripts/guide-parity.mjs`
against `main` with no Carta copy, a synthetic one and a real one: 0 differ.
