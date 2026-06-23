# 0015. Ambient Actor Visual Theme Contract

Status: Accepted
Date: 2026-06-23

## Context

P8.7 adds animated ambient actors to make zones feel lived-in without creating
new quest, collision, combat, or save systems. ADR 0001 assigns sprites and
animations to visual themes; ADR 0007 and ADR 0010 keep quest content/tone in
content packs/specs. Existing themes support static non-blocking sprites but
not animated ambient actors.

The owner requires explicit tone review before any Stalingrad homeless pack use.
Existing guidance allows rough station texture, including `crackhead` where the
setting calls for it, but rejects flat cruelty.

## Decision

Ambient actors are non-interactive authored data split between content packs and
visual themes.

Content may define placement, stable id, target zone, role/tone tags, and
optional behavior preset (`idle`, `shuffle`, `pace`, `crowd loop`). Visual
themes own sprite assets, animations, frame timing, origin, scale, depth
offsets, and reduced-motion fallback. Runtime resolves definitions for the
active scene.

Ambient actors must not be interactables, blockers, hazards, quest objectives,
dialogue speakers, inventory sources, enemies, or save-file entities. State is
derived on scene load; frame indices, timers, positions, and loop progress are
not saved. P8.7 must not require a save schema change.

Reduced motion is required. Noticeable loops need static, slower, or
low-amplitude fallbacks. Ambient actors must not flash rapidly, shake the
camera, or hide navigation, hazards, exits, or quest feedback.

Stalingrad homeless-pack actors approved for this personal project may be used
only after explicit tone review as non-interactive ambient station texture. They
must not be combat enemies, loot sources, hazards, quest blockers, or one-note
punchlines. Comedy targets broken machines, bureaucracy, public certainty, and
pigeon misunderstanding, not people living rough.

## Consequences

- Ambient movement enriches zones without changing quests, saves, collision, or
  interaction systems.
- Themes can replace actor art/animation without rewriting story logic.
- Content packs choose placements without importing Phaser assets/code.
- No save migration is needed because ambient state is derived/disposable.
- Validation covers schema references, approval gates, reduced motion,
  depth/readability, and Stalingrad tone review.

## Alternatives

- Model ambient actors as NPCs: rejected; P8.7 needs background life, not
  dialogue/quest/save behavior.
- Put actors in scene code: rejected; bypasses content/theme modularity.
- Persist positions/animation progress: rejected; actors do not affect gameplay
  state.
- Ignore reduced motion: rejected; accessibility applies to visible background
  motion.
