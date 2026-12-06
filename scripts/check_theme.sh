#!/usr/bin/env bash
# Compile theme_raptor's SCSS inside the sandbox container; exit 1 on any SCSS error.
# The page sweep (console errors, assets, dark and light) is moodle-sandbox/scripts/check_pages.mjs.
set -euo pipefail
container="${MOODLE_CONTAINER:-moodle-sandbox-web}"
docker cp "$(dirname "$0")/compile_check.php" "$container":/tmp/compile_check.php
docker exec "$container" php /tmp/compile_check.php
