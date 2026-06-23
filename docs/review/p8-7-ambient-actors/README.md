# P8.7 Animated Ambient Actors Review

Date: 2026-06-23

Scope: future P8.7 implementation evidence for non-interactive animated
ambient actors governed by ADR `0015`.

## Current Status

- Contract and TODO breakdown are documented.
- No runtime code, source assets, processed assets, atlas outputs, or gameplay
    wiring have been changed by this planning pass.
- Screenshots should be added here only after an implementation PR renders
    reviewed ambient actors in gameplay.

## Required Evidence

- Desktop and narrow/mobile viewport screenshots for every zone touched by the
    implementation.
- Reduced-motion comparison notes showing static, slower, or low-amplitude
    fallbacks.
- Validation commands run, including contract/unit coverage and browser smoke
    checks for core play.
- Asset approval notes proving every wired actor sprite is approved for this
    project scope.
- Explicit Stalingrad tone review before any homeless pack actor appears in
  gameplay.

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
