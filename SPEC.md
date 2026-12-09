# SPEC: v0.118.0 The `school_ideb` lock release and removals check ownership, and a leftover side file does not stop the take

Asked by the low residuals the Change Reviewer and the Security Reviewer left on merged PR 152 (`school_ideb` lock,
0.117.0), availability only. **This change publishes nothing**: no workflow run, no tag, no merge.

This file describes the current version only ([ADR 0006](docs/adr/0006-spec-holds-the-current-version.md)). Earlier
versions: `CHANGELOG.md`, `git show v<version>:SPEC.md` and the ADRs in `docs/adr/`.

## Goal

R1: releasing the lock must never remove a lock another process took after this one read the pid. R2: a job that lost
its lock must not remove the zip or older editions' cache files. R3: a lock side file a crashed process with this pid
left must not stop the take.

## Changes

1. `src/sources/ideb.ts` `releaseOwnLock`: the lock is opened (`READ`), its pid read and the fd held open; when the pid
   is ours, `removeIfJudged` renames it aside and removes it only when the moved file has the inode and device of the
   open one, else links it back. `takeLock` uses the same `removeIfJudged` for its takeover.
2. `fetchEdition`: `ownLockOrAbort` before removing the zip after extraction and before removing older editions' cache
   files.
3. `createSideFile`: `createExclusive` failing with `EEXIST` on a side name tries the next sequence number, up to 64
   names; any other error still fails the take. The leftover file is not removed.
4. Version 0.118.0 in `package.json`, `package-lock.json` and `server.json`; CHANGELOG 0.118.0.

## Out of scope

The INEP extra-CA code (`inepRequest`, `inepTrustedCas`), `LOCK_STALE_MS`, the tool's answers and descriptions, a
fallback for file systems without hard links, and the small window between a job's ownership check and its next
rename or removal (no cross-process lock primitive in Node without a native module).

## Check

- `scripts/verify` exit 0.
- The test commit fails before the fix (four tests: a lock replaced after the release reads its pid is removed; the
  other process's zip and an older edition's file are removed after the lock is lost; a leftover side file with this
  pid leaves the stage downloading). All four pass after it.
