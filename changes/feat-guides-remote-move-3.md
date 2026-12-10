# Hand-written guides read at run time: two more guides moved (part 3)

## Changelog

`estar` and `vale_creche` move to `guides/guides.json`
([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)), same answers; with remote reading off they answer
like the guides of parts 1 and 2. `defesa_civil` stays in the package: it gives the Defesa Civil emergency number
(199), and the commit-time test now keeps any guide naming 199 out of the file. `docs/privacy.md` lists every fixed
file read from `raw.githubusercontent.com`, the pinned guides file included.

## Goal

Free package bytes for new guides under the 252,000-byte cap.

## Changes

Two blocks moved by the committed generator, stubs keep title and routing, pin updated, privacy text fixed.

## Out of scope

The remaining non-risk guides, from `ouvidoria` on (next parts).

## Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 0 differ.
