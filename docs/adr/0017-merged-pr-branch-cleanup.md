# 0017. Merged Pull Request Branch Cleanup

Status: Accepted
Date: 2026-06-23

## Context

The repository requires every implemented change to land through a pull request,
and agents create many short-lived branches for small tasks. Leaving merged
remote branches around makes branch lists noisy and increases the chance that
future agents inspect or reuse stale work.

GitHub can delete branches automatically through repository settings, but this
repository keeps workflow behavior explicit in versioned files where agents can
review permissions, conditions, and security posture. ADR 0003 requires narrow
permissions and local safety by default.

## Decision

The CI workflow deletes a merged pull request's remote head branch after the
pull request is closed, but only when all of these conditions are true:

- The pull request was merged.
- The pull request targets the repository default branch.
- The head branch lives in the same repository, not a fork.
- The head branch is not the default branch.

The normal verification job skips closed pull request events. The branch cleanup
job is the only CI job with `contents: write`; verification remains read-only.

## Consequences

- Merged task branches are removed from the remote automatically.
- Branch lists stay focused on active or intentionally retained work.
- Fork branches and default branches are never deleted by this workflow.
- Failed cleanup leaves the merge intact, but the stale branch may need manual
  deletion.
- Changes to branch retention policy should update this ADR and the workflow
  together.

## Alternatives

- Enable GitHub's repository-level automatic branch deletion. This is simpler,
  but the behavior would be less visible to future agents reviewing the repo.
- Let agents delete branches manually after merge. This works, but it is easy
  to miss during multi-agent PR work.
- Delete every merged branch regardless of target or fork. This was rejected
  because branch deletion should stay scoped to same-repository default-branch
  PRs.
