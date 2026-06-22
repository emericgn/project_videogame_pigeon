# 0002. Project Stack And CI

Status: Accepted
Date: 2026-06-22

## Context

ADR 0001 accepts Phaser 3 with TypeScript for the browser game runtime, but it
does not choose package management, build tooling, validation commands, or CI.
The repository needs a small, consistent stack before gameplay agents add
runtime systems, browser smoke tests, or content validation.

The stack must support a browser-based Phaser app, fast local iteration,
deterministic unit tests for engine and content logic, linting, typechecking,
and GitHub Actions checks that work from a committed lockfile.

## Decision

Use npm as the package manager with a committed `package-lock.json`.

Use Vite as the local dev server and production build tool for the TypeScript
browser app. Use Phaser 3 as the runtime dependency selected by ADR 0001.

Use Vitest for deterministic unit tests, ESLint for linting, TypeScript's
compiler for typechecking, and Playwright as the future browser smoke-test
harness. The first CI workflow runs `npm ci`, typecheck, lint, unit tests, and
build on pull requests and pushes to `main`. Playwright is installed and
configured, but browser smoke tests are not part of CI until the game has a
playable browser loop to validate.

## Consequences

- npm and `package-lock.json` give all agents and CI a shared dependency graph.
- Vite keeps the browser app simple while supporting fast local iteration and a
  production build.
- Vitest can cover deterministic runtime and content logic without a browser.
- ESLint and TypeScript establish a baseline for maintainable typed code before
  gameplay systems grow.
- Playwright is ready for P4 browser smoke coverage without blocking the P0
  stack on browser binary installation in every validation run.
- CI intentionally repeats the local verification commands so PR validation and
  local agent validation stay aligned.

## Alternatives

- pnpm or Yarn: both are capable, but npm is already available with Node and
  avoids extra package-manager setup for early contributors and CI.
- Webpack or Rollup-only setup: both can build browser apps, but Vite provides
  the lighter dev-server path for this Phaser TypeScript scaffold.
- Jest: widely used for unit tests, but Vitest integrates directly with Vite's
  module model and keeps config smaller.
- Cypress for browser smoke tests: viable, but Playwright has strong cross-
  browser automation and fits future smoke tests for loading and gameplay loops.
