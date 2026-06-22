# 0005. Release Packaging And Deployment

Status: Accepted
Date: 2026-06-22

## Context

The project needs a repeatable way to validate production builds and preserve
browser-playable release artifacts. The repository is private, there is no
accepted public hosting target, and ADR 0003 requires local and repository
safety by default: no public tunnels, no unreviewed secrets, and no telemetry.

ADR 0002 already establishes npm, Vite, TypeScript, and Vitest as the project
stack. Release packaging should reuse those commands instead of introducing a
new deployment system before a target exists.

## Decision

Add a GitHub Actions release packaging workflow that runs on manual dispatch and
version tag pushes matching `v*`. The workflow installs dependencies with
`npm ci`, runs the existing `typecheck`, `lint`, `test`, and `build` commands,
then uploads the generated `dist/` directory as a private workflow artifact.

Deployment is package-only until a deploy target is explicitly accepted in a
future ADR or project instruction. The release workflow must not expose public
URLs, create tunnels, require secrets, or add telemetry.

Document the release process in `docs/release.md`, including local validation,
artifact handling, and the requirement for a future ADR before public
deployment.

## Consequences

- Release candidates get a reproducible build artifact from the same validation
  commands used locally and in CI.
- The game can be inspected or handed off from a packaged `dist/` artifact
  without creating public infrastructure.
- Tag and manual release runs are safe for a private repository because they
  require only read access to source code and artifact upload permissions.
- Public hosting remains blocked until the project chooses a deployment target
  and documents its security, access, and rollback posture.

## Alternatives

- Deploy automatically to GitHub Pages or another static host: rejected because
  no public deployment target has been accepted and the repository should stay
  private by default.
- Attach build output to GitHub Releases: deferred until versioning and release
  ownership are defined.
- Add a custom packaging script: rejected for now because Vite already emits
  the required browser artifact in `dist/`.
- Keep packaging local only: rejected because it would not provide a consistent
  artifact for review or handoff.
