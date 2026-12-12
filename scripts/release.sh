#!/usr/bin/env bash
# Usage: scripts/release.sh <version>
# Sets the plugin version, runs the checks, commits, tags and publishes a GitHub release.
set -euo pipefail

readonly VERSION="${1:?usage: scripts/release.sh <version>}"
readonly MANIFEST=".claude-plugin/plugin.json"
readonly BRANCH="main"

cd "$(dirname "$0")/.."

if [[ "$(git branch --show-current)" != "$BRANCH" ]]; then
  echo "release: run from $BRANCH" >&2
  exit 1
fi

if [[ -n "$(git status --porcelain)" ]]; then
  echo "release: the working tree has uncommitted changes" >&2
  exit 1
fi

git pull --ff-only

jq --arg version "$VERSION" '.version = $version' "$MANIFEST" > "$MANIFEST.tmp"
mv "$MANIFEST.tmp" "$MANIFEST"

bun run check

if ! git diff --quiet; then
  git commit --all --message "Release $VERSION"
fi

git push
claude plugin tag . --message "mermaid-ascii %s" --push

readonly TAG="$(jq -r '"\(.name)--v\(.version)"' "$MANIFEST")"
gh release create "$TAG" --title "mermaid-ascii $VERSION" --generate-notes --verify-tag
