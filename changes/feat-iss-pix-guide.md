# ISS guide: the service provider's DAM and its payment, through the official channel

## Changelog

Backlog item 11 of issue 128 (owner accepted the whole backlog): `city_service_guide` gets the `iss` service, a guide to how
a service provider in Curitiba issues the ISS payment slip (DAM) in the official ISS Curitiba system and pays it. The
citizen acts and pays (ADR 0010); no network call is added. 31 tools. Publishes nothing.

- `src/tools/cityServiceGuide.ts`: guide `iss`, a new entry right after `iptu` (a new service, not iptu extended: another
  system, login and fields; ADR 0005). 7 steps: the usual first step; the Prefeitura's "Guia rápido - Aba Emissão de DAM's
  2025" PDF (`mid.curitiba.pr.gov.br/2025/00461106.pdf`); the ISS Curitiba page
  (`isscuritiba.curitiba.pr.gov.br/iss/default.aspx`); its own login (not e-Cidadão); the DAM type and period; issuing the
  DAM, with the rule to pay only one issued there, never one received by message; its own pay step, which says the citizen
  pays at the bank or in the bank app and by PIX only if the DAM brings it (the shared `PAY` step is not used, because it
  names PIX as a channel). Carta words `["iss", "dam"]`, narrow so the other ISS titles do not route here. Tool description
  unchanged; `test/fixtures/tool-contracts.json` regenerated (the `service` enum). tools/list: 38,186 of 50,000 bytes (name,
  description, inputSchema) and 126,456 of 160,000 (whole list), from the smoke test.
- **PIX is not confirmed by any official page read.** The Prefeitura's PDFs and the ISS Curitiba page have no mention of
  PIX; the only one found is the Curitiba App's store release note of 2024 (not linked, not checked in the app). The guide
  says the citizen pays by PIX if the DAM or the app offers it, else at the bank, and its `note` says so. The service pages on
  `www.curitiba.pr.gov.br` answered 403 and were not read; ISS fixo, parcelamento and the NFS-e emission are not covered
  (`docs/sources.md`).
- `scripts/coverage-report.mjs`: only `GUIDE_TERMS` changed (`iss`); 17 gated rows, 17 covered, as before. `docs/tools.md`
  and README rows; `docs/sources.md` lists what was read and what was not.
- Citizen eval: q180 and q181 answer with the guide; the bank answers 158 of 160 questions, the 2 gaps are other cities.
- Tests (written first, 11 failing before the code): the two links and their consent, the provider's own login and DAM
  fields typed only on the site, the own pay step with PIX only if the DAM brings it, no PIX promise and no dates or
  percentages, the "pay only a DAM issued there" rule, `open_step` accept and decline, a bad-input case (a step with no
  link, an out-of-range step, an unknown service, `service` with `carta_id`), the licence envelope, the narrow Carta words,
  a Carta copy with no ISS service.

## Goal

A provider who asks how to issue and pay the ISS gets the official steps: the Prefeitura's quick guide to the "Emissão
DAM's" tab, the ISS Curitiba login page, which DAM to pick and what to fill in, and a pay step. The citizen acts and pays
([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)); the assistant never types a login, an Inscrição
Municipal, a CNPJ or CPF, card or bank data or a PIX code. CuritibAI makes no network call.

## Changes

1. `city_service_guide` `service` `iss` (`src/tools/cityServiceGuide.ts`), a new entry right after `iptu` and nowhere
   else in the map. A new service, not iptu extended ([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)).
   31 tools, unchanged. Links are checked by `allowedUrl` (https, official hosts only).
2. PIX is conditional everywhere: the pay step says "if the DAM brings PIX", and the guide's `note` says what was not
   verified ([docs/sources.md](docs/sources.md), ISS guide).
3. Carta words `["iss", "dam"]`; `scripts/coverage-report.mjs` `GUIDE_TERMS` gets `iss`; coverage counts unchanged.
4. `docs/tools.md` and README rows; `docs/sources.md` lists what was read and what was not.
5. Citizen eval q180, q181 answer with the guide.

## Out of scope

Any call to ISS Curitiba or the Prefeitura's site, a due date, rate or discount, ISS fixo, parcelamento, the NFS-e
emission (national portal), a PIX code or a link to the Curitiba App store page, a change to the tool description.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke: 38,186 of 50,000 and 126,456 of 160,000).
- `node scripts/release.mjs --check` accepts this fragment.
- The new tests were run before the code and 11 of them failed; all pass after it.
- `node scripts/coverage-report.mjs --tools docs/tools.md` still prints 17 gated rows, 17 covered.
