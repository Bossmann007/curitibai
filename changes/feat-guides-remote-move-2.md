# Hand-written guides read at run time: three more guides moved (part 2)

## Changelog

`frequencia_escolar`, `detran` and `le_digital` move to `guides/guides.json`
([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)), same answers; with remote reading off they answer
like the guides of part 1. `docs/privacy.md` now names the guides file fetch of `city_service_guide`.

## Goal

Free package bytes for new guides under the 252,000-byte cap.

## Changes

Three blocks moved by the committed generator, stubs keep title and routing, pin updated, privacy text fixed.

## Out of scope

The remaining non-risk guides, from `estar` on (next parts).

## Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 0 differ.
