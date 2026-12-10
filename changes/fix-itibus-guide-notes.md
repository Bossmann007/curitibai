# ItiBus guide: no-login claim from a direct check, tool title

## Changelog

Text-only follow-up to PR 155, from the Change Reviewer's notes. No new behaviour, no network call, 31 tools.

- The statement that the ItiBus page shows live buses with no login is no longer sourced to two sources. Its source is a
  direct browser check on 2026-12-09: the page loads as "URBS - ItiBus 5" with a map, no password field and the
  Urbs.Onibus.js scripts (curl gets 403). Not checked: whether buses render on the map. The `itibus` guide's `note` and
  `what`, `docs/adr/0015-realtime-buses-guide-to-itibus.md`, `docs/sources.md` and `docs/tools.md` say so.
- The 2024 tabnews post is cited only as a reader's pointer to the URBS `/mobile/itibus` URL. It does not say whether that
  page needs a login, and its "about 60 s between updates" figure is removed from the docs; it is not a source for it.
- `city_service_guide` title: "Guide to a Curitiba service (steps and official links)". The old title said "(login,
  sign-up or phone alerts)", which no longer matched the ItiBus, Vale-Creche and Ouvidoria guides. Description unchanged.
- A code comment PR 155 added to the `itibus` entry is removed.

## Goal

The ItiBus guide's no-login statement is backed by a check that was actually made, and the citation of a third-party post
says only what that post contains. The tool title matches what the tool covers.

## Changes

1. `src/tools/cityServiceGuide.ts` (`itibus`): `what` says the page opens without asking for a login; `note` and
   `licenseNote` give the 2026-12-09 browser check and say what was not checked.
2. `docs/adr/0015-realtime-buses-guide-to-itibus.md`, `docs/sources.md`, `docs/tools.md`: the same source, and the
   tabnews post as a pointer only.
3. `city_service_guide` title (`src/tools/cityServiceGuide.ts`): "Guide to a Curitiba service (steps and official links)".
   The description is unchanged.
4. The code comment in the `itibus` entry is removed.

## Out of scope

Any change to the guide's steps, links, consent text or tool description; whether buses render on the ItiBus map (not
checked); the Curitiba App's visitor mode (not verified); the Bem Paraná article, which is about the app and not ItiBus.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings still passing (smoke test).
- `test/cityServiceGuide.test.ts` passes with the new text.
