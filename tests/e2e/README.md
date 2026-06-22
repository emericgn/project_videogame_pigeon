# E2E Tests

Playwright smoke tests run against the local Vite preview server from
`playwright.config.ts`.

The playable-loop smoke spec uses `/?e2e=1`, which enables
`window.__PARIS_PIGEON_DEBUG__`. The scene should keep that debug object updated
with stable browser-visible state instead of Phaser internals:

- `questState`, `objective`, and `completed`
- `playerPosition`
- `activePrompt`
- `interactables` with `id`, `x`, `y`, `interactionRadius`, and optional
  `enabled`
