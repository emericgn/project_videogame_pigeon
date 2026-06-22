# 0003. Local Security And Command Safety

Status: Accepted
Date: 2026-06-22

## Context

The project is developed by Codex and sub-agents on a private repository from a
user-owned laptop. Agents will install packages, run tests, start browser dev
servers, inspect generated code, and process external content. Those actions can
create risk if untrusted scripts, binaries, dependencies, or network exposure
are treated as safe by default.

The repository needs an explicit security posture so agents can move quickly
without running potentially dangerous code locally.

## Decision

Make local safety and security a primary agent workflow rule.

Agents must treat external inputs as untrusted, avoid opaque execution, prefer
reviewed project scripts, keep servers local by default, protect secrets, and
record security-relevant validation. New or changed dependencies require a trust
check covering maintenance, license, lockfile impact, browser fit, and audit
results where practical. Risky execution requires explicit user approval.

## Consequences

- Agents have a clear default when a task asks them to run downloaded,
  generated, or unfamiliar code: inspect first, execute only when justified.
- Dependency and tooling changes carry a small review burden, but reduce the
  chance of running hostile lifecycle scripts or unnecessary binaries.
- Local dev remains private by default because public exposure and telemetry
  require explicit approval.
- PRs and final reports should include security notes when commands,
  dependencies, or server exposure materially affect local safety.

## Alternatives

- Trust package-manager defaults and generated commands: faster, but unsafe for
  agentic work on a personal laptop.
- Ban all new dependencies or script execution: safer in isolation, but too slow
  for a browser game that should reuse reliable libraries.
- Rely on CI only for safety: insufficient because local commands still run
  before CI and may access the user's machine or private repository.
