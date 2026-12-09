# SPEC: v0.110.0 One publish script for the single-file writers of the `data` branch

Asked by the principles Part A audit of merged PR 141 (FAIL, reuse): `scripts/publish-fuel-prices.sh` was a copy of
`scripts/publish-receita-version.sh` that changed only the file, the commit label and the command, and ADR 0007 gave no
reason for one script per writer. **This change publishes nothing**: no workflow run, no tag, no merge. Merged with main at 668f2cf (0.107.0); 0.108.0
and 0.109.0 (PR 145) are taken by open work, so 0.110.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

One `scripts/publish-data-file.sh FILE LABEL CMD...` used by `receita-version.yml` and `fuel-prices.yml`, with every
safety step of the two old scripts kept in behaviour: `env -u GH_TOKEN` for the fuel collector, one retry, never
forced, only the writer's own file.

## Changes

1. `scripts/publish-data-file.sh` (the old Receita script, renamed): FILE, LABEL and CMD from the arguments; FILE must
   be `receita/version.json` or `fuel/curitiba.json` (else exit 2 before any git command); CMD runs once as
   `CURITIBAI_DATA_DIR="$data" "$@"`. `scripts/publish-fuel-prices.sh` deleted.
2. Workflows: each `run:` line calls the new script; the fuel line runs its collector under `env -u GH_TOKEN`. Pinned
   actions unchanged.
3. Tests (`test/workflows.test.ts`): exact `run:` lines; static checks of the new script (one push, never forced, one
   `git add -- "$FILE"`, the allowlist, no `eval`); a stubbed run of each workflow line (token absent for fuel, present
   for Receita, exit code kept); refusals of another file and of fewer than three arguments.
4. Docs: ADR 0007 amended, `docs/development.md`, `docs/sources.md`, script header comments, CHANGELOG 0.110.0; version
   in `package.json`, `package-lock.json` and `server.json`.

## Out of scope

`scripts/publish-data.sh` (four files and the once-a-day skip) stays separate. No change to `src/`, the tools, the
schedules or the permissions.

## Check

`scripts/verify` exits 0. Equivalence: the old and new scripts, run against a local bare repository with stubbed
`node` in eight cases, give the same git and node commands, pushed files and exit codes; the only differences are the
log prefix and wording and the commit message suffix listed in CHANGELOG 0.110.0.
