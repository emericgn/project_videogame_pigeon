# Release Packaging

Release packaging is private by default. The current release flow produces a
validated browser build artifact, but it does not deploy to public hosting.

## Local Validation

Run these commands before cutting or debugging a release package:

```sh
npm run typecheck
npm run lint
npm run test
npm run build
```

`npm run build` writes the playable browser bundle to `dist/`.

## GitHub Actions Package

The `Release Package` workflow runs on:

- manual `workflow_dispatch`
- pushed version tags matching `v*`

The workflow:

1. installs dependencies with `npm ci`
2. runs `npm run typecheck`
3. runs `npm run lint`
4. runs `npm run test`
5. runs `npm run build`
6. uploads `dist/` as a workflow artifact

The artifact is intended for private review, archival, or handoff. It should be
downloaded from the workflow run rather than served from a public URL.

## Deployment Policy

There is no accepted deployment target yet. Do not add public hosting, tunnels,
analytics, telemetry, deployment secrets, or publish steps to the release
workflow without a follow-up ADR and explicit project approval.

Future deployment work should document:

- hosting provider and access model
- secret handling and required permissions
- build artifact provenance
- rollback process
- public or private availability
