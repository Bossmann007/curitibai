#!/usr/bin/env bash
# Run by .github/workflows/fuel-prices.yml (never by hand). Same mechanism as scripts/publish-receita-version.sh, for one
# file:
#   1. fetch the `data` branch (when it exists) and copy its fuel/curitiba.json into a temporary CURITIBAI_DATA_DIR;
#   2. run scripts/fetch-fuel-prices.mjs once, without the token (it writes the file only after a complete run, and not
#      when the rows are the same as the previous copy's);
#   3. commit only fuel/curitiba.json when it changed and push without force. events/, phones/ and receita/ are never
#      touched. A push rejected because another writer moved `data` meanwhile is redone once on the new tip (fetch,
#      reset, copy, commit again); a second rejection exits 1 (docs/adr/0007).
# Exits with the collector's exit code (after publishing), so a failed run shows red in Actions. Needs GITHUB_REPOSITORY
# and GH_TOKEN (contents: write); the token is passed to git only, never to the collector.
set -euo pipefail
cd "$(dirname "$0")/.."

: "${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is not set}"
: "${GH_TOKEN:?GH_TOKEN is not set}"
BRANCH=data
FILE=fuel/curitiba.json

work="$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/curitibai-fuel.XXXXXX")"
trap 'rm -rf "$work"' EXIT
data="$work/data-dir"
pub="$work/publish"
mkdir -p "$data" "$pub"

auth="AUTHORIZATION: basic $(printf 'x-access-token:%s' "$GH_TOKEN" | base64 | tr -d '\n')"
pubgit() { git -C "$pub" -c "http.https://github.com/.extraheader=$auth" "$@"; }

git -C "$pub" init -q
git -C "$pub" remote add origin "https://github.com/${GITHUB_REPOSITORY}.git"
rc=0
pubgit ls-remote --exit-code origin "refs/heads/$BRANCH" >/dev/null || rc=$?
if [[ $rc == 0 ]]; then
  pubgit fetch -q --depth=1 origin "refs/heads/$BRANCH"
  git -C "$pub" checkout -q -b "$BRANCH" FETCH_HEAD
elif [[ $rc == 2 ]]; then
  echo "publish-fuel-prices: no '$BRANCH' branch yet; this run creates it (orphan)"
  git -C "$pub" checkout -q --orphan "$BRANCH"
else
  echo "publish-fuel-prices: could not list the remote branches (git exit $rc); nothing collected" >&2
  exit 1
fi

if [[ -f "$pub/$FILE" ]]; then
  mkdir -p "$data/$(dirname "$FILE")"
  cp "$pub/$FILE" "$data/$FILE"
fi

code=0
env -u GH_TOKEN CURITIBAI_DATA_DIR="$data" node scripts/fetch-fuel-prices.mjs || code=$?

# Two tries: a push rejected because another writer (collect.yml, receita-version.yml) moved `data` meanwhile is redone
# once on the new tip; the files never overlap, so only fuel/curitiba.json is copied again.
for attempt in 1 2; do
  if [[ -f "$data/$FILE" ]]; then
    mkdir -p "$pub/$(dirname "$FILE")"
    cp "$data/$FILE" "$pub/$FILE"
    git -C "$pub" add -- "$FILE"
  fi
  if [[ -z "$(git -C "$pub" status --porcelain -- "$FILE")" ]]; then
    echo "publish-fuel-prices: nothing changed; no commit"
    break
  fi
  git -C "$pub" -c user.name="github-actions[bot]" \
    -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
    commit -q -m "data: ANP fuel prices for Curitiba $(date -u +%Y-%m-%d) (collector exit $code)" -- "$FILE"
  if pubgit push -q origin "HEAD:refs/heads/$BRANCH"; then
    echo "publish-fuel-prices: pushed to '$BRANCH'"
    break
  fi
  if [[ $attempt == 2 ]]; then
    echo "publish-fuel-prices: push rejected twice; fuel/curitiba.json not published" >&2
    exit 1
  fi
  echo "publish-fuel-prices: push rejected; fetching '$BRANCH' again and retrying once"
  pubgit fetch -q --depth=1 origin "refs/heads/$BRANCH"
  git -C "$pub" reset -q --hard FETCH_HEAD
done
exit "$code"
