# 0011. Partial Task Handoff

Status: Accepted
Date: 2026-06-23

## Context

Agents may stop with partially implemented work because of time, checks,
conflicts, missing approvals, unclear requirements, or blockers. Without a
durable handoff, the next agent must infer state from diffs, terminal history,
or chat, increasing duplicate work and incorrect completion claims.

## Decision

Before ending or handing off unfinished work, update `TODO.md` with an
unchecked item in the relevant roadmap section. Include:

- current status
- remaining work
- relevant files, branches, or PRs
- validation already run
- known blockers or risks
- next concrete step

Do not mark partial work complete. If a branch or PR exists, identify it in
`TODO.md`.

## Consequences

- Incomplete work is visible in the roadmap, not buried in chat/local diffs.
- Future agents can resume with files, blockers, and validation context.
- `TODO.md` may contain operational detail, but only for unfinished work.
- Agents spend a small amount of time maintaining resume context.

## Alternatives

- Rely on final chat summaries: rejected; future agents may lack context.
- Put handoff only in PR descriptions: insufficient when no PR exists or agents
  start from `TODO.md`.
- Leave partial work undocumented: rejected; unsafe to resume.
