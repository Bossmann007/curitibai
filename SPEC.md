# SPEC: v0.130.0

Release of 7 changes merged since 0.129.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Weekly source watch opens one issue when a live source fails

### Goal

The owner learns within a week when one of the external sources changes format or goes away.

### Changes

`.github/workflows/source-watch.yml`: a probe job (contents: read; install, build and calls) and an issue job (issues:
write; no install or build, `GITHUB_TOKEN` in its one step only, issue found by exact title among github-actions issues);
actions pinned by SHA; `scripts/watch-sources.mjs` and its types; a row in `docs/development.md` "Scheduled workflows".

### Out of scope

Closing the issue automatically; fixing the sources it finds broken; the `download.inep.gov.br` zips.

### Check

`test/watchSources.test.ts`: a malformed payload, an error result, a schema rejection, a stale copy and an empty answer
each give a failure entry; every registered tool is checked or skipped; the workflow's permissions, schedule and issue
title. `test/workflows.test.ts` lists the new workflow.

## Three Assistência Social guides, file-only: Gás do Povo, Tarifa Social de Energia, IR donations to the municipal funds

### Goal

A citizen asking about the Gás do Povo voucher, the social electricity tariff or donating part of the income tax to
the children's or older people's fund gets steps backed by official pages instead of the fixed generic steps, at no
cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs`, regenerated `guides/guides.json` and the `GUIDES_SHA256` pin; `test/guidesAssistenciaFile.test.ts`;
ten citizen questions (q213 to q222) with four invented Carta services in the eval's own data folder (the three
`open_step` questions fail when the file guide is not the one served; the others check the shape only); docs.

### Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; widening the link
allowlist; any network call by the server; reading `servicos.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; `test/guidesAssistenciaFile.test.ts` serves the committed file and checks `data.service`.

## Six Alvarás e Licenças guides, file-only: Distrito de Mídia, publicity, laudos, partners, front setback, sidewalk protector

### Goal

A citizen or small business asking about a sign in the Distrito de Mídia, the publicity alvará, the laudos a CPV asked
for, a change of partners, a cover over the front setback or a sidewalk protector gets steps backed by official pages
instead of the fixed generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs` (a `procec` step builder, six guides), `guides/guides.json`, the `GUIDES_SHA256` pin,
`test/guidesAlvarasFile.test.ts`, six citizen questions (q223 to q226, q228, q229; shape only, the unit test checks
`data.service`) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; widening the link
allowlist; any network call by the server; reading `servicos.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; `test/guidesAlvarasFile.test.ts` serves the committed file and checks `data.service`.

## Seven Alimentação guides, file-only: Restaurante Popular, Armazém and Sacolão da Família, Mesa Solidária, Banco de Alimentos, markets, Fazenda Urbana

### Goal

A citizen asking about these food services gets steps backed by official pages instead of the fixed generic steps, at
no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs`, `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesAlimentacaoFile.test.ts`, citizen
questions q233 to q242 (eight invented Carta services in the eval's own data) and docs.

### Out of scope

Any change to the package's guides, `service` values, contracts or `scripts/coverage-report.mjs`; the link allowlist;
any network call by the server; reading `servicos.curitiba.pr.gov.br`, `www.curitiba.pr.gov.br` or
`feiraslivres.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; `test/guidesAlimentacaoFile.test.ts` serves the committed file and checks `data.service`.

## Three Saúde guides, file-only: specialist visits and exams, dengue notices, SUS medicines

### Goal

A citizen asking about a specialist visit or exam, a possible dengue breeding site or SUS medicines gets steps backed by
official pages instead of the fixed generic steps, at no cost in packed bytes or `tools/list` size.

### Changes

`guides/source.mjs`, `guides/guides.json`, the `GUIDES_SHA256` pin, `test/guidesSaudeFile.test.ts`, citizen questions
q245 and q246 (two invented Carta services in the eval's own data) and docs.

### Out of scope

The bundled Saúde guides with an emergency first step (their own pull request), any change to the package's guides,
`service` values, contracts or `scripts/coverage-report.mjs`; the link allowlist; any network call by the server;
reading `servicos.curitiba.pr.gov.br`.

### Check

`scripts/verify` exit 0; `test/guidesSaudeFile.test.ts` serves the committed file and checks `data.service`.

## A plain npx install never answers a bare "no data"

### Goal

A citizen who installs CuritibAI with a plain `npx` install never hits a bare "no data" answer: each tool that lacks its
data file starts its answer with the official place to get the information.

### Changes

One helper, `officialFirst` in `src/tools/common.ts`, builds every such message (`Official source: ...` first, then how
to add the file). `urbsFailure` picks the bus lead, or the Carta and 156 lead for the points file; `OPEN_156_URL` moves
next to `CITY_SERVICES_SOURCE_URL` so the bus tools can reuse it without an import cycle. No new URL or host.

ADR 0016 is amended: a release's approval is the review of its release PR, so `SPEC.md` has an `Approved:` line only
when a fragment carried one.

### Out of scope

Shipping the data files in the package, a new error code, and the tools that already work on a plain install through
the published copy or a public API (`events_search`, `fuel_prices`, `useful_phones`, `city_statistics`).

### Check

`test/coverageReport.test.ts` (the real table: Consultas, Transport information and Education information not covered, 14 of 17);
`test/bus.test.ts` (the five bus tools with no data folder start with the ItiBus guide and the URBS site),
`test/cityServices.test.ts` (`city_services_search` and `city_points_search` start with the Carta page and the 156; bad
input and a refused file get no lead), `test/groceryPrices.test.ts` (missing folder, missing file and no data folder
start with the Clique Economia page); `scripts/verify`.

## Offline answers keep the official channel and the emergency numbers

### Goal

When remote data or the guides file is unavailable, a citizen still gets the official channel and, for danger, the
emergency number: never a dead end or only developer instructions.

### Changes

`cityServiceGuideResult` returns `source_unavailable` with the 156 channel and an allowlisted official link (the one
matched service's page, else the service list), and names `city_services_search` only when a Carta copy was read.
`useful_phones` puts the emergency numbers first in every error of reading its copy (a copy dated in the future too); `failFrom` takes an optional
`lead` that starts the message. `docs/tools.md` lists the new error and text.
`test/prSize.test.ts`: the two git CLI tests get a 30 s timeout (5,351 ms seen under local load, and the rename test timed out at 5 s).

### Out of scope

A shared emergency-number table for every tool (a follow-up). `carta_id` with `open_step` and no Carta copy (does not
depend on the guides file; unchanged). ADR 0019 is unchanged: a stub with the file unavailable
still refuses `open_step` and the generated guide still answers when one Carta service matches.

### Check

`test/remoteGuides.test.ts` (`agenda_online` with remote reading off and no data folder, with and without `open_step`:
`source_unavailable`, phone 156, every URL passes `allowedUrl`, no `city_services_search`) and
`test/usefulPhones.test.ts` (remote reading off, HTTP 404, 429 and 403, fetch failing, invalid JSON and wrong shape:
the message starts with the five emergency numbers); `scripts/verify`.
