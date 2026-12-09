# SPEC: v0.125.0 Itibus guide: named sources for the no-login claim, tool title

Asked by the Change Reviewer's two non-blocking notes on merged PR 155 (0.120.0). **This change publishes nothing**: no
workflow run, no tag, no merge. Text only; no new behaviour.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

The ItiBus guide says the live page shows buses with no login. Its two sources are now named where that is said, so the
claim can be traced. The tool title matches what the tool covers, and a code comment PR 155 added is removed (no comments
in code).

## Changes

1. The no-login statement names its two sources: the ItiBus page itself and the 2024 third-party post (tabnews.com.br,
   nigro). Neither was read by this project. In the `itibus` guide's `note` (`src/tools/cityServiceGuide.ts`),
   `docs/adr/0015-realtime-buses-guide-to-itibus.md`, `docs/sources.md` and `docs/tools.md`.
2. `city_service_guide` title (`src/tools/cityServiceGuide.ts`): "Guide to a Curitiba service (steps and official links)".
   The description is unchanged.
3. The code comment in the `itibus` entry (`src/tools/cityServiceGuide.ts`) is removed.
4. Version 0.125.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.125.0.

## Out of scope

Any change to the guide's steps, links, consent text or tool description; the Curitiba App's visitor mode (not verified);
the Bem Paraná article, which is about the app and not about ItiBus.

## Check

- `scripts/verify` exit 0, with the tools/list byte ceilings of issue 127 still passing (smoke test).
- `test/cityServiceGuide.test.ts` and the other tests that assert the guide's text pass unchanged or with the new text.
