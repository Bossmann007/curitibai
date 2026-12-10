# 0019. Hand-written guides leave the npm package and are read at run time from one pinned file

Status: Accepted (Enzo, 2026-12-10: the move; this text not reviewed by Enzo). Amends
[ADR 0012](0012-generated-carta-guides.md) and the no-network-call promise of `city_service_guide` (PR #162).

## Context

The package cap is 252,000 packed bytes, not to be raised again (Enzo, 2026-11-25); main packs 250,533, each guide
adds about 440 and about 640 Carta services have only the generated guide. The 61 guides gzip to 36,274 bytes as JSON.

## Decision

- Non-risk hand-written guides move to `guides/guides.json`, written by `scripts/build-guides.mjs` from
  `guides/source.mjs` (one guide per line, ids sorted, `@generated`). The server reads the whole file in one fetch from
  one fixed URL, `https://raw.githubusercontent.com/Bossmann007/curitibai/refs/tags/v<version>/guides/guides.json`:
  never a URL per query, guide or category, so GitHub never learns which service was asked about. No new host.
- Served equals reviewed: `GUIDES_SHA256` in `src/tools/remoteGuides.ts` pins the file; a test fails when the committed
  file is not the generator's output or its hash is not the pin. The path is a release tag (`refs/tags/` so no branch
  of the same name shadows it), never the `data` branch a workflow token can write.
- Whole file or nothing: over 1 MB, hash, strict zod schema, ids not exactly the package's index, a first step that is
  not the standard one, a link step without consent or a link not in its `allowedUrl` form refuse it. Then the
  generated guide answers and says the hand-written guide is unavailable; never part of a guide.
- Stays in the package, offline and with `CURITIBAI_REMOTE_DATA` off: every guide whose first step is an emergency step
  (`riskFirstStep`), every guide naming an emergency channel (190, 192, 193, 188, 180, 153, Disque 100, SAMU, CVV: a
  test on the file), and the id, title and Carta routing of every guide (`REMOTE_GUIDE_INDEX`, about 3.5 KB gzipped for
  61 guides; ids and titles alone 2.6 KB), so routing never waits on the network.

## Threats

| Who could change the served file | Stopped by |
|---|---|
| A workflow token writing the `data` branch | the path is a release tag, and the hash pin |
| Someone with push rights moving a tag | the hash pin: a mismatch is missing data |
| A PR that edits `guides.json` by hand | the drift test (file equals generator output) in `scripts/verify` |
| A network attacker | https, `fetchText` allowlist, same host and path on redirect, the pin (of the decoded UTF-8 text) |
| A reviewed file with a bad guide | the load checks above, before any guide is used |

## Consequences

- PR 1: loader, checks, empty file, no request; the loader is not built (`tsconfig.build.json` exclude) until a module
  imports it. Then: the move, the tool wiring and fallback, `scripts/coverage-report.mjs`, proved by `guide-parity.mjs`.
- `city_service_guide` then asks `raw.githubusercontent.com` once an hour at most (the published-data cache).
- A build from `main` between releases finds the last tag's file, a hash mismatch: generated guides until the release.
- Every guide PR regenerates the file and the pin, the same "merge main, regenerate" step as the tool contracts.
- Undo: put the guides back in `src/tools/cityServiceGuide.ts`; the pinned file stays readable by older versions.
