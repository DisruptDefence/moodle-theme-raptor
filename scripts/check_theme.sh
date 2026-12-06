#!/usr/bin/env bash
# 1. The vendored guide tokens match raptor-brand/tokens.scss (skipped when the guide is not on this machine).
# 2. No colour literal in pre.scss or scss/post/ (only #000 for masks and the 50 % overlay): colours come from the guide's $rt-* variables.
# 3. Compile theme_raptor's SCSS inside the sandbox container; exit 1 on any SCSS error.
# The page sweep (console errors, assets, dark and light) is moodle-sandbox/scripts/check_pages.mjs; measured values against the guide: check_format.mjs.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
"$here/scripts/sync_tokens.sh" --check
bad=0
for f in "$here/scss/pre.scss" "$here"/scss/post/*.scss; do
  hits="$(sed 's#//.*##' "$f" | grep -n -i -E '#[0-9a-f]{6}\b|#[0-9a-f]{3}\b' | grep -v -E '#000\b' || true)"
  if [ -n "$hits" ]; then echo "check_theme: colour literal in $(basename "$f"); use a \$rt-* variable from scss/_raptor-tokens.scss:" >&2; echo "$hits" >&2; bad=1; fi
done
[ "$bad" = 0 ] || exit 1
container="${MOODLE_CONTAINER:-moodle-sandbox-web}"
docker cp "$here/scripts/compile_check.php" "$container":/tmp/compile_check.php
docker exec "$container" php /tmp/compile_check.php
