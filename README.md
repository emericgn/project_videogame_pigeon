# Paris Pigeon Adventure

A browser-based 2.5D adventure game about a pigeon in Paris, spanning city,
metro, restaurant, and nature zones. The game should stay funny, story-led, and
quest-driven while keeping engine systems separate from replaceable content,
visual themes, audio themes, player appearance, and equipment.

## Current Phase

This repository has completed P0 foundation work and now contains the P1 core
prototype for the first playable Rue des Miettes slice. The active roadmap
lives in `TODO.md`. Before adding implementation code, contributors should work
from a TODO item, issue, spec, or accepted ADR.

The browser engine and architecture decision is tracked in ADR `0001`
(`docs/adr/0001-*.md`). If that ADR does not exist yet, create and accept it
before choosing the stack, build tooling, or runtime architecture.

## Documentation

- `docs/README.md` - documentation map.
- `VISUAL_ASSET_IMPORT_GUIDE.md` - human-readable workflow for importing your
  own visual assets and knowing what files or records to produce.
- `docs/EXTERNAL_ASSET_WANTED_LIST.md` - owner-facing list of missing external
  art packs/assets needed to replace removed generated drafts.
- `docs/specs/README.md` - specs area and expected spec locations.
- `docs/adr/README.md` - ADR format and decision process.
- `docs/asset-policy.md` - asset sourcing, licensing, and attribution rules.
- `docs/contributing.md` - contribution workflow for humans and agents.

## Development

The project stack is npm, Vite, TypeScript, Phaser 3, Vitest, ESLint, and
Playwright. The stack decision is tracked in ADR `0002`
(`docs/adr/0002-*.md`).

Install dependencies with:

```sh
npm install
```

Common commands:

```sh
npm run dev
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

GitHub Actions runs `npm ci`, typecheck, lint, unit tests, and build on pull
requests and pushes to `main`. Playwright is configured for local browser smoke
tests with `npm run test:e2e`.
