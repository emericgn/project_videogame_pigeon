# 0017. Merged Pull Request Branch Cleanup

Status: Accepted
Date: 2026-06-23

## Context

Every implemented change lands through a PR, and agents create many short-lived
branches. Leaving merged remote branches around makes branch lists noisy and
tempts stale branch reuse. GitHub can auto-delete branches, but this repo keeps
workflow behavior explicit in versioned files. ADR 0003 requires narrow
permissions and local safety by default.

## Decision

CI deletes a merged PR's remote head branch after close only when:

- the PR was merged
- the PR targets the repository default branch
- the head branch is in the same repo, not a fork
- the head branch is not the default branch

Closed PR events skip normal verification. The branch-cleanup job is the only
CI job with `contents: write`; verification remains read-only.

## Consequences

- Merged task branches are removed from the remote automatically.
- Branch lists stay focused on active/intentionally retained work.
- Fork branches and default branches are never deleted.
- Failed cleanup leaves the merge intact; stale branch may need manual removal.
- Branch-retention policy changes should update this ADR and workflow together.

## Alternatives

- Enable repository-level auto-deletion: simpler, less visible to agents.
- Rely on manual deletion: works but is easy to miss.
- Delete every merged branch regardless of target/fork: rejected; deletion must
  be scoped to same-repo default-branch PRs.
