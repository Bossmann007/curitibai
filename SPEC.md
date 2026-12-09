# SPEC: v0.100.0 Regional núcleos and district offices as `city_facilities_search` types

Approved: Enzo 2026-12-08 (OpenBot card curitibai-specs-2026-12-08, "Aprovar com essas escolhas"; Enzo's choices: PM and Bombeiros in `city_facilities_search`, 19 ICS included as `ics`, 24 left out, 42 left out, `tribunal` becomes a type; versions: next free minor on main at implementation time)
**This change publishes nothing**: no workflow run, no tag, no merge. It is based on main at 99a2d6f (0.98.1). 0.99.0 is taken by the open `school_ideb` pull request (PR 139); renumber at merge if needed.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Cover more city services with no new tool, host or parser ([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)):
each unused layer of IPPUC's Equipamentos Urbanos service that is a city service becomes one more `type` of
`city_facilities_search`, read with the existing query, contact allowlists, name-line filters, cache and host gate.
This is the second batch of a plan of several (the spec's rows labelled 0.94.0, renumbered because that number was
taken); the first batch is in 0.95.0 (PR 134). Only this batch is in this version.

## Changes

1. Six types in `src/sources/geocuritiba.ts`, one per layer, each with a note that says what the layer publishes and
   what it does not (the spec's "Notes per type"):

   | type | layer | records | aliases | options |
   |---|---|---|---|---|
   | `nucleo regional do urbanismo` | 25 | 9 | `nucleos regionais do urbanismo`, `nucleo do urbanismo`, `plantao tecnico do urbanismo` | `HIDE_PERSON` |
   | `nucleo regional da fas` | 32 | 10 | `nucleos regionais da fas`, `nucleo regional da fundacao de acao social`, `nucleos regionais da fundacao de acao social` | `HIDE_SHELTER` |
   | `nucleo regional de arte e cultura` | 49 | 10 | `nucleos regionais de arte e cultura`, `nucleo regional de cultura`, `nucleos regionais de cultura` | `HIDE_PERSON` |
   | `nucleo regional da educacao` | 77 | 10 | `nucleos regionais da educacao`, `nucleo regional de educacao municipal` | `HIDE_PERSON` |
   | `nucleo regional do meio ambiente` | 111 | 5 | `nucleos regionais do meio ambiente` | `HIDE_PERSON` |
   | `distrito sanitario` | 128 | 10 | `distritos sanitarios` | `HIDE_PERSON` |

   No bare `nucleo` alias and no `nre` alias (the Paraná state Núcleo Regional de Educação is another body). Layer 24
   (Núcleo Regional de Planejamento, Finanças e Orçamento) stays out (Enzo). The `label` of each type is the layer's
   own name read from its metadata.
2. **No filter change.** `src/sources/nameFilter.ts`, `PERSON_LOCAL` and every filter function are untouched; the
   types use the existing options only. A needed filter change would go to the Security Reviewer.
3. **No description changes.** `type` is a free string; the `type` description keeps its "e.g." list. The descriptions
   sum stays 8,886 of `MAX_DESCRIPTIONS_SUM` 9,600 (`test/contracts.test.ts`), name + description + `inputSchema`
   36,416 of 50,000, the whole list 121,656 of 160,000. No ceiling is raised; `MAX_PACKED_BYTES` stays 252,000.
4. Version 0.100.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.100.0; `docs/tools.md`,
   `docs/sources.md`, the README City row and `docs/roadmap-1.0.md`. ADR 0005 does not change.

## Out of scope

Layers 12 to 128 other than the six (and the seven of 0.95.0); layer 24; every other batch of the plan (social,
culture, economy, justice and environment layers, `tribunal`, the registry line filter, `policia militar`,
`corpo de bombeiros`, `ics`); a new tool or host; any change to a description, a ceiling or a filter.

## Check

- `scripts/verify` exit 0.
- Each new type and alias resolves to its layer; a bare `nucleo`, `nre` and the state's `nucleo regional de educacao`
  stay unresolved; no type points at 24, 42, 43, 45, 46 or 164; the person filter and the FAS shelter flag are pinned
  and tested (`HIDE_SHELTER` on layer 32); a synthetic answer per person-filter type (five)
  keeps an address, hours and a landline and drops a mobile, a non-city e-mail and a named person, and the FAS núcleo's
  drops the mobile and the non-city e-mail and hides a shelter line; the nameLines pin lists the five person types; "list types" returns
  109 types.
- Citizen eval q153 ("Qual o horário do Núcleo Regional do Urbanismo?").
- Live, once per type through the built server (the host gate spaces the calls): every answer `ok`, records 9, 10, 10,
  10, 5 and 10, no hidden-line marker, no person's name, mobile or non-city e-mail.
- On a rebuilt `dist` over stdio: descriptions sum, name + description + `inputSchema` and the whole list equal main's
  (0 bytes); 109 types.
