# PROCEC guides for 12 Alvarás e Licenças services

## Changelog

`city_service_guide` gets 9 hand-written guides for 12 services of the Carta category Alvarás e Licenças that were
reached only by the generated guide (owner's request of 2026-12-09; hand-written guides win, ADR 0012). Each is written
from the public detail of its PROCEC subject (procec.curitiba.pr.gov.br, read 2026-12-09) and links that subject for
the citizen to open. No network call is added. 31 tools.

- `src/tools/cityServiceGuide.ts`: `procecGuide` builds `alvara_pj`, `alvara_autonomo`, `taxas_alvara`, `calcada`,
  `mesas_cadeiras`, `remanso`, `bloqueio_parcial`, `guarita`, `comercio_ambulante`: open the PROCEC subject
  (`/Home/Index/<code>`), e-Cidadão login, fill in and attach (the page's documents, summarized), send only on
  confirmation, follow up in PROCEC; a payment step only where the page names a fee, no amount, with its own
  consent (PIX only if the guia has it). A subject found by the Carta service's name says so in its open step. `checked_at`
  2026-12-09; the note says the screens after login were not seen and when a service was matched by name. `notFor`:
  `galerias` (Plano Massa), `transferencia` (ambulante).
- `scripts/coverage-report.mjs` mirrors the new words; `test/fixtures/tool-contracts.json` regenerated. tools/list:
  38,312 of 50,000 bytes and 126,834 of 160,000 (smoke test).
- `docs/tools.md`, `docs/sources.md` (codes, Carta mapping, deferred and skipped services with reasons), README.

## Goal

A citizen asking how to get a business licence, a sidewalk licence or a street vendor authorization gets the real
PROCEC subject to open and the documents its page asks for, instead of the generic steps of the generated guide.

## Changes

1. Nine guides for 12 Carta services, each from the public detail of its PROCEC subject; login, fill-in, send and
   follow-up are consent steps, send only on confirmation; a payment step only where the page names a fee.
2. `scripts/coverage-report.mjs`, the tool contract snapshot, `docs/tools.md`, `docs/sources.md` and README.

## Out of scope

Network calls by the server, the screens after the PROCEC login, fee amounts, services whose pages are blocked or
unreadable, and ten services read but deferred by the 400-line PR limit (docs/sources.md).

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <copy>`: Alvarás e Licenças generated guides go from
65 to 53, no other category changes.
