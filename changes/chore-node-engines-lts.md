# Node.js 22.18.0 or newer: `engines` lowered from 26.13.1, CI runs three Node lines

## Changelog

Node.js: `engines` is now `>=22.18.0`; it was `>=26.13.1`. `scripts/verify` exits 0 on Node 22.18.0 (Node 22 is the oldest line still in
maintenance), 24.24.0 and 26.13.1, with the same 3167 tests. 22.18.0 is the lowest Node 22 that passes: type stripping, which
`scripts/*.mjs` and the verify smoke test need, is on by default from 22.18.0, and `tls.getCACertificates` (INEP trust list) exists from 22.15.0.
Anyone who ran the server on Node 26 sees no change. This widens the stated support in a patch release.

## Goal

People on the Node 22 or 24 LTS lines can run CuritibAI without installing Node 26, and CI proves each line instead of assuming it.

## Changes

`package.json` and `package-lock.json` (`engines`); `.github/workflows/verify.yml` (a `verify-node` matrix of 22.18.0, 24 and `.nvmrc`, and a final
`verify` job that keeps the required check name), `test/workflows.test.ts`; README, CONTRIBUTING and `docs/development.md` text. `.nvmrc` stays 26.13.1: the publish job
requires npm 11.20.0, the npm of that Node, and the nightly jobs read it. `@types/node` stays 26.6.11: `tsc` also passes with `@types/node@22`.

## Out of scope

`.nvmrc`, the publish and nightly workflows, `@types/node`, `scripts/check-pack.mjs`, `MAX_PACKED_BYTES`, any source change, Node 20 and older.

## Check

`CURITIBAI_SKIP_AUDIT=1 bash scripts/verify` exit 0 on 22.18.0, 24.24.0 and 26.13.1; on 22.13.0 it fails in `test/inepTls.test.ts`
(`getCACertificates` missing) and on 22.15.0 in the stdio smoke test (`.ts` not loadable); the three CI legs and the `verify` job are green.
