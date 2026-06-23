# 0002. Project Stack And CI

Status: Accepted
Date: 2026-06-22

## Context

ADR 0001 selects Phaser 3 with TypeScript but leaves package management, build,
tests, linting, typechecking, and CI open. The repo needs a small shared stack
for browser runtime work, deterministic engine/content tests, and GitHub
Actions checks from a committed lockfile.

## Decision

- Use npm with committed `package-lock.json`.
- Use Vite for local dev server and production builds.
- Use Phaser 3 as selected by ADR 0001.
- Use Vitest for unit tests, ESLint for linting, TypeScript compiler for
  typechecking, and Playwright for future browser smoke tests.
- CI runs `npm ci`, typecheck, lint, unit tests, and build on PRs and pushes to
  `main`. Playwright is configured but not required in CI until a playable loop
  exists.

## Consequences

- npm and `package-lock.json` give agents and CI one dependency graph.
- Vite keeps the browser app simple and fast to iterate.
- Vitest covers deterministic runtime/content logic without a browser.
- ESLint and TypeScript set a maintainable typed baseline.
- Playwright is ready for P4 smoke coverage without blocking P0 on browser
  binary installs.
- Local and CI verification commands stay aligned.

## Alternatives

- pnpm/Yarn: capable, but npm avoids extra setup.
- Webpack/Rollup-only: viable, but Vite is lighter for this scaffold.
- Jest: common, but Vitest fits Vite's module model with less config.
- Cypress: viable, but Playwright better fits future cross-browser gameplay
  smoke tests.
