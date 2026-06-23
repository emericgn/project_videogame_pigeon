# 0004. Branch And Pull Request Workflow

Status: Accepted
Date: 2026-06-22
Amended by: ADR 0016

## Context

Multiple agents work on a private GitHub project. Direct changes on `main`
mix agent work, hide validation context, risk unrelated user edits, and weaken
review of security/gameplay impact.

## Decision

Every implemented change starts on a fresh task branch before editing unless
already on a branch for that exact change. Every implemented change lands
through a PR merged to `main` before it is complete.

This applies to new chats and subagents: subagents may make scoped edits, but
the coordinator integrates, creates/updates the PR, and merges it. Agents must
not commit directly to `main`. If PR creation/merge is blocked by conflicts,
failed checks, permissions, or missing approval for a separate external action,
report the blocker and identify the branch/PR.

Keep branches and PRs small: one feature, fix, or decision. Identify
pre-existing unrelated workspace changes and do not mix them into the task PR.

## Consequences

- Each change has a reviewable branch, validation notes, and PR boundary.
- `main` is protected from direct commits and mixed agent work.
- Agents must check branch/workspace state before editing.
- Even docs-only changes carry PR overhead for consistent traceability.

## Alternatives

- Commit directly to `main`: faster, but weakens review and traceability.
- Reuse shared long-running branches: less branch churn, more conflicts and
  unclear PR scope.
- Make docs-only PRs optional: convenient, but inconsistent for agents.
