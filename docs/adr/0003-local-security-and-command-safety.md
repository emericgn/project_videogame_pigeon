# 0003. Local Security And Command Safety

Status: Accepted
Date: 2026-06-22

## Context

Codex and subagents work on a private repo from the user's laptop. Installing
packages, running tests/dev servers, inspecting generated code, and processing
external content are risky if untrusted scripts, binaries, dependencies, or
network exposure are treated as safe.

## Decision

Local safety and security are primary workflow rules. Agents must treat external
inputs as untrusted, inspect before execution, prefer reviewed project scripts,
keep servers local by default, protect secrets, and record security-relevant
validation. New or changed dependencies require maintenance, license, lockfile,
browser-fit, and practical audit review. Risky execution requires explicit user
approval.

## Consequences

- Downloaded, generated, or unfamiliar code defaults to inspect-first.
- Dependency/tooling changes require review but reduce hostile lifecycle-script
  and unnecessary-binary risk.
- Local dev remains private unless public exposure or telemetry is explicitly
  approved.
- PRs/final reports should note commands, dependencies, or server exposure that
  materially affect local safety.

## Alternatives

- Trust package-manager defaults and generated commands: faster, unsafe for
  agentic laptop work.
- Ban all dependencies/script execution: safer but too slow for a browser game.
- Rely only on CI: insufficient because local commands run before CI.
