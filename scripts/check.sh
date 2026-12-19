#!/usr/bin/env bash
# What a change must pass before it becomes a PR. CI runs this on every PR and
# push to main, and the Stop hook runs it in cloud sessions. Needs only Node.
set -uo pipefail
cd "$(dirname "$0")/.."
node scripts/check-site.mjs
