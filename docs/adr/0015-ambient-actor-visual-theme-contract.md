# 0015. Ambient Actor Visual Theme Contract

Status: Accepted
Date: 2026-06-23

## Context

P8.7 will add animated ambient actors to make Paris zones feel lived in without
turning background movement into new quest, collision, combat, or save systems.
ADR 0001 assigns sprites and animation definitions to visual themes, while ADR
0007 and ADR 0010 keep quest content and tone in content packs and specs. The
current visual theme already supports static non-blocking world sprites, but it
does not define animated ambient actor data.

The owner also instructed that any Stalingrad homeless pack use needs an
explicit tone constraint before runtime wiring. Existing Stalingrad guidance
allows rough-edged station texture, including the term `crackhead` where the
setting calls for it, but rejects flat cruelty.

## Decision

Ambient actors are non-interactive authored data split between content packs and
visual themes.

Content data may define where an ambient actor appears, its stable id, target
zone, broad role or tone tags, and optional behavior preset such as idle,
shuffle, pace, or crowd loop. Visual themes own the sprite assets, animation
sets, frame timing, origin, scale, depth offsets, and reduced-motion fallback
for those logical actors. Runtime code resolves those definitions into visible
actors for the active scene.

Ambient actors must not be interactables, blockers, hazards, quest objectives,
dialogue speakers, inventory sources, enemies, or save-file entities. Their
runtime state is derived from content and theme data on scene load. Frame
indices, timers, positions, and loop progress are not saved, and P8.7 must not
require a save schema change.

Reduced motion is part of the contract. Every ambient actor animation that adds
noticeable looping movement must have a static, slower, or low-amplitude
fallback when the player enables reduced motion. Ambient actors must not use
rapid flashing, camera shake, or motion that hides navigation, hazards, exits,
or quest feedback.

For Stalingrad, any homeless pack actor approved by the owner for this personal
project may only be used after explicit tone review as non-interactive ambient
station texture. It must not be framed as a combat enemy, loot source, hazard,
quest blocker, or one-note punchline. Comedy should target broken machines,
bureaucracy, public certainty, and pigeon misunderstanding rather than people
living rough.

## Consequences

- Ambient movement can enrich zones while keeping quests, saves, collision, and
    interaction systems stable.
- Themes can replace actor art and animation without rewriting story or quest
    logic.
- Content packs can choose where ambient actors belong without importing Phaser
    assets or animation code.
- No save migration is needed for P8.7 because ambient actor state is derived
    and disposable.
- Validation needs to cover schema references, approval gates, reduced-motion
    behavior, depth/readability, and Stalingrad tone review before screenshots
    are accepted.

## Alternatives

- Store ambient actors as regular NPCs. Rejected because P8.7 only needs
    background life and should not imply dialogue, interaction, quest, or save
    behavior.
- Put animated actors directly in scene code. Rejected because it would bypass
    the modular content/theme boundary and make replacement harder.
- Persist ambient actor positions and animation progress. Rejected because
    ambient actors do not affect gameplay state and save files should remain
    focused on player, quest, world, settings, and inventory state.
- Ignore reduced motion for background animation. Rejected because accessibility
    settings must apply to visible motion-heavy presentation, not only player
    movement.
