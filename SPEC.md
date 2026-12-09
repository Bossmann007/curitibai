# SPEC: v0.130.0 PROCEC guides for 12 Alvarás e Licenças services

Asked by the owner on 2026-12-09: hand-written guides for services of the Carta category Alvarás e Licenças reached
only by the generated guide, every step backed by an official source. **This change publishes nothing**: no workflow
run, no tag, no merge. It builds on main at 1a08b97 (0.121.0); the owner set 0.130.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Changes

1. `city_service_guide` gets 9 hand-written guides (`alvara_pj`, `alvara_autonomo`, `taxas_alvara`, `calcada`,
   `mesas_cadeiras`, `remanso`, `bloqueio_parcial`, `guarita`, `comercio_ambulante`) for 12 Carta services, each from
   the public detail of its PROCEC subject (read 2026-12-09) and linking it; they win over generated guides
   ([ADR 0012](docs/adr/0012-generated-carta-guides.md)). Login, fill-in and send are consent steps; send only on
   confirmation; a payment step only where the page names a fee, with no amount.
2. `scripts/coverage-report.mjs`, the tool contract snapshot, `docs/tools.md`, `docs/sources.md`, README, CHANGELOG and
   version 0.130.0 (`package.json`, `package-lock.json`, `server.json`).

## Out of scope

Network calls by the server, the screens after the PROCEC login, fee amounts, services whose pages are blocked or
unreadable, and guides read but deferred by the 400-line PR limit (docs/sources.md).

## Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <copy>`: Alvarás e Licenças generated guides go from
65 to 53, no other category changes.
