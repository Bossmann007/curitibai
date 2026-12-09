# SPEC: v0.104.0 Person-in-charge lines hidden on four `city_facilities_search` types of 0.103.0

Asked by the Security Reviewer (G1 on 0.103.0, defense in depth). **This change publishes nothing**: no workflow run, no
tag, no merge. It is based on the 0.103.0 pull request (PR 142, 96a4079), which is not merged yet; 0.101.0 is taken by
the `school_ideb` pull request and 0.102.0 by the `fuel_prices` work; renumber at merge if needed.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

Layers 31 (`fas`), 35 (`unidade de atendimento social`) and 41 (`centro dia`) hid only shelter lines, and layer 65
(`biblioteca especializada`) hid no line. None of the six live layers carries a person's name in charge today, but a
later edit by IPPUC could: these four types must hide such a line too.

## Changes

1. `src/sources/geocuritiba.ts`, two presets built from existing functions only:
   - `HIDE_SHELTER_PERSON` (31, 35, 41): a line is hidden when `isShelterLine` or `isPersonInChargeLine` flags it, with
     `nameLines: "person"` (label and split-name rules) and `shelter: true` (record skip, shelter e-mails dropped). One
     marker, `HIDDEN_SHELTER_OR_PERSON_LINE`, names both reasons. `social()` and the other social types are unchanged.
   - `HIDE_PERSON_KEEP_DESK` (65): `HIDE_PERSON`, with "Atendimento Secretaria:" rewritten to "Atendimento:" before
     `isPersonInChargeLine` when nothing or hours starting with a digit (a dash before it allowed) follow the colon, so the secretariat hours stay. With the
     accent ("Secretária") it is the role and stays hidden; a name after the colon or on the next line is hidden.
2. **No filter function changes**: `src/sources/nameFilter.ts`, `isPersonInChargeLine`, `isShelterLine` and
   `PERSON_LOCAL` are untouched. Requirement 4 ("reuse `isPersonInChargeLine` / `HIDE_PERSON`, add no new filter") and
   requirement 2 ("65 keeps 'Atendimento Secretaria:' and its hours") cannot both hold literally, because the
   `secretaria:` rule of `isPersonInChargeLine` is what hides that label. The carve-out is local to layer 65, so no other
   type's person rule is relaxed.
3. No description changes; descriptions sum 8,886 of 9,600, name + description + `inputSchema` 36,416 of 50,000, whole
   list 121,656 of 160,000; packed 195,374 of 252,000. No ceiling is raised.
4. Version 0.104.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.104.0; `docs/tools.md` and
   `docs/sources.md`.

## Out of scope

"Contato: <name>, [masked]" passing the person filter on 48, 66 and every other person-filter type (old behaviour); the
same shape on `cras`, `nucleo regional da fas`, the v0.52.0 social types and `auditorio`, which are not changed here.

## Check

- `scripts/verify` exit 0 (its tag check needs `v0.103.0`, which exists only after PR 142 is merged and tagged).
- On 31, 35, 41 and 65: "Responsável: <name>", "Coordenadora <name>" and "Coordenadora: <name>" are hidden; hours and a
  landline stay; 65 keeps "Atendimento Secretaria:" and its hours and hides "Secretaria: <name>", "Atendimento
  Secretária: <name>", "Atendimento Secretaria: <name>", a name on the line after the label and a name after a dash; the social types still
  skip a shelter record.
- The six layers as read for 0.103.0, through the new filters: the same hours as 0.103.0, no marker.
- Citizen eval unchanged: 150 of 154.
