# 0016. Agent Pull Request Merge Autonomy

Status: Accepted
Date: 2026-06-23
Amends: ADR 0004

## Context

ADR 0004 requires every implemented change to start on a task branch and land
through a pull request before the task is complete. The agent workflow also
requires user confirmation for key workflow changes and explicit approval for
risky external actions, but routine pull request approval is not meant to be a
manual handoff point for this repository.

The project owner confirmed on 2026-06-23 that agents should create a new
branch for every new task and merge completed task pull requests to `main`
without waiting for separate user approval of the pull request.

## Decision

Agents must create a fresh branch for every new task before editing unless the
current branch is already dedicated to that exact task.

For completed task work, agents may create, update, and merge their pull
requests without separate user approval once task requirements are clear,
validation has run, required checks pass, and the repository-local
`JeanMichelChien` GitHub identity has been verified.

After merging a pull request, agents must switch the worktree back to `main`,
fetch `origin/main`, and fast-forward local `main` before starting another task
or deleting local task branches.

This autonomy applies only to the pull request lifecycle. It does not remove
requirements to ask for confirmation on unclear requirements, key changes, risky
external actions, public exposure, dependency trust decisions, secrets,
privileged automation, or other safety-sensitive work.

If a pull request cannot be created or merged because of conflicts, failed
checks, permissions, wrong GitHub identity, or missing approval for a separate
required external action, agents must report the blocker and leave the branch or
pull request clearly identified.

## Consequences

- Small task branches and pull requests remain mandatory.
- Completed, validated work can land without waiting for routine PR approval.
- Post-merge local cleanup starts from the current default branch instead of a
  stale task checkout.
- The owner still controls requirements, safety-sensitive actions, and explicit
  confirmation points outside the routine PR lifecycle.
- Agents must keep PR notes useful because the PR remains the audit trail for
  validation, scope, screenshots, and known gaps.

## Alternatives

- Require user approval before every merge. This preserves a manual gate but
  slows small validated tasks and conflicts with the owner's stated workflow.
- Allow direct commits to `main`. This was rejected by ADR 0004 because it
  weakens reviewability and makes unrelated agent work harder to separate.
- Reuse long-running branches for multiple tasks. This was rejected because it
  increases conflict risk and makes PR scope harder to audit.
