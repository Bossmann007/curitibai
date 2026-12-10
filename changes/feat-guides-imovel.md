# PROCEC guides for 14 Imóvel e Construção services

## Changelog

`city_service_guide` gets 12 hand-written guides for 15 Carta services (14 of Imóvel e Construção, one of Obras e
Urbanismo) that were reached only by the generated guide (owner's request of 2026-12-10; hand-written guides win, ADR
0012). Each is written from the public detail of its PROCEC subject (procec.curitiba.pr.gov.br, read 2026-12-10) and
links that subject for the citizen to open. No network call is added.

- `src/tools/cityServiceGuide.ts`: `procecGuide` takes the reading date (default 2026-12-09) and `imovelGuide`
  passes 2026-12-10; new guides `correcao_cadastro`, `indicacao_fiscal`, `recurso_cmu`, `guia_amarela_drenagem`,
  `copia_drenagem`, `canalizacao`, `cerca_energizada`, `cosedi_autuacao`, `itbi_volta_centro`, `capc_intervencao`,
  `capc_publicidade`, `parecer_smu`; no payment step (no subject names a fee); send only on confirmation.
- `scripts/coverage-report.mjs` mirrors the new words; `test/fixtures/tool-contracts.json` regenerated.
- `docs/tools.md`, `docs/sources.md` (codes, Carta mapping, skipped services with reasons), README.

## Goal

A citizen asking how to correct a lot's record, appeal a Consulta Amarela, license an electric fence or work on a
heritage building gets the real PROCEC subject and the documents its page asks for, instead of the generic steps.

## Changes

1. Twelve guides for 15 Carta services, each from the public detail of its PROCEC subject; login, fill-in, send and
   follow-up are consent steps, send only on confirmation; a subject found by the service's name says so.
2. `procecGuide` takes the reading date; `scripts/coverage-report.mjs`, the tool contract snapshot, `docs/tools.md`,
   `docs/sources.md` and README.

## Out of scope

Alvará de obra, CVCO and the other `servicodigital` services (robots.txt `Disallow: /`), the Consulta Informativa de
Lote site (403), network calls by the server and the screens after the PROCEC login.

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <copy>`: Imóvel e Construção generated guides go
from 86 to 72, Obras e Urbanismo from 8 to 7; no other category changes.
