# PROCEC guides for Imóvel e Construção, second batch: rainwater connection, De Volta ao Centro ISS, CAPC

## Changelog

`city_service_guide` gets four hand-written guides that replace the generated guide for four services of the Carta
category Imóvel e Construção (local copy), each written from the public detail of its PROCEC subject read on 2026-12-10
([ADR 0012](docs/adr/0012-generated-carta-guides.md): a hand-written guide wins). No network call is added and nothing
is sent to the Prefeitura.

- `ligacao_pluvial` (7041) and `iss_autonomos_volta_centro` (7765): their subjects list no documents, so the guides
  say so and ask for none.
- `capc_cpv` (7534) and `capc_potencial` (7576, found by the service's name): CAPC review of a CPV and of the
  constructive potential of a heritage building, with the documents their subjects list.
- `scripts/coverage-report.mjs` mirrors the new words; `test/fixtures/tool-contracts.json` regenerated; eval questions q263 to q266.
- `docs/tools.md`, `docs/sources.md`, README.

## Goal

A citizen asking how to connect the lot's rainwater to the storm drain network (galeria de águas pluviais), how a self-employed worker gets the De Volta
ao Centro exemption, or how to appeal a heritage building's CPV gets the real PROCEC subject instead of generic steps.

## Changes

1. Four `imovelGuide` entries after `parecer_smu`, each linking its PROCEC subject; login, fill-in, send and
   follow-up are consent steps, send only on confirmation, no payment step.
2. `scripts/coverage-report.mjs`, the tool contract snapshot, `docs/tools.md`, `docs/sources.md` and README.

## Out of scope

IPTU 2ª via, certidões and alvará de obra are not in this Carta category or are on `servicodigital` (robots.txt
`Disallow: /`); the two IPTU De Volta ao Centro services still route to the `iptu` guide; event, subsidy and developer
services.

## Check

`scripts/verify`; `node scripts/coverage-report.mjs --carta <copy>`: Imóvel e Construção generated guides go from 72
to 68.
