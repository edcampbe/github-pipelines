#!/usr/bin/env bash
set -euo pipefail
export SYFT_CHECK_FOR_APP_UPDATE=false GRYPE_CHECK_FOR_APP_UPDATE=false
out="${RUNNER_TEMP:?}/inventory"
mkdir -p "$out"
"$RUNNER_TEMP/syft" scan "$1" -o "cyclonedx-json=$out/cyclonedx.json" -o "spdx-json=$out/spdx.json" -o "syft-json=$out/syft.json"
jq -e '.bomFormat == "CycloneDX"' "$out/cyclonedx.json" >/dev/null
jq -e '.spdxVersion | startswith("SPDX-")' "$out/spdx.json" >/dev/null
jq -e '.artifacts | length > 0' "$out/syft.json" || { echo "::error::No packages in Syft inventory"; exit 1; }
"$RUNNER_TEMP/grype" "sbom:$out/syft.json" --fail-on high -o table -o "json=$out/grype.json"
