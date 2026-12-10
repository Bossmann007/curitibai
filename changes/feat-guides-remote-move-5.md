# Hand-written guides read at run time: two more guides moved (part 5)

## Changelog

`legisladoc` and `ipardes` move to `guides/guides.json`
([ADR 0019](docs/adr/0019-hand-written-guides-read-at-run-time.md)), same answers; with remote reading off they answer
like the guides of parts 1 to 4. Exported URL and date constants that only these two guides used are removed from
`src/tools/cityServiceGuide.ts`.

## Goal

Free package bytes for new guides under the 252,000-byte cap.

## Changes

Two guides moved by the committed generator, stubs keep title and routing, pin updated, unused constants removed.

## Out of scope

The guides built by the `procecGuide` factory, from `alvara_pj` on: moving them needs that factory in
`guides/source.mjs` too (next part).

## Check

`scripts/guide-parity.mjs` against `main` 0de754f on the operator's Carta copy: 1454 calls, 0 differ. Pack: 247,578 to
245,570 (-2,008).
