#!/bin/sh
# Download the reviewed version of the Lemo-Opuscar library and print where it is.
#   sh fetch.sh              the library, without demo sources and gallery pictures
#   sh fetch.sh demo <slug>  also add one style's demo source
# LEMO_OPUSCAR_HOME sets another folder. To move to a newer version, review it and change COMMIT.
set -eu
COMMIT=439b98af08b04400f8fd8a8dd19cd773c0c96532
REPO=https://github.com/lemomo-ai/lemo-opuscar.git
DIR=${LEMO_OPUSCAR_HOME:-$HOME/lemo-opuscar}

if [ -e "$DIR" ]; then
  have=$(git -C "$DIR" rev-parse HEAD 2>/dev/null || true)
  [ "$have" = "$COMMIT" ] || { echo "$DIR exists but is not the reviewed version ($COMMIT). Move it aside or set LEMO_OPUSCAR_HOME."; exit 1; }
else
  tmp=$DIR.partial.$$
  trap 'rm -rf "$tmp"' EXIT
  git init -q "$tmp"
  git -C "$tmp" remote add origin "$REPO"
  git -C "$tmp" fetch -q --depth 1 --filter=blob:none origin "$COMMIT"
  (cd "$tmp" && MSYS_NO_PATHCONV=1 git sparse-checkout set --no-cone \
    '/*' '!/styles/*/demo/' '!/styles/*/poster.jpg' '!/styleboard/' '!/docs/')
  git -C "$tmp" -c advice.detachedHead=false checkout -q "$COMMIT"
  mv "$tmp" "$DIR"
fi

if [ "${1:-}" = demo ]; then
  slug=${2:-}
  [ -n "$slug" ] && [ -f "$DIR/styles/$slug/STYLE.md" ] || { echo "usage: sh fetch.sh demo <slug> (see $DIR/styles/README.md)"; exit 1; }
  (cd "$DIR" && MSYS_NO_PATHCONV=1 git sparse-checkout add "/styles/$slug/demo/")
  echo "DEMO=$DIR/styles/$slug/demo"
fi
echo "LIB=$DIR"
