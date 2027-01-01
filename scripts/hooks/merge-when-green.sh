#!/usr/bin/env bash
# Claude Code hook: a pull request opened here merges itself once its required checks pass.
set -uo pipefail
cd "$(dirname "$0")/../.."
input=$(cat)

jq -r '.tool_input.command // empty' <<<"$input" | grep -qE 'gh pr create( |$)' || exit 0

# Only this repository's: a session here may also open pull requests in others.
repo=$(git remote get-url origin | sed -E 's#^(git@|https://)github\.com[:/]##; s#\.git$##')
url=$(jq -r '.tool_response.stdout // empty' <<<"$input" |
  grep -oE "https://github\.com/$repo/pull/[0-9]+" | tail -1)
[ -n "$url" ] || exit 0

fail() {
  echo "Could not turn on auto-merge for $url: $1" >&2
  exit 2
}

draft=$(gh pr view "$url" --json isDraft --jq .isDraft 2>&1) || fail "$draft"
[ "$draft" = true ] && exit 0

output=$(gh pr merge "$url" --auto --squash 2>&1) || fail "$output"
jq -cn --arg url "$url" '{hookSpecificOutput: {hookEventName: "PostToolUse",
  additionalContext: "Auto-merge is on for \($url): it squash-merges once CI passes."}}'
