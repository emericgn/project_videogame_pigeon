# Asset TODO

Prioritized vertical-slice backlog for beautiful, mobile-readable pixel art.
Statuses are `missing`, `placeholder`, `draft`, or `approved`. No item may move
to `approved` until its processed file exists, provenance is recorded in
`assets/licenses/asset_manifest.json`, required attribution is recorded, and
`approved_for_commercial_use` is `true`.

## Player

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Idle | P0 | draft | 32 x 48 px | Draft exists at `assets/processed/characters/player-idle-32x48.png`; needs owner review before gameplay use. |
| Run | P0 | draft | 6 frames, 32 x 48 px each | Draft exists at `assets/processed/characters/player-run-32x48-sheet.png`; refine stride and silhouette later. |
| Attack | P0 | draft | 4 frames, 64 x 64 px each | Draft exists at `assets/processed/characters/player-attack-sword-64x64-sheet.png`; keep telegraph readable. |
| Hurt | P1 | missing | 32 x 48 px or 48 x 64 px | Short readable flinch; avoid visual clutter over UI. |
| Death | P1 | missing | 32 x 48 px or 48 x 64 px | Non-graphic failure pose suitable for the game’s comic tone. |
| Interact | P0 | missing | 32 x 48 px or 48 x 64 px | Peck, inspect, carry, and activate poses for quest and puzzle objects. |
| Optional dash or roll | P2 | missing | 32 x 48 px or 48 x 64 px | Only add once movement/combat design needs it. |

## Simple Enemies

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Slime/chaser enemy idle | P0 | draft | 32 x 32 px | Draft sheet exists at `assets/processed/enemies/enemy-slime-32x32-sheet.png`. |
| Slime/chaser enemy move | P0 | draft | 32 x 32 px | Draft sheet includes movement-like frames; needs behavior-specific review. |
| Slime/chaser enemy windup | P0 | draft | 32 x 32 px | Draft sheet includes stretched frames that can become windup. |
| Slime/chaser enemy attack | P0 | missing | 32 x 32 px | Needs clear active frame and recovery frame. |
| Slime/chaser enemy hurt | P1 | missing | 32 x 32 px | Needs readable hit response. |
| Slime/chaser enemy death | P1 | missing | 32 x 32 px | Pair with enemy death puff VFX. |
| Bat/flying enemy idle | P1 | missing | 32 x 32 px | Keep wing silhouette readable over backgrounds. |
| Bat/flying enemy move | P1 | missing | 32 x 32 px | Loopable flight with stable pivot. |
| Bat/flying enemy windup | P1 | missing | 32 x 32 px | Compress or hover pause before attack. |
| Bat/flying enemy attack | P1 | missing | 32 x 32 px | Must show danger direction. |
| Bat/flying enemy hurt | P2 | missing | 32 x 32 px | Use small flash or wing droop. |
| Bat/flying enemy death | P2 | missing | 32 x 32 px | Keep non-graphic and brief. |
| Guard/melee enemy idle | P1 | missing | 48 x 48 px or 64 x 64 px | Local Paris/social obstacle variant; no protected uniforms/logos. |
| Guard/melee enemy move | P1 | missing | 48 x 48 px or 64 x 64 px | Strong direction and ground contact. |
| Guard/melee enemy windup | P1 | missing | 48 x 48 px or 64 x 64 px | Telegraph must align with hit area. |
| Guard/melee enemy attack | P1 | missing | 48 x 48 px or 64 x 64 px | Clear active frame for simple real-time battles. |
| Guard/melee enemy hurt | P2 | missing | 48 x 48 px or 64 x 64 px | Readable but not noisy. |
| Guard/melee enemy death | P2 | missing | 48 x 48 px or 64 x 64 px | Use comic retreat or puff rather than gore. |

## Combat VFX

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Sword slash arc | P0 | draft | 64 x 64 px sheet | Draft exists at `assets/processed/vfx/slash-arc-64x64-sheet.png`. |
| Hit spark | P0 | draft | 32 x 32 px sheet | Draft exists at `assets/processed/vfx/hit-spark-32x32-sheet.png`. |
| Damage flash | P1 | missing | metadata or 32 x 32 px tokens | Reduced-motion friendly; avoid full-screen flashing. |
| Enemy death puff | P1 | missing | 32 x 32 px sheet | Pair with simple enemy death states. |
| Small pickup sparkle | P1 | missing | 32 x 32 px sheet | Short reward feedback that does not cover prompts. |

## Puzzle Objects

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Pressure plate | P0 | draft | 32 x 32 px | Draft exists at `assets/processed/puzzles/pressure-plate-32x32.png`. |
| Pushable block | P0 | draft | 32 x 32 px | Draft exists at `assets/processed/puzzles/push-block-32x32.png`. |
| Lever | P0 | missing | 32 x 32 px | Needs on/off states. |
| Locked door | P0 | draft | 64 x 64 px | Draft exists at `assets/processed/puzzles/locked-door-64x64.png`. |
| Key | P0 | draft | 16 x 16 px | Draft UI/item icon exists at `assets/processed/ui/key-icon-16x16.png`. |
| Crystal switch | P1 | missing | 32 x 32 px | Needs inactive, active, and completed states. |
| Bridge/platform | P1 | missing | 64 x 64 px or tile piece set | Collision authored separately from pixels. |
| Treasure chest | P1 | missing | 32 x 32 px or 64 x 64 px | Closed/open states and pickup sparkle hook. |

## Environment

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Forest tileset | P1 | missing | 32 x 32 px tiles | Nature zone baseline with readable paths and blockers. |
| Ruins tileset | P1 | missing | 32 x 32 px tiles | Supports mysterious, slightly magical exploration. |
| Village props | P0 | missing | 16 x 16, 32 x 32, or 64 x 64 px | Reusable crates, barrels, signs, tables, chairs, and crumbs. |
| Cave props | P1 | missing | 16 x 16, 32 x 32, or 64 x 64 px | Rocks, lanterns, roots, markers, and blockers. |
| Doors and gates | P0 | draft | 64 x 64 px | Locked-door draft exists; need additional open/gate variants. |
| Foreground plants | P1 | missing | 32 x 32 px or 64 x 64 px | Must not hide gameplay-critical objects. |
| Background layers | P1 | missing | viewport-width layers | Far and mid backgrounds for 2.5D zones; lazy-load by biome. |

## UI

| Item | Priority | Status | Target size | Notes |
| --- | --- | --- | --- | --- |
| Hearts | P0 | draft | 16 x 16 px | Draft exists at `assets/processed/ui/heart-full-16x16.png`. |
| Coins | P0 | draft | 16 x 16 px | Draft exists at `assets/processed/ui/coin-icon-16x16.png`. |
| Keys | P0 | draft | 16 x 16 px | Draft exists at `assets/processed/ui/key-icon-16x16.png`. |
| Potion | P1 | missing | 16 x 16 px or 32 x 32 px | Keep silhouette distinct from key/coin. |
| Sword icon | P0 | missing | 16 x 16 px or 32 x 32 px | Must match attack button and combat HUD language. |
| Attack button | P0 | missing | 32 x 32 px | Touch-control readable; no text baked into icon. |
| Interact button | P0 | missing | 32 x 32 px | Distinct from attack; works over busy backgrounds. |
| Inventory slot | P1 | missing | 32 x 32 px or 64 x 64 px | Default, focused, active, disabled, and new-item states. |
| Quest marker | P0 | missing | 32 x 32 px | Available, active, complete, and blocked variants. |
