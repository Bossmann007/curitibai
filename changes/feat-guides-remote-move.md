# Hand-written guides read at run time: the tool reads the pinned file; first four guides moved (step 2, part 1)

## Changelog

`city_service_guide` now reads `guides/guides.json` from this version's release tag
([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)): `agenda_online`, `creche`, `emprega_curitiba`
and `frequencia_escolar` move there, with the same answers. With remote reading off or the file unavailable, these
four answer with the generated guide of their one Carta service (or an error); the other guides, risk guides included,
stay in the package and work offline. The file is requested on every guide call (optional on the shared host gate).

## Goal

Free package bytes so guides can keep being added under the 252,000-byte cap.

## Changes

Stubs (title and routing) in `GUIDES`, the loader wired in, stricter text check, frozen guides, tests served from disk.

## Out of scope

The other non-risk guides (next parts), `scripts/coverage-report.mjs` (routing unchanged: the stubs keep it).

## Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 1454 calls, 0 differ.
