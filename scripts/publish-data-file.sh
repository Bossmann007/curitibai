#!/usr/bin/env bash
# Run by .github/workflows/receita-version.yml and .github/workflows/fuel-prices.yml (never by hand). Same mechanism as
# scripts/publish-data.sh, for one file (docs/adr/0007):
#   1. fetch the `data` branch (when it exists) and copy its FILE into a temporary CURITIBAI_DATA_DIR;
#   2. run CMD once with CURITIBAI_DATA_DIR set (it writes FILE there, or leaves it as it was);
#   3. commit only FILE when it changed ("data: LABEL <date> (exit <code>)") and push without force. A push rejected
#      because another writer moved `data` meanwhile is redone once on the new tip (fetch, reset, copy, commit again);
#      a second rejection exits 1.
# FILE must be one of the allowed single-file writers below; events/ and phones/ belong to scripts/publish-data.sh.
# Exits with CMD's exit code (after publishing), or 1 when FILE, its folder or either root folder is a symlink.
# Needs GITHUB_REPOSITORY and GH_TOKEN (contents: write). CMD runs through `env` without GH_TOKEN, so it must be an
# executable (no shell function or builtin), unless the first argument is --pass-gh-token (only receita-version.yml:
# the Receita checker opens an issue). This stops accidental inheritance, not hostile code in CMD.
set -euo pipefail
cd "$(dirname "$0")/.."

cmd_env=(env -u GH_TOKEN)
if [[ ${1-} == --pass-gh-token ]]; then
  cmd_env=(env)
  shift
fi
if (( $# < 3 )); then
  echo "usage: scripts/publish-data-file.sh [--pass-gh-token] FILE LABEL CMD [ARG...]" >&2
  exit 2
fi
FILE=$1
LABEL=$2
shift 2
case "$FILE" in
  receita/version.json | fuel/curitiba.json) ;;
  *)
    echo "publish-data-file: '$FILE' is not an allowed file" >&2
    exit 2
    ;;
esac

: "${GITHUB_REPOSITORY:?GITHUB_REPOSITORY is not set}"
: "${GH_TOKEN:?GH_TOKEN is not set}"
BRANCH=data

refuse_symlinks() {
  for p; do
    if [[ -L $data || -L $pub || -L $p || -L $(dirname "$p") ]]; then
      echo "publish-data-file: refusing symlink at ${p#"$work"/}; nothing published" >&2
      exit 1
    fi
  done
}

work="$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-/tmp}}/curitibai-publish.XXXXXX")"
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
  echo "publish-data-file: no '$BRANCH' branch yet; this run creates it (orphan)"
  git -C "$pub" checkout -q --orphan "$BRANCH"
else
  echo "publish-data-file: could not list the remote branches (git exit $rc); nothing run" >&2
  exit 1
fi

refuse_symlinks "$pub/$FILE" "$data/$FILE"
if [[ -f "$pub/$FILE" ]]; then
  mkdir -p "$data/$(dirname "$FILE")"
  cp "$pub/$FILE" "$data/$FILE"
fi

code=0
"${cmd_env[@]}" CURITIBAI_DATA_DIR="$data" "$@" || code=$?

# Two tries: a push rejected because another writer (collect.yml or the other single-file writer) moved `data`
# meanwhile is redone once on the new tip; the files never overlap, so only FILE is copied again.
for attempt in 1 2; do
  refuse_symlinks "$data/$FILE" "$pub/$FILE"
  if [[ -f "$data/$FILE" ]]; then
    mkdir -p "$pub/$(dirname "$FILE")"
    cp "$data/$FILE" "$pub/$FILE"
    git -C "$pub" add -- "$FILE"
  fi
  if [[ -z "$(git -C "$pub" status --porcelain -- "$FILE")" ]]; then
    echo "publish-data-file: nothing changed; no commit"
    break
  fi
  git -C "$pub" -c user.name="github-actions[bot]" \
    -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
    commit -q -m "data: $LABEL $(date -u +%Y-%m-%d) (exit $code)" -- "$FILE"
  if pubgit push -q origin "HEAD:refs/heads/$BRANCH"; then
    echo "publish-data-file: pushed to '$BRANCH'"
    break
  fi
  if [[ $attempt == 2 ]]; then
    echo "publish-data-file: push rejected twice; $FILE not published" >&2
    exit 1
  fi
  echo "publish-data-file: push rejected; fetching '$BRANCH' again and retrying once"
  pubgit fetch -q --depth=1 origin "refs/heads/$BRANCH"
  git -C "$pub" reset -q --hard FETCH_HEAD
done
exit "$code"
