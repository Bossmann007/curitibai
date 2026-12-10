# Hand-written guides read at run time: the tool reads the pinned file; three guides moved (part 1)

## Changelog

`city_service_guide` reads `guides/guides.json` at this version's release tag on every guide call
([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)); `agenda_online`, `creche` and `emprega_curitiba`
live there now, same answers. Remote reading off or file unavailable: those three give the generated guide of their
one Carta service, or an error; every other guide, risk guides included, stays in the package and works offline.

## Goal

Free package bytes for new guides under the 252,000-byte cap.

## Changes

Stubs (title and routing) in `GUIDES`, the loader wired in, stricter text check, frozen guides, tests served from disk.

## Out of scope

The other non-risk guides (next parts).

## Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 1454 calls, 0 differ.
