#!/bin/sh
# Download the reviewed version of OneTake (without its sample videos) and print where it is.
# ONETAKE_HOME sets another folder. To move to a newer version, review it and change COMMIT.
set -eu
COMMIT=10ca725efa17697e31fd48394df0921b18509d97
REPO=https://github.com/feitangyuan/onetake.git
DIR=${ONETAKE_HOME:-$HOME/onetake}

if [ -e "$DIR" ]; then
  have=$(git -C "$DIR" rev-parse HEAD 2>/dev/null || true)
  [ "$have" = "$COMMIT" ] || { echo "$DIR exists but is not the reviewed version ($COMMIT). Move it aside or set ONETAKE_HOME."; exit 1; }
else
  tmp=$DIR.partial.$$
  trap 'rm -rf "$tmp"' EXIT
  git init -q "$tmp"
  git -C "$tmp" remote add origin "$REPO"
  git -C "$tmp" fetch -q --depth 1 --filter=blob:none origin "$COMMIT"
  (cd "$tmp" && MSYS_NO_PATHCONV=1 git sparse-checkout set --no-cone '/*' '!/assets/' '!/cases/**/*.mp4')
  git -C "$tmp" -c advice.detachedHead=false checkout -q "$COMMIT"
  mv "$tmp" "$DIR"
fi
echo "ONETAKE=$DIR"
