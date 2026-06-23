# 0004. Branch And Pull Request Workflow

Status: Accepted
Date: 2026-06-22
Amended by: ADR 0016

## Context

The repository is developed by multiple agents on a private GitHub project. The
existing workflow asks agents to keep branches and PRs small, but it does not
explicitly require every implemented change to be isolated before editing or
reviewed through a pull request before merge.

Unreviewed direct changes on `main` make it harder to separate agent work,
preserve unrelated user edits, validate commands run for each change, and
review security or gameplay impact before changes become part of the primary
branch.

## Decision

Every implemented change must start on a fresh task branch before editing,
unless the agent is already on a dedicated branch for that exact change.

Implemented changes must be delivered through a pull request and merged to
`main` before the task is considered complete. This applies to new chats and
subagents: subagents may make scoped edits, but the coordinating agent must
integrate the work, create or update the PR, and merge it to `main`.

Agents must not commit directly to `main`. If a pull request cannot be created
or merged because of conflicts, failed checks, permissions, or missing user
approval for a required external action, the agent must report the blocker and
leave the branch or pull request clearly identified.

Branches and pull requests should stay small: one feature, fix, or decision per
PR. Agents must identify pre-existing unrelated workspace changes and avoid
mixing them into the task branch or PR.

## Consequences

- Each change has a reviewable branch, validation notes, and PR boundary.
- `main` stays protected from accidental direct commits and mixed agent work.
- Agents need to check branch and workspace state before editing.
- Small documentation-only changes carry a little more workflow overhead, but
  gain the same traceability as code changes.

## Alternatives

- Commit directly to `main`: faster for trivial edits, but weakens review,
  traceability, and protection against mixed unrelated changes.
- Reuse a long-running shared agent branch: reduces branch churn, but makes PRs
  harder to review and increases conflict risk between unrelated tasks.
- Make PRs optional for documentation-only changes: convenient, but creates
  inconsistent workflow expectations for agents.
