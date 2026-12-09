# SPEC: v0.107.0 The layer 65 desk label is kept only before hours

Asked by the Security Reviewer (F1 and F2 on 0.104.0). **This change publishes nothing**: no workflow run, no tag, no
merge. It is merged with main at c36dc30 (0.106.0: `school_ideb` is 0.105.0, `fuel_prices` 0.106.0; PR 143 is 0.104.0).

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`. Source: section 3.2 of the
approved batch spec (`SPEC-new-tools-batch.md`, 2026-12-09), with section 5 decision 4 and its evidence.

## Goal

On layer 65 (`biblioteca especializada`), "Atendimento Secretaria:" is read as a service-desk label so its hours stay.
Since 0.104.0 one digit after the colon was enough, so a name after the hours was shown. Keep the label only when the
rest is hours and nothing else (fail closed).

## Changes

1. `src/sources/geocuritiba.ts`, `HIDE_PERSON_KEEP_DESK` only: the label is rewritten to "Atendimento:" before
   `isPersonInChargeLine` only when everything after its colon, to the end of the text read, starts with a digit (a dash
   before it allowed) and splits (on spaces and `,.;:–-`) into words that are each a day number or time (`\d+`, `\d+ª`,
   `\d+h\d*`) or one of "às", "as", "à", "a", "e", "das", "de", "feira". Whole words, not a letter class: a name spelled
   only with those letters ("Edda") is not hours. Otherwise the line reaches `isPersonInChargeLine` unchanged.
2. **No filter function changes**: `src/sources/nameFilter.ts`, `isPersonInChargeLine`, `isShelterLine` and
   `PERSON_LOCAL` are untouched; no other type changes.
3. No description changes; descriptions sum 8,886 of 9,600, name + description + `inputSchema` 36,416 of 50,000, whole
   list 121,656 of 160,000; packed 195,547 of 252,000. No ceiling is raised.
4. Version 0.107.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.107.0; `docs/sources.md` states
   what the label check does and its known per-line limit. No citizen eval question is added.

## Out of scope

The person filter's general per-line limit (a name alone on its own line, after hours lines, when another line was
already hidden), weekday-first hours after the label (fail closed to one marker), "Contato: <name>, [masked]", and every
other type.

## Check

- `scripts/verify` exit 0.
- Hidden on layer 65: "Atendimento Secretaria: 9h Fulana de Tal", ": 9h às 12h - Fulana", ": 9h às 12h com a Fulana",
  ": 2ª a 6ª feira Fulana" (each shown on 0.104.0), and the name shapes of 0.104.0.
- Kept: ": 9h", ": 9h às 12h", ": 8h30 às 12h e das 13h às 17h", ": - 9h", ":-9h", a label alone then "-2ª a 6ª feira,
  das 14h às 18h", ": 2ª a 6ª, 9h às 18h", ": 2ª a 6ª feira, 9h às 18h".
- The known per-line limit is pinned by a test; layer 65 as read for 0.103.0 gives the same hours.
