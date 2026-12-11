# SPEC: v0.131.0

Release of 4 changes merged since 0.130.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Four Saúde guides with an emergency first step: urgência, saúde mental, dentista, zoonoses

### Goal

A citizen asking about urgency, mental health, a dentist or zoonoses gets the emergency channel first, then steps backed
by official pages instead of the fixed generic steps.

### Changes

`src/tools/cityServiceGuide.ts`, the tool contract snapshot (four `service` values), `scripts/coverage-report.mjs`
(Carta words), `test/cityServiceGuide.test.ts`, citizen questions q243 and q244, and docs.

### Out of scope

The three non-risk Saúde guides of pull request 178 (`especialidades`, `dengue`, `medicamentos`: file-only, their own
pull request); `MAX_PACKED_BYTES`; the link allowlist (the CVV site is named, not linked); any network call by the
server; reading `servicos.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; the four guides start with their emergency numbers (summary and step 1).

## Three Imóvel e Construção guides, file-only: De Volta ao Centro autonomous exemption and two CAPC services

### Goal

A self-employed worker asking about the De Volta ao Centro exemption, or a citizen appealing a CPV or asking for the
constructive potential of a heritage building, gets steps backed by the real PROCEC subject instead of the generic
steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (the `procec` builder's no-documents form, three guides), `guides/guides.json`, the `GUIDES_SHA256`
pin, `test/guidesImovelFile.test.ts`, three citizen questions (q264 to q266; q263 stays free) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts, `scripts/coverage-report.mjs` or pull request 170's
tests; widening the link allowlist; any network call by the server; reading `servicos.curitiba.pr.gov.br`; the two IPTU
De Volta ao Centro services, which still route to the `iptu` guide.

### Check

`scripts/verify` exit 0; `test/guidesImovelFile.test.ts` serves the committed file and checks `data.service`.

## Four Meio Ambiente PROCEC guides, file-only: sewage block, notice and appeals, MALP

### Goal

A citizen asking about a sewage block, a sewage notice or an environmental fine gets steps backed by the PROCEC pages
instead of the fixed generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (four guides; the `procec` builder gains a per-subject "by name" mark and a no-document variant),
`guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesMeioAmbienteProcecFile.test.ts`, citizen questions q257 to
q260 and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; the link allowlist;
any network call by the server; submitting anything to PROCEC; reading `servicos.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteProcecFile.test.ts` serves the committed file and checks `data.service`.

## Three Meio Ambiente guides, file-only: waste, street sweeping and seedlings

### Goal

A citizen asking where to take toxic or electronic waste, who sweeps and mows a street or how to get tree seedlings gets
steps backed by official pages instead of the fixed generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (three guides and a license-note helper), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesMeioAmbienteFile.test.ts`, citizen questions q253 to q256, q261 and q262, and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; the link allowlist;
any network call by the server; reading `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br` or `sima`.

### Check

`scripts/verify` exit 0; `test/guidesMeioAmbienteFile.test.ts` serves the committed file and checks `data.service`.
