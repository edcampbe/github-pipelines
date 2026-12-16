#!/usr/bin/env bash
set -euo pipefail
cd "${RUNNER_TEMP:?}"
install_tool() {
  local tool=$1 path=$2 digest=$3
  curl -fsSL --retry 3 "https://github.com/$path" -o "$tool.download"
  echo "$digest  $tool.download" | sha256sum -c -
  if [[ $tool == cosign ]]; then
    install -m 755 "$tool.download" "$tool"
  else
    tar xzf "$tool.download" "$tool"
  fi
}
for tool in "$@"; do
  case "$tool" in
    syft) install_tool syft anchore/syft/releases/download/v1.57.2/syft_1.57.2_linux_amd64.tar.gz ad92bd3ec1b94a3df01d4d0aec199afa9c42b72e86da436ff5f837914d32706b ;;
    grype) install_tool grype anchore/grype/releases/download/v0.122.1/grype_0.122.1_linux_amd64.tar.gz f1ba7e2917ee1395618de20a98da0aa7c0fb1788927797651047c50502a37538 ;;
    conftest) install_tool conftest open-policy-agent/conftest/releases/download/v0.71.1/conftest_0.71.1_Linux_x86_64.tar.gz c3f6b2a753bd56e377a1e51a95ae3e057f926f2e9139f7d5b5dfbbaf810f7985 ;;
    cosign) install_tool cosign sigstore/cosign/releases/download/v3.1.6/cosign-linux-amd64 318a99ade4156a0c4113aa983b46c0a0830fa7896a096c63121ee47b610a94c6 ;;
    *) echo "Unsupported tool $tool" >&2; exit 1 ;;
  esac
done
