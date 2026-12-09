# SPEC: v0.123.0 Emprega Curitiba and Frequência escolar guides

Asked by issue 128 (backlog items 7 and 8, accepted whole by the owner): two services a resident asks
about, both handled as guides ([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)): the citizen acts,
the assistant never types a login, password or personal data. **This change publishes nothing**: no workflow run, no
tag, no merge. Numbered 0.123.0 on the owner's instruction (0.121.0 and 0.122.0 belong to other threads).

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A resident who asks where to look for a job gets the Prefeitura's Emprega Curitiba portal and the steps to use it, and, for
courses, a pointer to the Sine and the Liceu de Ofícios that the portal names. A parent or student who asks how to check
school attendance gets the honest answer: no official page was found that describes it, the citizen's own login may
be needed, and the Educação portal and the school are the nearest official channels.

## Changes

1. `city_service_guide` `service` `emprega_curitiba` and `frequencia_escolar` (`src/tools/cityServiceGuide.ts`), right
   after `creche`, extending the tool per [ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md). 31 tools.
2. Links: `https://emprega.curitiba.pr.gov.br/` and `https://educacao.curitiba.pr.gov.br/`, both fetched on 2026-12-09
   (HTTP 200); no host is added to the allowlist. Sources and gaps: `docs/sources.md`.
3. `scripts/coverage-report.mjs` `GUIDE_TERMS` gets both guides.
4. Citizen eval q160 to q165.
5. Version 0.123.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.123.0.

## Out of scope

Listing vacancies or courses, any attendance or student data, the Paraná government's report card (host not on the
allowlist), the Aprendere portal (403 to non-browser clients), the Sine's own page, any change to the allowlist.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test: 38,175 of 50,000 and 126,401 of
  160,000).
- Tests for both guides, including a bad-input case, and the eval questions pass.
- `node scripts/coverage-report.mjs --tools docs/tools.md` still prints 17 gated rows, 17 covered.
