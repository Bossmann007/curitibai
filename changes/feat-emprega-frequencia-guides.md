# Emprega Curitiba and Frequência escolar guides

## Changelog

`city_service_guide` gets two services, backlog items 7 and 8 of issue 128 (accepted by the owner): `emprega_curitiba`
(how a resident looks for jobs through the Prefeitura's portal, with the in-person course programs it lists) and
`frequencia_escolar` (how a parent or student checks school attendance; the citizen types the student's login). Class
guide ([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)): the citizen acts and the assistant never
types a login, password or personal data; extends the tool per [ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md).
31 tools. Publishes nothing.

- `src/tools/cityServiceGuide.ts`: both entries sit right after `creche` in `GUIDES`; two links only. `emprega_curitiba`
  (7 steps): the usual first step, `https://emprega.curitiba.pr.gov.br/` (read 2026-12-09, HTTP 200; the page runs in
  the browser, so its title, description and script text were read, not the citizen's screens; the step says the courses
  the portal cites belong to the in-person Sine Municipal and Liceu de Ofícios programs), the Carta page, account and
  résumé (citizen types, assistant does not), search for vacancies, apply (only on the citizen's yes), and a pointer to
  `city_facilities_search` for the Sine and the Liceu de Ofícios, whose cards on the portal are the source of the course
  and unemployment-insurance statements (not about the vacancy search; the note says so). `frequencia_escolar` (6
  steps): the first step, the Carta page, the Educação portal `https://educacao.curitiba.pr.gov.br/` (HTTP 200, no
  attendance page), where attendance may appear (stated as unverified), the student or guardian login typed only on the
  official site, and the school as the channel for a wrong count. Both are written from web search results
  (`fromWebSearchAt` 2026-12-09) and say in `note` what was not read.
- Source gaps, reported: no official Prefeitura page on how a parent checks attendance was found. The Governo do
  Paraná's online report card (`www.parana.pr.gov.br`) is not on the link allowlist and is not linked; the allowlist is
  not extended. `www.curitiba.pr.gov.br` news pages and `aprendere.curitiba.pr.gov.br` answer 403 to non-browser
  clients and were not read; `servicos.curitiba.pr.gov.br` pages return an empty shell. Details in `docs/sources.md`.
- `scripts/coverage-report.mjs`: `GUIDE_TERMS` gets `emprega_curitiba` (`emprega` + `curitiba`) and `frequencia_escolar`
  (`frequencia` + `escolar`), narrow so the Sine, the Liceu de Ofícios and the school registration keep their routes.
  `test/fixtures/tool-contracts.json` regenerated (the `service` enum). `docs/tools.md` and `README.md` name the new
  services. The tool description is unchanged.
- Citizen eval: q170 to q175 answer with the guides.
- Tests: links, consent and login text, no promise of a vacancy or of attendance data, the notes' not-read statements,
  the Carta words, `open_step`, and a bad-input case (unknown service id, a `topic` on these services, steps with no
  link or out of range, `carta_id` with `service`), each as `invalid_argument` or a schema error.

## Goal

A resident who asks where to look for a job gets the Prefeitura's Emprega Curitiba portal and the steps to use it, and,
for courses, a pointer to the Sine and the Liceu de Ofícios that the portal names. A parent or student who asks how to
check school attendance gets the honest answer: no official page was found that describes it, the citizen's own login
may be needed, and the Educação portal and the school are the nearest official channels.

## Changes

1. `city_service_guide` `service` `emprega_curitiba` and `frequencia_escolar` (`src/tools/cityServiceGuide.ts`), right
   after `creche`, extending the tool per [ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md). 31 tools.
2. Links: `https://emprega.curitiba.pr.gov.br/` and `https://educacao.curitiba.pr.gov.br/`, both fetched on 2026-12-09
   (HTTP 200); no host is added to the allowlist. Sources and gaps: `docs/sources.md`.
3. `scripts/coverage-report.mjs` `GUIDE_TERMS` gets both guides.
4. Citizen eval q170 to q175.

## Out of scope

Listing vacancies or courses, any attendance or student data, the Paraná government's report card (host not on the
allowlist), the Aprendere portal (403 to non-browser clients), the Sine's own page, any change to the allowlist, the
version bump (a release PR, [ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)).

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test).
- Tests for both guides, including a bad-input case, and the eval questions pass.
- `node scripts/coverage-report.mjs --tools docs/tools.md` still prints 17 gated rows, 17 covered.
