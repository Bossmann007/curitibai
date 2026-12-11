# SPEC: v0.134.0

Release of 4 changes merged since 0.133.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Five Alvarás e Licenças guides, file-only: certidão IAT, comércio ambulante (two), valet e tapume, equipamentos da Segurança Alimentar

### Goal

A street vendor, a valet company or a builder asking about these services gets the right PROCEC subject, the documents
and the rules the subject states, instead of generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (five guides), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesAlvarasThirdFile.test.ts`,
ten citizen questions (q363 to q372), synthetic Carta titles in `test/eval/world.ts` (9170 to 9179) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Alvarás e Licenças entries (reasons in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesAlvarasThirdFile.test.ts` serves the committed file and checks `data.service`.

## Four more Imóvel e Construção guides, file-only: parcelamento do solo, Subvenção Econômica do Centro, Domingo no Centro

### Goal

A citizen or a company asking about these services gets what the PROCEC subject says (who, which documents, what the
protocol produces) instead of generic steps, at no cost in `tools/list` size.

### Changes

`guides/source.mjs` (four guides through `procec()`), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesImovelFourthFile.test.ts`, ten citizen questions (q353 to q362) and eight synthetic Carta titles in
`test/eval/world.ts` (9160 to 9167), and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist,
`src/tools/guideData.ts`, `src/tools/guideTool.ts` or `MAX_PACKED_BYTES`; any network call by the server; submitting
anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br` or the Serviço Digital portal (robots.txt `Disallow: /`);
the other Imóvel e Construção entries (reasons in the pull request and in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesImovelFourthFile.test.ts` serves the committed file and checks `data.service`.

## One more Meio Ambiente guide, file-only: PRA recovery plan

### Goal

An owner or developer asking about this service gets what the Secretaria's documents require instead of generic steps, at no
cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (one guide), `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteSixthFile.test.ts`, three
citizen questions (q343 to q345; q345 pins `data.service` to `carta` on purpose), synthetic Carta titles in `test/eval/world.ts`
(9150 and 9151) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading `servicos.curitiba.pr.gov.br`;
the other Meio Ambiente entries (reasons in the pull request and in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteSixthFile.test.ts` serves the committed file and checks `data.service`.

## Four Saúde guides, file-only: licença sanitária, taxa de Vigilância Sanitária, RT de farmácia, receituários

### Goal

A pharmacy, clinic or prescriber asking about these Vigilância Sanitária services gets the right PROCEC subject, documents
and rules instead of generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (four guides; `procec()` and `saude()` take the reading date), `guides/guides.json`, the
`GUIDES_SHA256` pin, `test/guidesSaudeThirdFile.test.ts`, ten citizen questions (q333 to q342), synthetic Carta titles in
`test/eval/world.ts` (9140 to 9149) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs`, the link allowlist or
`MAX_PACKED_BYTES`; any network call by the server; submitting anything to the Prefeitura; reading
`servicos.curitiba.pr.gov.br`; the other Saúde entries (reasons in `docs/sources.md`).

### Check

`scripts/verify` exit 0; `test/guidesSaudeThirdFile.test.ts` serves the committed file and checks `data.service`.
