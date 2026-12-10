# 0019. Hand-written guides leave the npm package and are read at run time from one pinned file

Status: Accepted (Enzo, 2026-12-10: the move; this text not reviewed by Enzo). Amends
[ADR 0012](0012-generated-carta-guides.md) and the no-network-call promise of `city_service_guide` (PR #162).
Amended 2026-12-10 ("termina todas as guias", Enzo; this amendment not reviewed by Enzo): new non-risk guides keep no
stub in the package (section "File-only guides").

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
- Whole file or nothing: over 1 MB, hash, strict zod schema, a stub id missing (or, since the amendment, another id that
  is a package id), a first step that is
  not the standard one, a link step without consent or a link not in its `allowedUrl` form refuse it. Then the
  generated guide answers and says the hand-written guide is unavailable; never part of a guide.
- Stays in the package, offline and with `CURITIBAI_REMOTE_DATA` off: every guide whose first step is an emergency step
  (`riskFirstStep`), every guide naming an emergency channel (190, 192, 193, 188, 180, 153, Disque 100, SAMU, CVV: a
  test on the file), and the id, title and Carta routing of every guide with a `service` id (a stub per guide in
  `GUIDES`, about 3.5 KB gzipped for 61 guides; ids and titles alone 2.6 KB), so routing never waits on the network.
  Guides added after the amendment below keep no stub.

## File-only guides (amendment, 2026-12-10)

Measured on v0.128.0 (244,319 packed bytes, `tools/list` 131,989 of 160,000) by adding N stub entries built from real
Carta titles: each stub costs about 37 packed bytes and about 105 bytes of `tools/list` (its id sits in the input enum,
the output enum and `available_guides`). With 4,000 bytes kept spare about 99 more stubs fit the pack; `scripts/smoke.mjs`
fails near 266 whatever the pack does. After PR #189 `main` packs 247,578: about 11 stubs fit with that spare, 119 with none. About 640 services have only the generated guide, so a stub per guide cannot
finish them.

- A non-risk guide added from now on lives only in `guides/guides.json`: its id, title and Carta routing (`carta`,
  `notFor`, `needs`) too. The package holds nothing for it, so it costs 0 packed bytes and 0 bytes of `tools/list`
  (measured: 350 such guides, pack and `tools/list` unchanged).
- It is reached only through `carta_id`: never a `service` value, never in `available_guides`. `data.service` is its id
  (the output schema takes an id pattern beside the enum).
- Order: the package routing (`handWrittenFor`, every bundled guide and stub) runs first and does not wait for the file;
  only when no package guide routes the title are the file-only guides tried, ids sorted. A risk guide is bundled, so it
  always answers offline and a file guide can never take its title.
- File unavailable (remote reading off, network, refused file): the generated guide answers, as if there were no such
  guide. No "unavailable" notice is possible: without the file the server cannot know a guide existed. The two paths
  differ with the file unavailable: a stub (`service: <id>`, or a `carta_id` its package routing matches) refuses
  `open_step`, never offering a step of another guide under that id; a `carta_id` no package guide routes gives the
  generated guide, `open_step` included.
- The 61 guides with a `service` id keep their stub (id, title, routing) as above: those ids are a shipped contract,
  and `service: <id>` with the file unavailable needs the package routing to find the generated guide.
- Load check, whole file or nothing: every stub id present; any other id must not be a package id or `carta`; no Carta
  query may fold to zero words (it would route every title; `titleRoutesTo` also skips such a query); every `notFor`
  and `needs.words` entry must be one folded word (`titleRoutesTo` compares them as written, so "Saúde" or "multa
  transito" would never match and the coverage report, which folds them, would disagree with the tool). The
  emergency-channel test reads every guide of the file, title and routing words included.
- Open, Enzo decides: with `open_step` the guide is chosen again; if the file became unavailable (or available) between
  the two calls, the step of that number of the other complete guide for the same service is offered. Not refused: a
  refusal would also stop every generated guide's `open_step` while the file is missing (a build between releases).
  The consent prompt names the guide (`guia "<title>"` or the generated guide), the host and that step's consent
  text, and the answer's `data.service` says which guide; nothing opens without that approval. A narrower option:
  keep a file that validated once for the life of the process (the pin is fixed per version), which removes the
  available-to-unavailable direction only.
- Waiting: the package routing never waits on the network; a `carta_id` call that no package guide routes waits for the
  file (up to 3 s, a failure remembered 60 s) before the generated guide answers.
- Contract: `data.service` accepts an id pattern beside the enum, a widening of the published output schema
  (`test/fixtures/tool-contracts.json`).
- The file cap stays 1 MB (`GUIDES_MAX_BYTES`): at about 3 KB per guide (the 10 moved guides average 3.3 KB) it holds
  about 320 guides. Finishing all 769 needs shorter guides or a decision on that cap; it is not raised here. A test
  fails when the committed file passes 90% of the cap, before the whole file would be refused.

## Threats

| Who could change the served file | Stopped by |
|---|---|
| A workflow token writing the `data` branch | the path is a release tag, and the hash pin |
| Someone with push rights moving a tag | the hash pin: a mismatch is missing data |
| A PR that edits `guides.json` by hand | the drift test (file equals generator output) in `scripts/verify` |
| A network attacker | https, `fetchText` allowlist, same host and path on redirect, the pin (of the decoded UTF-8 text) |
| A reviewed file with a bad guide | the load checks above, before any guide is used |
| A file guide routing a title a package guide (or a risk guide) routes | package routing runs first; a file guide is tried only when none matches |
| A file id that shadows a package id or `carta` | the load check refuses the whole file |
| A file guide with an empty Carta query, catching every `carta_id` | the load check refuses the whole file; the routing skips an empty query |
| A changed routing rule in the file (file-only guides) | the hash pin now covers routing too; served routing equals reviewed |

## Consequences

- PR 1: loader, checks, empty file, no request. Then parts: each moves a block of guides, with parity; the first wires
  the tool and the fallback (the file is requested on every guide call, `optional` on the shared host gate).
- `city_service_guide` then asks `raw.githubusercontent.com` once an hour at most (the published-data cache).
- A build from `main` between releases finds the last tag's file, a hash mismatch: generated guides until the release.
- Every guide PR regenerates the file and the pin, the same "merge main, regenerate" step as the tool contracts.
- Undo: put the guides back in `src/tools/cityServiceGuide.ts`; the pinned file stays readable by older versions.
- File-only guides: undo by giving each a stub (or moving it back); older versions read their own tag's file, so a
  newer file with file-only guides never reaches them.
