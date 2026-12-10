# SPEC: v0.128.0

Release of 6 changes merged since 0.127.0, written by `scripts/release.mjs` from the fragments in `changes/` ([ADR 0016](docs/adr/0016-version-at-release-from-change-fragments.md)). This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Assistência Social guides, second batch: Libras, CRAM CIC, Bolsa Família, disability, migrants, older people, CREAFRO

### Goal

A citizen asking about the Central de Libras, the CRAM CIC, Bolsa Família, a person with disability whose rights were
violated, jobs for people with disability, migrants, older people's ConViver spaces or the CREAFRO gets steps backed
by official pages instead of the fixed generic steps.

### Changes

Eight guides in `src/tools/cityServiceGuide.ts`, Carta words, tests and docs.

### Out of scope

Widening the link allowlist, any network call by the server, reading `servicos.curitiba.pr.gov.br` or
`www.curitiba.pr.gov.br`; skipped services are listed in the pull request.

### Check

`scripts/verify` exit 0; `node scripts/coverage-report.mjs --carta <local copy>`: Assistência Social generated 55 → 45.

## Hand-written guides read at run time: loader, checks and pinned file (step 1 of 2)

### Goal

Keep the package under the 252,000-byte cap while guides keep being added.

### Changes

`src/tools/remoteGuides.ts`, `loadFixed` in `src/sources/publishedData.ts`, `guides/`, two scripts, tests, ADR, docs.

### Out of scope

Moving the guides, wiring the tool and its fallback, `scripts/coverage-report.mjs` (step 2).

### Check

`test/remoteGuides.test.ts`; `scripts/guide-parity.mjs` against `main`: 694 calls, 0 differ.

## Hand-written guides read at run time: three more guides moved (part 2)

### Goal

Free package bytes for new guides under the 252,000-byte cap.

### Changes

Three blocks moved by the committed generator, stubs keep title and routing, pin updated, privacy text fixed.

### Out of scope

The remaining non-risk guides, from `estar` on (next parts).

### Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 0 differ.

## Hand-written guides read at run time: two more guides moved (part 3)

### Goal

Free package bytes for new guides under the 252,000-byte cap.

### Changes

Two blocks moved by the committed generator, stubs keep title and routing, pin updated, privacy text fixed.

### Out of scope

The remaining non-risk guides, from `ouvidoria` on (next parts).

### Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 0 differ.

## Hand-written guides read at run time: two more guides moved (part 4)

### Goal

Free package bytes for new guides under the 252,000-byte cap.

### Changes

Two guides moved by the committed generator, stubs keep title and routing, pin updated, unused constants removed.

### Out of scope

The remaining non-risk guides, from `legisladoc` on (next parts).

### Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 0 differ.

## Hand-written guides read at run time: the tool reads the pinned file; three guides moved (part 1)

### Goal

Free package bytes for new guides under the 252,000-byte cap.

### Changes

Stubs (title and routing) in `GUIDES`, the loader wired in, stricter text check, frozen guides, tests served from disk.

### Out of scope

The other non-risk guides (next parts).

### Check

`scripts/guide-parity.mjs` against `main` on the operator's Carta copy: 1454 calls, 0 differ.
