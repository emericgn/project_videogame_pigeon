# Architecture Decision Records

ADRs capture decisions that are hard to reverse or that other agents will build
on: engine choice, dependencies, tooling, data contracts, content pipelines,
save format, testing strategy, deployment, security, and agent workflow.

## Required First ADR

ADR `0001` owns the browser game engine and architecture decision. If no
`0001-*.md` file exists in this directory, create it before selecting the stack
or adding runtime code.

## Format

Name files as `NNNN-short-title.md`, for example
`0001-browser-game-engine-and-architecture.md`.

Each ADR should include:

- `Status:` `Proposed`, `Accepted`, `Deprecated`, `Superseded`, or `Rejected`
- `Date: YYYY-MM-DD`
- `Context`
- `Decision`
- `Consequences`
- `Alternatives`

Do not delete old ADRs. If a decision changes, create a new ADR and mark the
old one as superseded.

## Decision Index

Accepted decisions are ADR files in this directory with `Status: Accepted`.
