#!/usr/bin/env bash
# The one command that says whether the repository is in a good state.
# Runs locally, in continuous integration, and before an agent may finish.
#
#   scripts/check.sh            every step (continuous integration runs this)
#   scripts/check.sh --changed  only the steps for files that differ from main,
#                               and nothing if this exact tree already passed
#   CHECK_VERBOSE=1             stream every step's output, not just a failing one's
set -euo pipefail
cd "$(dirname "$0")/.."
root=$PWD

python() { uv run --project "$root/backend" --locked "$@"; }

run_step() {
  local name=$1 start=$SECONDS log
  shift
  if [ -n "${CHECK_VERBOSE:-}" ]; then
    printf '\n== %s\n' "$name"
    "$@"
    return
  fi
  log=$(mktemp)
  if "$@" >"$log" 2>&1; then
    printf 'ok    %s (%ss)\n' "$name" $((SECONDS - start))
  else
    printf 'FAIL  %s\n\n' "$name"
    cat "$log"
    exit 1
  fi
}

repository_layout() { python python scripts/check_repo.py; }
python_lint() { python ruff check .; }
python_formatting() { python ruff format --check .; }
python_types() { (cd backend && python mypy app migrations tests ../scripts ../.claude/skills/add-from-photos/scripts); }
backend_tests() { (cd backend && python pytest -q -n auto); }
frontend_lint() { npm run --silent --prefix frontend lint; }
frontend_formatting() { npm run --silent --prefix frontend format:check; }
frontend_types() { npm run --silent --prefix frontend typecheck; }
frontend_tests() { npm run --silent --prefix frontend test; }
frontend_build() { npm run --silent --prefix frontend build; }

generated_api_types() {
  local generated
  generated="$(mktemp -d)/api.generated.ts"
  (cd backend && python python -m app.export_openapi) |
    frontend/node_modules/.bin/openapi-typescript --output "$generated" >/dev/null 2>&1
  if ! diff -u frontend/src/types/api.generated.ts "$generated"; then
    echo "frontend/src/types/api.generated.ts is stale: run 'npm run generate:types' in frontend/"
    return 1
  fi
}

# A hash of every file git would track, committed or not, so an unchanged tree is not checked twice.
tree_fingerprint() {
  local index
  index=$(mktemp)
  cp "$(git rev-parse --git-path index)" "$index"
  GIT_INDEX_FILE=$index git add --all
  GIT_INDEX_FILE=$index git write-tree
  rm -f "$index"
}

changed_files() {
  local base
  base=$(git merge-base HEAD origin/main 2>/dev/null || git rev-parse HEAD)
  { git diff --name-only "$base"; git ls-files --others --exclude-standard; } | sort -u
}

stamp=$(git rev-parse --git-path binsight-check-passed)
fingerprint=$(tree_fingerprint)
python_changed=true
frontend_changed=true
api_changed=true

if [ "${1:-}" = "--changed" ]; then
  if [ "$(cat "$stamp" 2>/dev/null)" = "$fingerprint" ]; then
    echo "Already checked: nothing has changed since the last pass."
    exit 0
  fi
  changed=$(changed_files)
  if ! grep -qE '^(scripts/check\.sh|\.github/|\.nvmrc|backend/\.python-version)' <<<"$changed"; then
    grep -qE '^(backend/|ruff\.toml$|scripts/.*\.py$|\.claude/skills/add-from-photos/)' <<<"$changed" || python_changed=false
    grep -qE '^frontend/' <<<"$changed" || frontend_changed=false
    grep -qE '^(backend/|frontend/src/types/api\.generated\.ts$)' <<<"$changed" || api_changed=false
  fi
fi

run_step "Repository layout and size limits" repository_layout
if $python_changed; then
  run_step "Python lint" python_lint
  run_step "Python formatting" python_formatting
  run_step "Python types" python_types
  run_step "Backend tests" backend_tests
else
  echo "skip  Python steps: no Python files changed"
fi
if $api_changed; then
  run_step "Generated API types" generated_api_types
fi
if $frontend_changed; then
  run_step "Frontend lint" frontend_lint
  run_step "Frontend formatting" frontend_formatting
  run_step "Frontend types" frontend_types
  run_step "Frontend tests" frontend_tests
  run_step "Frontend build" frontend_build
else
  echo "skip  Frontend steps: no frontend files changed"
fi

echo "$fingerprint" >"$stamp"
printf '\nAll checks passed.\n'
