#!/usr/bin/env bash
set -euo pipefail
expect_failure() {
  local status=0
  "$@" || status=$?
  [[ $status == 1 ]] || { echo "Expected a validation error, received $status"; exit 1; }
}
eslint=(node tools/eslint/node_modules/eslint/bin/eslint.js --config tools/eslint/eslint.config.mjs)
"${eslint[@]}" tests/pass tools/eslint/eslint.config.mjs scripts
expect_failure "${eslint[@]}" tests/fail/example.js
expect_failure "${eslint[@]}" tests/fail/example.ts
ruff="$RUNNER_TEMP/ruff-x86_64-unknown-linux-gnu/ruff"
"$ruff" check --extend-select E4,E7,E9,F,I,B,UP tests/pass
"$ruff" format --check tests/pass
expect_failure "$ruff" check tests/fail
expect_failure "$ruff" format --check tests/fail
"$RUNNER_TEMP/conftest" test tests/pass/example.tf tests/pass/deployment.yaml
expect_failure "$RUNNER_TEMP/conftest" test tests/fail/pod.yaml
expect_failure "$RUNNER_TEMP/conftest" test tests/fail/example.tf
