# SPEC: v0.95.0 Administrative offices as `city_facilities_search` types

Approved: Enzo 2026-12-08 (OpenBot card curitibai-specs-2026-12-08, "Aprovar com essas escolhas"; Enzo's choices: PM and Bombeiros in `city_facilities_search`, 19 ICS included as `ics`, 24 left out, 42 left out, `tribunal` becomes a type; versions: next free minor on main at implementation time)
**This change publishes nothing**: no workflow run, no tag, no merge. It is based on v0.93.0 (PR 132, merged as e91f669). 0.94.0 is an open pull request (#133, description slimming) on another branch; whichever merges second must merge the other's `CHANGELOG.md`, `SPEC.md` and version files.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Cover more city services with no new tool, host or parser ([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)):
each unused layer of IPPUC's Equipamentos Urbanos service that is a city service becomes one more `type` of
`city_facilities_search`, read with the existing query, contact allowlists, name-line filters, cache and host gate.
This is the first batch of a plan of several (the spec's batches numbered 0.93.0 to 0.98.0, renumbered because those
numbers were taken); only this batch is in this version.

## Changes

1. Seven types in `src/sources/geocuritiba.ts`, one per layer, each with the person-in-charge line filter
   (`HIDE_PERSON`) and a note that says what the layer publishes and what it does not:

   | type | layer | records | options besides the filter |
   |---|---|---|---|
   | `prefeitura` | 12 | 1 | |
   | `secretaria municipal` | 13 | 17 | `wrapLines` |
   | `autarquia municipal` | 16 | 4 | |
   | `empresa municipal` | 18 | 4 | |
   | `procuradoria geral do municipio` | 22 | 1 | |
   | `arquivo publico` | 23 | 1 | `wrapLines` |
   | `conselho municipal de educacao` | 82 | 1 | |

   No bare `secretaria` or `nucleo` alias.
2. **No description changes.** `type` is a free string; the `type` description keeps its "e.g." list. The descriptions
   sum stays 9,595 of `MAX_DESCRIPTIONS_SUM` 9,600 (`test/contracts.test.ts`), name + description + `inputSchema` 36,228
   of 50,000, the whole list 116,786 of 160,000. No ceiling is raised.
3. **Left out** (decided in the spec): layers 17, 20, 26 and 27 (duplicates, contracted bodies, no public service) and 24
   (Enzo). Layer 19 (`ics`, approved) is for a later batch: the spec gives it no batch, aliases or note.
4. Version 0.95.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.95.0; `docs/tools.md`,
   `docs/sources.md`, the README City row and `docs/roadmap-1.0.md`. ADR 0005 does not change.

## Out of scope

Layers 12 to 27 other than the seven; every other batch of the plan (the social, culture, economy, justice and
environment layers, `tribunal`, the registry line filter, `policia militar` and `corpo de bombeiros`); a new tool or
host; any change to a description or a ceiling.

## Check

- `scripts/verify` exit 0.
- Each new type and alias resolves to its layer; no type points at 17, 20, 24, 26 or 27; the filter and `wrapLines`
  flags are pinned; a synthetic answer per type keeps an address, hours and a landline and drops a mobile, a non-city
  e-mail and a named person; the nameLines pin lists the seven.
- Live, once per type through the built server (the host gate spaces the calls): every answer `ok`, records 1, 17, 4, 4,
  1, 1 and 1, no hidden-line marker unexplained, no person's name, mobile or non-city e-mail.
- On a rebuilt `dist` over stdio: descriptions sum, name + description + `inputSchema` and the whole list equal main's;
  103 types.
