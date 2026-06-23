# 0011. Partial Task Handoff

Status: Accepted
Date: 2026-06-23

## Context

Agents may stop with work partially implemented because of time, failed checks,
conflicts, missing approvals, unclear requirements, or external blockers. The
project already uses `TODO.md` as the shared roadmap, but existing instructions
do not explicitly require agents to write resume-ready handoff notes when a
task is incomplete.

Without a durable handoff rule, another agent may need to rediscover the task
state from branch diffs, terminal history, or chat context. That increases the
risk of duplicate work, missed blockers, mixed unrelated changes, or incorrect
completion claims.

## Decision

When a task is not fully finished or is only partially implemented, agents must
update `TODO.md` before handing off or ending the session.

The update must add or revise an unchecked item under the relevant roadmap
section with enough context for another agent to resume safely:

- current status
- remaining work
- relevant files, branches, or pull requests
- validation already run
- known blockers or risks
- the next concrete step

Agents must not mark a partially completed task as complete. If a branch or PR
exists, `TODO.md` should identify it so future work can continue from the right
place.

## Consequences

- Incomplete work becomes visible in the project roadmap instead of being
  buried in chat history or local diffs.
- Future agents can resume with the right files, blockers, and validation
  context.
- `TODO.md` may contain more operational detail, but only for unfinished work
  that needs handoff.
- Agents need to spend a small amount of time maintaining TODO context before
  stopping on incomplete work.

## Alternatives

- Rely on final chat summaries only. This was rejected because future agents may
  not have the full conversation context.
- Put handoff notes only in PR descriptions. This is useful but insufficient
  when a PR cannot be opened or when the next agent starts from `TODO.md`.
- Leave partial work undocumented until someone asks. This was rejected because
  it makes incomplete work harder to find and safely resume.
