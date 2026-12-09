# SPEC: v0.116.0 Publish scripts give CMD no token by default and refuse symlinks

Asked by the Security Reviewer's two low findings on merged PR 147. **This change publishes nothing**: no workflow run, no
tag, no merge. main is 0.111.0 and 0.112.0 to 0.115.0 are queued ahead, so 0.116.0.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

No `GH_TOKEN` in CMD's environment by default, so a new caller of `scripts/publish-data-file.sh` cannot pass it on by
forgetting a prefix. This protects against accidental inheritance, not against hostile code in CMD (the job still holds
the token; the collect/publish job split is the later fix). Neither publish script reads or writes through a symlink
between the `data` checkout and the data folder.

## Changes

1. `scripts/publish-data-file.sh`: CMD runs under `env -u GH_TOKEN` unless the first argument is `--pass-gh-token`;
   running through `env`, CMD must be an executable (not a shell function or builtin).
2. Both publish scripts: before each copy, the source, the destination, their folders and the two root folders (data
   folder and `data` checkout) must not be symlinks; otherwise
   exit 1 with `refusing symlink at <path>; nothing published`.
3. `receita-version.yml` passes `--pass-gh-token`; `fuel-prices.yml` drops `env -u GH_TOKEN`.
4. `test/workflows.test.ts`: token hidden by default and visible with the flag; symlinks refused in both scripts,
   including a data folder replaced by a symlink.
5. ADR 0007; CHANGELOG 0.116.0; version in `package.json`, `package-lock.json` and `server.json`.

## Out of scope

Splitting each job into an unprivileged collector and a privileged publisher (follow-up); any server or tool change.

## Check

`scripts/verify` exit 0; `npx vitest run test/workflows.test.ts`.
