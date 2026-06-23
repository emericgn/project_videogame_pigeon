# 0005. Release Packaging And Deployment

Status: Accepted
Date: 2026-06-22

## Context

The private repo needs reproducible browser-playable release artifacts. No
public hosting target is accepted, and ADR 0003 forbids unreviewed public
tunnels, secrets, or telemetry. ADR 0002 already provides npm, Vite,
TypeScript, and Vitest.

## Decision

Add a GitHub Actions release-packaging workflow for manual dispatch and `v*`
tag pushes. It runs `npm ci`, `typecheck`, `lint`, `test`, and `build`, then
uploads generated `dist/` as a private workflow artifact.

Deployment is package-only until a future ADR or project instruction accepts a
target. The workflow must not expose public URLs, create tunnels, require
secrets, or add telemetry. Document the process in `docs/release.md`, including
local validation, artifact handling, and the future-ADR requirement for public
deployment.

## Consequences

- Release candidates produce reproducible artifacts from the same commands used
  locally and in CI.
- The game can be inspected or handed off from `dist/` without public
  infrastructure.
- Manual/tag runs need only source read access and artifact upload permissions.
- Public hosting remains blocked until security, access, and rollback posture
  are documented.

## Alternatives

- Auto-deploy to GitHub Pages/static hosting: rejected until a public target is
  accepted.
- Attach build output to GitHub Releases: deferred until versioning/release
  ownership is defined.
- Add a custom packaging script: unnecessary while Vite emits `dist/`.
- Keep packaging local only: rejected because review/handoff need a consistent
  artifact.
