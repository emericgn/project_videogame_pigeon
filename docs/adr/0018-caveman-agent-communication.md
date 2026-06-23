# 0018. Caveman Agent Communication

Status: Accepted
Date: 2026-06-23

## Context

Agents often load repo instructions and write frequent updates, PR notes, and
summaries. On 2026-06-23 the owner requested the `caveman` skill from
`JuliusBrussee/caveman` and required all future agents to use it.

The upstream skill is an output-compression rule, not an engine, dependency,
content, asset, or security automation change. It should reduce verbosity
without changing technical correctness or safety gates.

## Decision

Agents working in this repo must use `$caveman` for agent communication by
default.

The skill removes filler while preserving exact technical content: code,
commands, file paths, API/function names, commit keywords, error strings, and
the user's language.

Agents may temporarily use normal precise prose when compression could reduce
clarity around safety, approvals, irreversible actions, ordered instructions, or
ambiguity. Generated artifacts such as code, commits, PR descriptions, ADRs,
docs, and review findings keep their normal professional format.

## Consequences

- Agent updates and final responses are shorter by default.
- Repo instructions depend on the personal skill at `~/.codex/skills/caveman`.
- Safety and clarity override compression.
- Future always-on communication policy changes must update this ADR and
  `AGENTS.md` together.

## Alternatives

- Rely on prompts to request brevity: rejected because the owner requested an
  always-on policy.
- Copy the upstream installer into the repo: rejected; this project only needs
  the communication skill, not installer/statusline tooling.
- Compress `AGENTS.md` only: rejected for that task because the requested change
  was skill use; broad instruction compression is P8.16.
