# Hand-written guides read at run time: two more guides moved (part 4)

## Changelog

`ouvidoria` and `itibus` move to `guides/guides.json`
([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)), same answers; with remote reading off they answer
like the guides of parts 1 to 3. Exported URL and date constants that no code or test used any more are removed from
`src/tools/cityServiceGuide.ts`.

## Goal

Free package bytes for new guides under the 252,000-byte cap.

## Changes

Two guides moved by the committed generator, stubs keep title and routing, pin updated, unused constants removed.

## Out of scope

The remaining non-risk guides, from `legisladoc` on (next parts).

## Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 0 differ.
