#!/usr/bin/env bash
set -euo pipefail

repo="repos/$GITHUB_REPOSITORY"
workflow="build-test-deploy-site.yml"
tree="$(git rev-parse 'HEAD^{tree}')"
head_sha="$(gh api "$repo/commits/$GITHUB_SHA/pulls" | jq -r \
  --arg sha "$GITHUB_SHA" --arg repository "$GITHUB_REPOSITORY_ID" '
  first(.[] | select(
    .merged_at != null and .merge_commit_sha == $sha and .base.ref == "main" and
    (.head.repo.id | tostring) == $repository and (.base.repo.id | tostring) == $repository
  ) | .head.sha) // empty
')"
[[ -n "$head_sha" ]] || exit 0

run_ids="$(gh api "$repo/actions/workflows/$workflow/runs?event=pull_request&status=success&head_sha=$head_sha&per_page=10" | jq -r \
  --arg repository "$GITHUB_REPOSITORY_ID" '
  .workflow_runs[] | select((.head_repository.id | tostring) == $repository) | .id
')"

while IFS= read -r run_id; do
  [[ -n "$run_id" ]] || continue
  artifact="$(gh api "$repo/actions/runs/$run_id/artifacts" | jq -r --arg prefix "$KEY-" '
    first(.artifacts[] | select(
      .expired == false and .created_at > (now - 3600 | todate) and
      (.name | startswith($prefix))
    ) | [.id, (.name | ltrimstr($prefix))] | @tsv) // empty
  ')"
  [[ -n "$artifact" ]] || continue
  read -r artifact_id tested_sha <<< "$artifact"
  [[ "$tested_sha" =~ ^[0-9a-f]{40}$ ]] || continue

  # GitHub reports the PR head on the run. The signed test merge identifies the tree that was checked out.
  commit="$(gh api "$repo/git/commits/$tested_sha")"
  if ! jq -e --arg tree "$tree" --arg base "$BASE_SHA" --arg head "$head_sha" '
    .tree.sha == $tree and [.parents[].sha] == [$base, $head] and
    .verification.verified and .committer.email == "noreply@github.com"
  ' <<< "$commit" >/dev/null; then
    continue
  fi

  jobs="$(gh api "$repo/actions/runs/$run_id/jobs")"
  if jq -e '
    [.jobs[] | select(.conclusion == "success") | .name] as $passed |
    ["Type-check", "Lint", "Unit tests", "Build the site and check it"] - $passed == []
  ' <<< "$jobs" >/dev/null; then
    printf '%s %s\n' "$run_id" "$artifact_id"
    exit 0
  fi
done <<< "$run_ids"
