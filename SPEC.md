# SPEC: v0.103.0 Social and culture head offices and specialised libraries as `city_facilities_search` types

Approved: Enzo 2026-12-08 (OpenBot card curitibai-specs-2026-12-08, "Aprovar com essas escolhas"; Enzo's choices: PM and Bombeiros in `city_facilities_search`, 19 ICS included as `ics`, 24 left out, 42 left out, `tribunal` becomes a type; versions: next free minor on main at implementation time)
**This change publishes nothing**: no workflow run, no tag, no merge. It is based on main at cc33470 (0.100.0). 0.101.0 is taken by the open `school_ideb` pull request (PR 139) and 0.102.0 by the `fuel_prices` work; renumber at merge if needed.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Cover more city services with no new tool, host or parser ([ADR 0005](docs/adr/0005-extend-a-tool-before-adding-one.md)):
each unused layer of IPPUC's Equipamentos Urbanos service that is a city service becomes one more `type` of
`city_facilities_search`, read with the existing query, contact allowlists, name-line filters, cache and host gate.
This is the third batch of a plan of several (the spec's rows labelled 0.95.0, renumbered because that number was
taken); the first two are in 0.95.0 (PR 134) and 0.100.0 (PR 140). Only this batch is in this version.

## Changes

1. Six types in `src/sources/geocuritiba.ts`, one per layer, each with a note that says what the layer publishes and
   what it does not (the spec's "Notes per type", corrected where the live layer differs, below):

   | type | layer | records | aliases | options |
   |---|---|---|---|---|
   | `fas` | 31 | 1 | `fundacao de acao social`, `sede da fas` | `social()` (`HIDE_SHELTER`) |
   | `unidade de atendimento social` | 35 | 1 | `unidades de atendimento social` | `social()` |
   | `centro dia` | 41 | 1 | `centros dia` | `social()` |
   | `fundacao cultural de curitiba` | 48 | 1 | `fcc`, `fundacao cultural`, `sede da fundacao cultural` | `HIDE_PERSON` |
   | `biblioteca especializada` | 65 | 10 | `bibliotecas especializadas` | none (as `auditorio`, layer 52) |
   | `biblioteca tematica` | 66 | 2 | `bibliotecas tematicas` | `HIDE_PERSON` |

   No bare `fundacao` alias; `biblioteca` stays layer 64. Layers 17, 42 and 43 stay out. The `label` of each type is
   the layer's own name read from its metadata.
2. Where the live layers (read 2026-12-09) differ from the spec:
   - The spec's `centro-dia` alias is left out: `resolveType` folds "centro-dia" to "centro dia", the id itself.
   - Layer 65: one record is marked temporarily closed (the spec said "some"); four of ten are documentation or
     research centres and two e-mails are on `ippuc.org.br` and `icac.org.br`, so the note does not say "the
     Prefeitura's"; not every record states a subject ("for most").
   - Layer 31 publishes no `telefone`; its protocolo phone is inside `hours` and masked, so the answer has no phone and
     the note says to use the e-mail or the 156.
   - Layer 41 publishes no `observacao` but sets the morning and afternoon flags: the note points at `open_periods`.
   - The spec's HIDE_PERSON false positive on layer 65 was reproduced on the live text ("Atendimento Secretaria:" and its
     hours replaced by the marker), so layer 65 keeps no line filter.
3. **No filter change.** `src/sources/nameFilter.ts`, `PERSON_LOCAL` and every filter function are untouched; the
   types use the existing presets only. The live layers held no person in charge, no mobile and no shelter address;
   person names appear only as names of public equipment (homage names of libraries and, in two address complements,
   of the building next door).
4. **No description changes.** The descriptions sum stays 8,886 of `MAX_DESCRIPTIONS_SUM` 9,600
   (`test/contracts.test.ts`), name + description + `inputSchema` 36,416 of 50,000, the whole list 121,656 of 160,000.
   No ceiling is raised; `MAX_PACKED_BYTES` stays 252,000 (packed 195,215).
5. Version 0.103.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.103.0; `docs/tools.md`,
   `docs/sources.md`, the README City row and `docs/roadmap-1.0.md`. ADR 0005 does not change.

## Out of scope

Every other batch of the plan (economy, environment, justice and registry layers, `tribunal`, the registry line filter,
`policia militar`, `corpo de bombeiros`, `ics`); layers 17, 42 and 43; a new tool or host; any change to a description,
a ceiling or a filter.

## Check

- `scripts/verify` exit 0.
- Each new type and alias resolves to its layer, and "Centro-Dia" through the folded id; bare `biblioteca` stays layer
  64; a bare `fundacao` and the left-out layers' names stay unresolved; no type points at 17, 42, 43, 45, 46 or 164;
  the filter of each type is pinned; per filter a synthetic case it must block (a shelter line, a record naming a
  shelter, a named person in charge) and one it must pass (hours, a landline, the themed libraries' session label, the
  specialised libraries' "Atendimento Secretaria:" label); "list types" returns 115 types.
- Citizen eval q154 ("Qual o horário de atendimento da sede da FAS?").
- Live, once per type through the built server (the host gate spaces the calls): records 1, 1, 1, 1, 10 and 2, no
  skipped record, no hidden-line marker, no person's name in charge, mobile or non-city e-mail.
- On a rebuilt `dist` over stdio: descriptions sum, name + description + `inputSchema` and the whole list equal main's
  (0 bytes); 115 types.
