# SPEC: v0.127.0

Release of 15 changes merged since 0.126.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Carta copy by the owner's agent: a decision record and the 2026-12-09 coverage

### Goal

Record, where the next reader will look, who may save the Carta copy and what the 2026-12-09 copy shows, without adding
any capture code to this project. Asked by the owner's decision of 2026-12-09: his own assistant agent may save the local
`carta-servicos.json`. Docs only and nothing is published: no workflow run, no tag, no merge, no code.

### Changes

1. New [ADR 0018](docs/adr/0018-carta-copy-by-owner-agent.md) (Context, Decision, Consequences); ADR 0004 and
   `docs/adr/README.md` note the amendment.
2. `docs/sources.md` (`city_services_search`): the rule for whoever provides the copy allows the user or an agent the user
   runs, in an ordinary browser session, reading only the public listing pages at a polite pace; still no script,
   scheduler or capture code in this project. The Completeness row has the 2026-12-09 copy figures.
3. `docs/local-data.md` Carta rules match. `docs/roadmap-1.0.md` "Where it stands" has the gate 2 figures.

### Out of scope

Any code, script or scheduler for capturing the Carta; shipping the copy; changing `scripts/check-no-catalog`; the
detail pages on `servicos.curitiba.pr.gov.br`; any version bump (the version moves in a release PR, ADR 0016).

### Check

`scripts/verify` exit 0. `git diff origin/main --stat` shows only docs and this fragment.

