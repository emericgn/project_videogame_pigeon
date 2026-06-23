# P8.7 Animated Ambient Actors Review

Date: 2026-06-23

Scope: P8.7 implementation evidence for non-interactive animated ambient actors
governed by ADR `0015`.

## Current Status

- Contract and TODO breakdown are documented.
- Runtime animation support, content ambient actor metadata, default-theme actor
    placements, and the Stalingrad station-regular asset import are implemented
    on `p8-7-animated-ambient-actors`.
- Desktop and mobile screenshot evidence has been captured for every zone with
    P8.7 ambient actors. A reduced-motion Stalingrad comparison is included.

## Required Evidence

- Desktop and narrow/mobile viewport screenshots for every zone touched by the
    implementation: `desktop-rue-des-miettes.png`,
    `mobile-rue-des-miettes.png`, `desktop-bois-vincennes.png`,
    `mobile-bois-vincennes.png`, `desktop-catacombes.png`,
    `mobile-catacombes.png`, `desktop-marais.png`, `mobile-marais.png`,
    `desktop-quais.png`, `mobile-quais.png`, `desktop-stalingrad.png`,
    `mobile-stalingrad.png`, `desktop-ratp.png`, `mobile-ratp.png`,
    `desktop-republique.png`, and `mobile-republique.png`.
- Reduced-motion comparison: `desktop-stalingrad-reduced-motion.png`.
- Validation commands run for this pass:
    `npm run test -- tests/unit/contentPack.test.ts tests/unit/contentValidation.test.ts tests/unit/visualTheme.test.ts`,
    `npm run typecheck`, `npm run lint`, `npm run test`,
    `npm run assets:validate`, `npm run assets:atlas:check`,
    `npm run build`, `npm run performance:budgets`,
    `npm run test:e2e -- tests/e2e/player-visual-asset.spec.ts`, and
    `npm run test:e2e -- --workers=1`.
- Wired actor sprites are project-approved only and remain non-commercial until
    commercial rights are reverified.
- Vite `assetsInlineLimit` is set to 22 KiB so the small first-load actor
    sheets do not add separate runtime requests; larger art still emits as
    files and should be split or deferred before use.
- Stalingrad uses only
    `craftpix-stalingrad-station-regular-1-idle-128x128-sheet` as
    non-interactive station texture; attack, hurt, dead, special, jump, and run
    states remain excluded from runtime.

## Review Checklist

- Ambient actors are visible but do not block movement, steal focus from
    interaction prompts, or obscure quest feedback.
- Actors are depth-sorted correctly against the player, props, blockers, and
    foreground decorations.
- Actors are non-interactive and absent from save data, quest progression,
    dialogue speaker state, inventory grants, and debug objectives.
- Reduced motion keeps the scene readable without motion-heavy loops.
- Stalingrad actor use, if any, follows ADR `0015` and keeps comedy aimed at
    systems and pigeon misunderstanding rather than people living rough.
