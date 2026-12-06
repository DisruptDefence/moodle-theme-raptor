#!/usr/bin/env bash
# Vendor the RAPTOR guide's tokens into the theme.
#   scripts/sync_tokens.sh           write scss/_raptor-tokens.scss from raptor-brand/tokens.scss
#   scripts/sync_tokens.sh --check   fail if the vendored copy differs from the guide (skipped when the guide is absent)
# The copy is committed so the theme zip is self-contained. Only change: every variable gets the prefix $rt- so the
# guide's names ($primary, $success, $warning, ...) cannot override Bootstrap's variables of the same name.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
src="${RAPTOR_BRAND:-/home/netrunner/products/raptor-brand}/tokens.scss"
dst="$here/scss/_raptor-tokens.scss"
render() {
  echo "// RAPTOR tokens, vendored from raptor-brand/tokens.scss by scripts/sync_tokens.sh: generated, do not edit."
  echo "// Change the guide (raptor-brand/build/*.py), run build/make.sh, then scripts/sync_tokens.sh. Every name carries the prefix \$rt-."
  sed -E 's/^\$/$rt-/' "$src"
}
if [ ! -f "$src" ]; then
  if [ "${1:-}" = "--check" ]; then echo "sync_tokens: guide not present ($src), vendored copy not compared"; exit 0; fi
  echo "sync_tokens: $src not found" >&2; exit 1
fi
if [ "${1:-}" = "--check" ]; then
  [ -f "$dst" ] || { echo "sync_tokens: $dst missing; run scripts/sync_tokens.sh" >&2; exit 1; }
  if ! diff -q <(render) "$dst" >/dev/null; then
    echo "sync_tokens: scss/_raptor-tokens.scss differs from raptor-brand/tokens.scss; run scripts/sync_tokens.sh and commit" >&2
    diff <(render) "$dst" | head -20 >&2 || true
    exit 1
  fi
  echo "sync_tokens: vendored tokens match the guide"
  exit 0
fi
render > "$dst"
echo "sync_tokens: wrote $dst"