Approved: Enzo 2026-12-09 (owner's decision).

## Cartão Transporte guide: balance, blocking, QR code

### Goal

A resident who asks where to check the card balance, how to block a lost or stolen card or whether they can use a QR code
or digital ticket gets, from the existing `cartao_transporte` guide, one step for each, pointing to the official page that
does it. The citizen acts ([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)): the assistant never types
card data, a password, a CPF or PIX, and never calls the URBS site.

### Changes

1. `src/tools/cityServiceGuide.ts`, the `cartao_transporte` entry and its own constants only: 9 steps (was 7). Richer
   steps, not a new `topic` input: no schema change, so the tool-list byte ceilings do not move. The URBS Cartão
   Transporte page replaces the URBS root link; new steps for the balance (the URBS SBE, then the login step), for
   blocking (no link: the citizen asks the channel the URBS page names) and for QR code or digital ticket (the
   Prefeitura's Curitiba App news). The balance and blocking steps say "não verificado" in the step text, as the QR step
   does.
2. Sources, said in the guide's `note` and in `docs/sources.md`: only the SBE login page was read (200). The URBS page and
   the news answer 403 to non-browser clients and were found by web search; no page read or found confirms a QR code or
   digital ticket, so the guide says it must not be claimed. No fee, deadline or refund is stated.
3. Citizen eval q160 to q162; tests for the steps, the consent rule, the honesty of the note and bad input.
4. `docs/tools.md` (fixed-link row, the Cartão Transporte row, the written-from line), `docs/sources.md`.

### Out of scope

A `topic` input for this guide, any network call to URBS, a balance or a blocking done by CuritibAI, the Autorização
Digital, the Curitiba App's in-app steps (not read), fees and refunds.

### Check

- `scripts/verify` exit 0, with the tools/list byte ceilings of issue 127 (smoke test) passing.
- The new tests fail on the previous guide (6 of 7; the seventh, `topic` refused, is existing behaviour) and pass after.

## Clique Economia reader

### Goal

Part 1 of `grocery_prices` (issue #128 item 3): read the files the user downloads, no network.

### Changes

The reader, the check-no-catalog rule, ADR 0017, `docs/sources.md`, synthetic fixtures.

### Out of scope

The tool (part 2), any automated download, distance ranking.

### Check

`scripts/verify` exit 0; reader tests committed first and failing. Approved: Enzo 2026-12-08

## Emprega Curitiba and Frequência escolar guides

### Goal

A resident who asks where to look for a job gets the Prefeitura's Emprega Curitiba portal and the steps to use it, and,
for courses, a pointer to the Sine and the Liceu de Ofícios that the portal names. A parent or student who asks how to
check school attendance gets the honest answer: no official page was found that describes it, the citizen's own login
may be needed, and the Educação portal and the school are the nearest official channels.

### Changes

1. `city_service_guide` `service` `emprega_curitiba` and `frequencia_escolar` (`src/tools/cityServiceGuide.ts`), right
   after `creche`, extending the tool per [ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md). 31 tools.
2. Links: `https://emprega.curitiba.pr.gov.br/` and `https://educacao.curitiba.pr.gov.br/`, both fetched on 2026-12-09
   (HTTP 200); no host is added to the allowlist. Sources and gaps: `docs/sources.md`.
3. `scripts/coverage-report.mjs` `GUIDE_TERMS` gets both guides.
4. Citizen eval q170 to q175.

### Out of scope

Listing vacancies or courses, any attendance or student data, the Paraná government's report card (host not on the
allowlist), the Aprendere portal (403 to non-browser clients), the Sine's own page, any change to the allowlist, the
version bump (a release PR, [ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)).

### Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test).
- Tests for both guides, including a bad-input case, and the eval questions pass.
- `node scripts/coverage-report.mjs --tools docs/tools.md` still prints 17 gated rows, 17 covered.

## grocery_prices: Clique Economia supermarket prices from files you download

### Goal

"Onde o arroz 5 kg está mais barato?", "tem promoção de leite?": offers from the Prefeitura's own survey, lowest price
first, each with its survey date; "perto de mim" only as a word filter on the store address.

### Changes

`src/tools/groceryPrices.ts` on the part 1 reader: filters, ranking by `lowest` (regular, promotion or loyalty;
wholesale only when alone), `products`, notes, errors; hardening of the reader from the security review.

### Out of scope

Any automated download (file host, c3sl mirror, RSYNC), distance ranking or geocoding, unit prices, price history.

### Check

`scripts/verify` exit 0 with both tools/list ceilings; tests committed before the code. Owner, on a real file:
`{"query": "arroz 5 kg"}` gives offers sorted by `lowest` and `files[0].skipped` near 0. Approved: Enzo 2026-12-08

## PROCEC guides for 12 Alvarás e Licenças services

### Goal

A citizen asking how to get a business licence, a sidewalk licence or a street vendor authorization gets the real
PROCEC subject to open and the documents its page asks for, instead of the generic steps of the generated guide.

### Changes

1. Nine guides for 12 Carta services, each from the public detail of its PROCEC subject; login, fill-in, send and
   follow-up are consent steps, send only on confirmation; a payment step only where the page names a fee.
2. `scripts/coverage-report.mjs`, the tool contract snapshot, `docs/tools.md`, `docs/sources.md` and README.

### Out of scope

Network calls by the server, the screens after the PROCEC login, fee amounts, services whose pages are blocked or
unreadable, and ten services read but deferred by the 400-line PR limit (docs/sources.md).

### Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <copy>`: Alvarás e Licenças generated guides go from
65 to 53, no other category changes.

## Assistência Social guides: CREAS and women in violence

### Goal

A citizen asking about a CREAS, rights violations or a woman in violence gets the emergency numbers first and steps
backed by official pages, instead of the fixed generic steps.

### Changes

Guides `creas` and `mulher_violencia` in `src/tools/cityServiceGuide.ts`; Carta words in `scripts/coverage-report.mjs`;
tests in `test/cityServiceGuide.test.ts`; docs.

### Out of scope

Shelter addresses, any network call by the server, reading `servicos.curitiba.pr.gov.br`; skipped services are listed
in the pull request.

### Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 70 → 61.

## Assistência Social guides: people living on the street and children's rights

### Goal

A citizen asking about someone living on the street or a child whose rights are violated gets the emergency numbers
first and steps backed by official pages, instead of the fixed generic steps.

### Changes

Guides `pop_rua` and `crianca_direitos` in `src/tools/cityServiceGuide.ts`; Carta words in
`scripts/coverage-report.mjs`; tests in `test/cityServiceGuide.test.ts`; docs.

### Out of scope

Shelter vacancies and addresses, a Conselho Tutelar contact, any network call by the server, reading
`servicos.curitiba.pr.gov.br`; skipped services are listed in the pull request.

### Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 61 → 55.

## Assistência Social guides: CadÚnico, BPC and CRAS

### Goal

A citizen asking about CadÚnico, the BPC or a CRAS gets steps backed by official pages instead of the fixed generic
steps.

### Changes

Guides `cadunico`, `bpc` and `cras` in `src/tools/cityServiceGuide.ts`; Carta words for them in
`scripts/coverage-report.mjs`; tests in `test/cityServiceGuide.test.ts`; docs.

### Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br`; the services this
change skips are listed in its pull request.

### Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 78 → 70.

## PROCEC guides for 14 Imóvel e Construção services

### Goal

A citizen asking how to correct a lot's record, appeal a Consulta Amarela, license an electric fence or work on a
heritage building gets the real PROCEC subject and the documents its page asks for, instead of the generic steps.

### Changes

1. Twelve guides for 15 Carta services, each from the public detail of its PROCEC subject; login, fill-in, send and
   follow-up are consent steps, send only on confirmation; a subject found by the service's name says so.
2. `procecGuide` takes the reading date; `scripts/coverage-report.mjs`, the tool contract snapshot, `docs/tools.md`,
   `docs/sources.md` and README.

### Out of scope

Alvará de obra, CVCO and the other `servicodigital` services (robots.txt `Disallow: /`), the Consulta Informativa de
Lote site (403), network calls by the server and the screens after the PROCEC login.

### Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <copy>`: Imóvel e Construção generated guides go
from 86 to 72, Obras e Urbanismo from 8 to 7; no other category changes.

## Meio Ambiente guides: trees, animals, wild animals, Adote uma Praça and PROCEC

### Goal

A citizen asking about a street tree, animal abuse, a wild animal, adopting a square, tree damage or an environmental
notice gets steps backed by official pages instead of the fixed generic steps.

### Changes

Seven guides in `src/tools/cityServiceGuide.ts`; Carta words in `scripts/coverage-report.mjs`; tests in
`test/cityServiceGuide.test.ts` and `test/coverageReport.test.ts`; docs.

### Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br`, `sima` or
`protecaoanimal`; skipped services are listed in the pull request.

### Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Meio Ambiente generated 116 → 104.

## ISS guide: the service provider's DAM and its payment, through the official channel

### Goal

A provider who asks how to issue and pay the ISS gets the official steps: the Prefeitura's quick guide to the "Emissão
DAM's" tab, the ISS Curitiba login page, which DAM to pick and what to fill in, and a pay step. The citizen acts and pays
([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)); the assistant never types a login, an Inscrição
Municipal, a CNPJ or CPF, card or bank data or a PIX code. CuritibAI makes no network call.

### Changes

1. `city_service_guide` `service` `iss` (`src/tools/cityServiceGuide.ts`), a new entry right after `iptu` and nowhere
   else in the map. A new service, not iptu extended ([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)).
   31 tools, unchanged. Links are checked by `allowedUrl` (https, official hosts only).
2. PIX is conditional everywhere: the pay step says "if the DAM brings PIX", and the guide's `note` says what was not
   verified ([docs/sources.md](docs/sources.md), ISS guide).
3. Carta words `["iss", "dam"]`; `scripts/coverage-report.mjs` `GUIDE_TERMS` gets `iss`; coverage counts unchanged.
4. `docs/tools.md` and README rows; `docs/sources.md` lists what was read and what was not.
5. Citizen eval q180, q181 answer with the guide.

### Out of scope

Any call to ISS Curitiba or the Prefeitura's site, a due date, rate or discount, ISS fixo, parcelamento, the NFS-e
emission (national portal), a PIX code or a link to the Curitiba App store page, a change to the tool description.

### Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke: 39,310 of 50,000 and 129,953 of 160,000).
- `node scripts/release.mjs --check` accepts this fragment.
- The new tests were run before the code and 11 of them failed; all pass after it.
- `node scripts/coverage-report.mjs --tools docs/tools.md` still prints 17 gated rows, 17 covered.

## Guides to LEGISLADOC and Ipardes

### Goal

A resident or agent asking how to find a Curitiba municipal law or decree, or where to get Paraná state statistics for
Curitiba, gets the official places and steps, with consent before each link, and CuritibAI reads nothing from them.

### Changes

1. `city_service_guide` `service` `legisladoc`: the LEGISLADOC site (never opened here; its robots.txt is `Disallow: /`),
   the dataset page on the Portal de Dados Abertos (daily CSV; CC BY 4.0 as recorded for the portal, not seen on the page
   read; conditions in the licence note) and a warning that the 1,35 GB act file is on
   `mid-dadosabertos.curitiba.pr.gov.br`, which disallows automated access: never linked, never fetched. No data tool: an
   act's text names people.
2. `service` `ipardes`: Caderno Estatístico Municipal, Perfil dos Municípios, BDE and the FAQ's citation rule, paraphrased;
   the answer cites www.ipardes.pr.gov.br and the date read. `www.ipardes.pr.gov.br` is an exact allowed host.
3. Merenda escolar menus: not built (run at 22:04 UTC, outside the page's 02:00 to 06:00 UTC visit time).
4. `GUIDE_TERMS` gets `legisladoc` and `ipardes`; citizen eval q190 to q195; docs and ADR 0010 amended.

### Out of scope

A data tool or any network call for either source, fetching any `mid-dadosabertos` file or LEGISLADOC page, the merenda
guide, closing an issue, the version and the release files (ADR 0016).

### Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test: 39,467 of 50,000 and 130,420 of
  160,000).
- New tests fail before the code and pass after it.

## PR-size exempts a verified release PR

### Goal

Release PRs fold every fragment into `CHANGELOG.md` and `SPEC.md` and grew past the limit (0.127.0: 632 lines), while
that text was already counted in the fragment PRs.

### Changes

`verifyRelease` (pure) and a git wrapper in `scripts/pr-size.mjs`; types in `scripts/pr-size.d.mts`; tests in
`test/prSize.test.ts`; a paragraph in `CONTRIBUTING.md` and a Consequences entry and a Status amendment in ADR 0016 (and its row in `docs/adr/README.md`).

### Out of scope

The version, the release files and `.github/workflows/verify.yml` are unchanged; no branch-name check.

### Check

- `scripts/verify` exit 0; the bypass tests in `test/prSize.test.ts` fail the exemption.
- A 0.127.0 release built from `main` in a scratch clone prints `pr-size: verified release 0.127.0 from 14 fragments`.

## ItiBus guide: no-login claim from a direct check, tool title

### Goal

The ItiBus guide's no-login statement is backed by a check that was actually made, and the citation of a third-party post
says only what that post contains. The tool title matches what the tool covers.

### Changes

1. `src/tools/cityServiceGuide.ts` (`itibus`): `what` says the page opens without asking for a login; `note` and
   `licenseNote` give the 2026-12-09 browser check and say what was not checked.
2. `docs/adr/0015-realtime-buses-guide-to-itibus.md`, `docs/sources.md`, `docs/tools.md`: the same source, and the
   tabnews post as a pointer only.
3. `city_service_guide` title (`src/tools/cityServiceGuide.ts`): "Guide to a Curitiba service (steps and official links)".
   The description is unchanged.
4. The code comment in the `itibus` entry is removed.

### Out of scope

Any change to the guide's steps, links, consent text or tool description; whether buses render on the ItiBus map (not
checked); the Curitiba App's visitor mode (not verified); the Bem Paraná article, which is about the app and not ItiBus.

### Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test).
- `test/cityServiceGuide.test.ts` passes with the new text.
