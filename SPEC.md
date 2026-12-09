# SPEC: v0.124.0 ISS guide: the service provider's DAM and its payment, through the official channel

Backlog item 11 of issue 128 (owner accepted the whole backlog): a guide for how a service provider in Curitiba gets the
ISS payment slip and pays it, by PIX where the official channel offers it. **This change publishes nothing**: no workflow
run, no tag, no merge. Versions 0.121.0 to 0.123.0 are other threads' work on the same backlog; this one is 0.124.0 and is
merged with main at 1a08b97 (0.121.0, the Receita own rate, PR 156) and keeps 0.124.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

A provider who asks how to issue and pay the ISS gets the official steps: the Prefeitura's quick guide to the "Emissão
DAM's" tab, the ISS Curitiba login page, which DAM to pick and what to fill in, and the shared PAY step. The citizen acts
and pays ([ADR 0010](docs/adr/0010-service-guides-consent-at-every-step.md)); the assistant never types a login, an
Inscrição Municipal, a CNPJ or CPF, card or bank data or a PIX code. CuritibAI makes no network call.

## Changes

1. `city_service_guide` `service` `iss` (`src/tools/cityServiceGuide.ts`), a new entry right after `iptu` and nowhere
   else in the map. A new service, not iptu extended ([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)): another
   system (ISS Curitiba), its own usuário and senha, other fields. 31 tools, unchanged. Steps: the usual first step; the
   quick-guide PDF (`mid.curitiba.pr.gov.br/2025/00461106.pdf`); the ISS Curitiba page; its own login (not e-Cidadão);
   the DAM type and period; issue the DAM (pay only one issued there, never one received by message); the shared `PAY`.
   Links are checked by `allowedUrl` (the scam-link guard of this file: https, official hosts only).
2. **PIX is not confirmed.** No Prefeitura page read says the DAM carries a PIX code; the only mention is the Curitiba App's
   store release note of 2024. The guide says "if the DAM or the app offers PIX", and its `note` says what was not verified
   ([docs/sources.md](docs/sources.md), ISS guide). The `www.curitiba.pr.gov.br` service pages answered 403 and were not
   read; ISS fixo, parcelamento and issuing the NFS-e are out of scope and said so.
3. Carta words `["iss", "dam"]`, narrow on purpose: the Carta has other ISS titles (FAQ, acesso ao sistema, sem inscrição)
   that must not route here. `scripts/coverage-report.mjs` `GUIDE_TERMS` gets `iss`; coverage counts unchanged (17 of 17 gated).
4. `docs/tools.md` and README rows; `docs/sources.md` lists what was read and what was not.
5. Citizen eval q160, q161 answer with the guide.
6. Version 0.124.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.124.0.

## Out of scope

Any call to ISS Curitiba or the Prefeitura's site, a due date, rate or discount, ISS fixo, parcelamento, the NFS-e
emission (national portal), a PIX code or a link to the Curitiba App store page, a change to the tool description.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke: 38,186 of 50,000 and 126,456 of 160,000).
- The new tests were run before the code and 11 of them failed; all pass after it (tests and code are in one commit).
- `node scripts/coverage-report.mjs --tools docs/tools.md` still prints 17 gated rows, 17 covered.
