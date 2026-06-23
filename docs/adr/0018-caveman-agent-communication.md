# 0018. Caveman Agent Communication

Status: Accepted
Date: 2026-06-23

## Context

Agent sessions repeatedly load repository instructions and produce frequent
progress updates, PR notes, and final summaries. The project owner requested on
2026-06-23 that agents create the `caveman` skill from
`JuliusBrussee/caveman` and require all agents to use it from now on.

The upstream skill is an output-compression communication rule, not an engine,
dependency, content, asset, or security automation change. It should reduce
verbosity without changing technical correctness or repository safety gates.

## Decision

Agents working in this repository must use the `$caveman` skill for agent
communication by default.

The skill compresses prose by removing filler while preserving exact technical
content, including code, commands, file paths, API names, function names,
commit keywords, and error strings. It must preserve the user's language.

Agents may temporarily use normal precise prose when compression could make
safety, approvals, irreversible actions, ordered instructions, or other
ambiguous guidance less clear. Required generated artifacts such as code,
commits, PR descriptions, ADRs, documentation, and review findings should keep
their normal professional format.

## Consequences

- Agent updates and final responses should be shorter by default.
- Repository instructions explicitly depend on the user's personal Codex skill
  installation at `~/.codex/skills/caveman`.
- Safety and clarity requirements still override compression.
- Future changes to always-on agent communication policy should update this
  ADR and `AGENTS.md` together.

## Alternatives

- Rely on each user prompt to request brevity. This was rejected because the
  owner requested an always-on policy for all future agents.
- Copy the full upstream installer behavior into the repository. This was
  rejected because the project only needs the communication skill, not
  cross-agent install scripts or statusline tooling.
- Compress `AGENTS.md` directly with a rewrite. This was rejected for this task
  because the requested change is skill use, and broad instruction compression
  is tracked separately under P8.16.
