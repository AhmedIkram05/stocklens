#!/usr/bin/env bash
# List state-backed resource names that still carry the legacy "-dev" suffix.
# Usage: terraform/scripts/check-state-names.sh [--json]
# Requires: terraform (initialised backend), jq.
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/../.."

state="$(terraform -chdir=terraform state pull)"
names="$(
  printf '%s' "$state" \
    | jq -r '.. | objects | (.identifier?, .name?) | strings' \
    | sort -u
)"

if [[ "${1:-}" == "--json" ]]; then
  printf '%s\n' "$names" | jq -R -s 'split("\n") | map(select(length > 0))'
  exit 0
fi

printf '%s\n' "$names" | grep -- '-dev' || {
  echo "No legacy '-dev' names in state."
  exit 0
}
