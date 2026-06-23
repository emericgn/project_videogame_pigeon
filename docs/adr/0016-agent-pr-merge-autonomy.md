# 0016. Agent Pull Request Merge Autonomy

Status: Accepted
Date: 2026-06-23
Amends: ADR 0004

## Context

ADR 0004 requires task branches and PRs. The workflow still requires user
confirmation for key workflow changes and explicit approval for risky external
actions, but routine PR approval is not intended as a manual handoff. On
2026-06-23 the owner confirmed agents should create a new branch for each task
and merge completed PRs to `main` without separate PR approval.

## Decision

Agents must create a fresh branch for every new task before editing unless the
current branch is already dedicated to that exact task.

For completed task work, agents may create, update, and merge PRs without
separate user approval once requirements are clear, validation ran, required
checks pass, and the repo-local `JeanMichelChien` GitHub identity is verified.

After merge, agents must switch the worktree back to `main`, fetch
`origin/main`, and fast-forward local `main` before starting another task or
deleting local task branches.

This autonomy covers only the PR lifecycle. It does not remove confirmation
requirements for unclear requirements, key changes, risky external actions,
public exposure, dependency trust decisions, secrets, privileged automation, or
other safety-sensitive work.

If merge cannot proceed because of conflicts, failed checks, permissions, wrong
GitHub identity, or missing approval for a separate required external action,
report the blocker and identify the branch/PR.

## Consequences

- Small task branches and PRs remain mandatory.
- Completed, validated work can land without routine PR approval.
- Post-merge cleanup starts from current `main`.
- The owner still controls requirements and safety-sensitive actions outside
  routine PR lifecycle.
- PR notes remain the audit trail for validation, scope, screenshots, and gaps.

## Alternatives

- Require user approval before every merge: slower and conflicts with owner
  workflow.
- Allow direct commits to `main`: rejected by ADR 0004.
- Reuse long-running branches: rejected due to conflict and scope risk.
