# 0016. The version moves only in a release PR; feature PRs add a change fragment

Status: Accepted (2026-12-09, approved by Enzo: the proposal, then this text). Amends
[0006](0006-spec-holds-the-current-version.md). Amended 2026-12-10 (owner chose option A, guard 2, in chat; this text not reviewed
by Enzo): a release PR that `scripts/pr-size.mjs` verifies byte for byte against `scripts/release.mjs` output is exempt
from the 400-line limit. Amended again 2026-12-10 (this text not reviewed by Enzo): a release's approval is the review of
its release PR, not a line in `SPEC.md`. `scripts/release.mjs` copies each fragment's `## Check` into `SPEC.md`, so an
`Approved:` line appears there only when a fragment carried one; it writes none of its own, because a script cannot
truthfully record an approval that comes after it runs. A `SPEC.md` without an `Approved:` line is expected, and ADR
0006's "the `Approved:` line" reads as "any `Approved:` line its fragments carry".

## Context

Under ADR 0006 every PR bumps `package.json`, `package-lock.json` and `server.json`, adds a `## X.Y.Z` heading to
`CHANGELOG.md` and rewrites `SPEC.md`. In the last 15 merged PRs (`git diff --name-only` of each merge, 2026-12-09) all
15 changed those five files (next: `docs/sources.md`, 8). So each merge puts every open PR in conflict: merge `main`,
new version, new head, new review. The `main` ruleset requires `verify` with `strict_required_status_checks_policy:
false` (`gh api repos/Bossmann007/curitibai/rulesets/27811888`), so a PR behind `main` merges once it has no conflict.

## Options

| Option | Source | Verdict |
|---|---|---|
| 1. Status quo | this repository | Rejected: the conflict is certain (15 of 15 PRs). |
| 2. [changesets](https://github.com/changesets/changesets) | [adding a changeset](https://github.com/changesets/changesets/blob/maintenance/v2/docs/adding-a-changeset.md): a `.changeset/*.md` per change with a semver bump type; `changeset version` bumps and writes the changelog | Same idea; rejected as a tool: a new dev dependency built for monorepos (README; `main` is its v3 in development) that writes neither `server.json` nor `SPEC.md`, so glue code is needed anyway. |
| 3. [release-please](https://github.com/googleapis/release-please) | README: reads Conventional Commit messages and keeps a release PR; `extra-files` with `jsonpath` can bump `server.json` ([customizing](https://github.com/googleapis/release-please/blob/main/docs/customizing.md)) | Rejected: the changelog would come from commit subjects, not the reviewed prose this project writes; no `SPEC.md`; one more workflow with `contents` and pull request write access. |
| 4. [towncrier](https://github.com/twisted/towncrier) | README: "news fragments" instead of "one single file which developers all write to and produce merge conflicts" | The idea taken; the tool not: Python, and the fragments also carry the spec. |
| 5. Git `merge=union` on the five files | [gitattributes](https://git-scm.com/docs/gitattributes): union "take[s] lines from both versions … in random order" | Rejected, proved locally: two branches at 0.121.0 and 0.122.0 merged with exit 0 into a `package.json` with both `"version"` lines (`JSON.parse` fails) and both CHANGELOG headings. GitHub's own merge: a community request asks it to support `merge=union` in pull request conflicts ([discussion 9288](https://github.com/orgs/community/discussions/9288)); no GitHub doc found, not verified. |
| 6. One integration branch per wave | `main` ruleset: `ref_name` `~DEFAULT_BRANCH` only | Rejected: the conflicts move to the wave branch, the `main` ruleset does not cover it, and every change is reviewed twice (into the wave, then the wave into `main`). |
| 7. Merge queue | [GitHub docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-a-merge-queue): "available in any public repository owned by an organization" | Not available: this repository is owned by a user account. It would test the combination, not remove the conflict. |
| 8. Fragments and a release script (chosen) | `scripts/release.mjs` | Chosen: Node built-ins only, writes all five files, nothing new to install. |

## Decision

- A feature PR adds one file `changes/<branch>.md` (`/` as `-`, lower case) and changes none of `package.json`,
  `package-lock.json`, `server.json`, `CHANGELOG.md`, `SPEC.md`. The fragment is `# <title>` then `## Changelog` (the
  entry), `## Goal`, `## Changes`, `## Out of scope`, `## Check`, each non-empty, no other `#` or `##` heading; an
  `Approved: Enzo <date>` line goes under `## Check` when the change needs one. Links are written from the repository
  root, where the text ends up. `node scripts/release.mjs --check` (in `scripts/verify`) enforces the shape; no
  fragment is fine.
- A release PR from a branch off `main`: `node scripts/release.mjs [X.Y.Z]` (default: next minor) checks every fragment
  first and writes nothing if one is wrong or there is none; else it adds `## X.Y.Z - <date>` with one `### <title>`
  per fragment (name order), rewrites `SPEC.md` for that release, writes the version into the three JSON files (only the
  version fields change) and deletes the fragments. It is reviewed, merged and tagged `vX.Y.Z` as today.
- `scripts/pr-size.mjs` does not count lines deleted under `changes/`: they were counted in the PR that added them.
- ADR 0006 stays, read per release: `SPEC.md` is the last release, unreleased specs are in `changes/`, a version groups
  several PRs. `scripts/check-release.mjs` is unchanged and holds: only a release PR moves version and CHANGELOG.

Where it is written: `scripts/release.mjs`, `docs/development.md` ("Changes and releases"), `CONTRIBUTING.md`. Not
checked by a script: that a feature PR leaves the five files alone (CI has no reliable base); the reviewer checks it.

## Consequences

- Risk: PRs merged behind `main` are tested together only after the merge. Each PR's `verify` runs on GitHub's merge
  commit with `main` as it was at the last PR event; two green PRs can break each other ("Status checks may fail after
  you merge", [GitHub docs](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)).
  Caught by: the `verify` run on each push to `main` (a queued run is replaced by a newer push, so a red run may name
  a later merge than the cause), then the release PR's `verify` on the whole set, then `publish.yml`'s verify job on the
  tagged commit. A red `main` gets a fix PR before the next merge or release; nothing reaches npm from a red commit.
- Other shared files still conflict when two PRs touch them (`docs/sources.md`, `docs/tools.md`, the tool snapshots);
  fragments remove the certain conflict, not every one.
- A fragment merged after `scripts/release.mjs` ran but before the release PR merges ships its code without its entry:
  `changes/` must be empty at the release merge commit before tagging; if not, make a new release branch from `main`.
- A verified release PR is exempt from the 400-line PR limit: `scripts/pr-size.mjs` reruns `buildRelease` on the base
  fragments and files (git objects, not the working tree) and exempts the PR only when the diff is the five release
  files plus deleted base fragments and all five equal that output byte for byte; its text was counted in the fragment
  PRs. Any other change, or a fragment merged to `main` after the release ran, falls back to the normal count.
- Undo: revert the merge of the PR that added this. Before that, fold any fragments left on `main` with
  `scripts/release.mjs` (a release PR); every PR after the revert bumps the version again as under ADR 0006.
