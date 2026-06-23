# Art Direction

## Game Identity

The game is a browser/mobile 2.5D pixel-art action-adventure about a pigeon
crossing Paris through streets, metro spaces, restaurants, cafe terrasses,
nature, underground locations, music gatherings, and protests. It should be
funny, quest-led, story-forward, and short-session friendly.

Art supports modular production: story, quests, zones, visual/audio themes, UI
skin, player appearance, and equipment stay replaceable. Put art direction in
visual-theme manifests, sprites, tiles, animations, palettes, UI tokens, zone
variants, and asset briefs, not engine or quest logic.

The pigeon fantasy is small, determined, and street-smart. Paris should feel
local at ground level: chair legs, metro platform edges, crumbs, table feet,
poster layers, puddles, bins, signage, crowd ankles, cafe awnings, park roots,
cables, chalk menus, and barricades.

## Visual Mood

Aim for premium pixel art with warm comedy, dense local texture, and clear
adventure staging. Scenes should feel hand-authored for play, not randomly
cluttered. Make Paris recognizable through materials and behavior rather than
postcard monuments.

Zone palettes:

- City: warm stone, terrace reds, soft greens, asphalt blues, cream highlights.
- Metro: blue-gray shadows, aged tile, yellowed light, safety accents,
  readable platform edges.
- Restaurant/cafe: warm wood, zinc, red awnings, tablecloth accents, sparing
  food colors.
- Nature: layered greens, dusty paths, water, bark, moss, party lights,
  temporary equipment.
- Catacombes/underground: chalky bone, damp stone, lantern warmth, narrow paths,
  high-contrast hazards/exits.
- Protest: banners, smoke, crowd rhythm, police/barrier shapes, route clarity.

Rougher settings can be comic, but jokes should target systems, rituals,
misunderstandings, and absurd consequences, not cruelty.

## Pixel Constraints

- Use a crisp pixel grid. Baseline tile: 32 x 32 px.
- Use integer scaling and nearest-neighbor sampling. Avoid anti-aliased edges,
  blurred pixels, subpixel ramps, semi-photographic textures, and mixed
  resolutions.
- Assets must read at the 960 x 540 game viewport and common 1280 x 720 browser
  framing; mobile scaling must preserve silhouettes and targets.
- HUD/touch controls should keep at least 44 x 44 CSS px hit areas.
- Transparent PNGs for sprites unless the asset is an opaque background.

Source-size targets:

| Asset | Target | Notes |
| --- | ---: | --- |
| Base tile | 32 x 32 px | Ground, floor, trim, repeatable units. |
| Player | 32 x 48 or 48 x 64 px | Padding for hop, wing, accessories. |
| Small enemy | 32 x 32 px | Unique silhouette/contact point. |
| Medium enemy | 48 x 48 or 64 x 64 px | Readable anticipation/feedback. |
| UI icon | 16 x 16 or 32 x 32 px | Readable without text at 3x. |
| Props | 16 x 16, 32 x 32, or 64 x 64 px | Pigeon-scale objects. |
| Puzzle object | 32 x 32 or 64 x 64 px | State-changing objects. |
| Dialogue portrait | 48 x 48 or 64 x 64 px | Strong expression, few variants. |

Gameplay-critical assets need stable footprint, pivot, shadow, and interaction
bounds. Split overlap-heavy assets above 96 x 96 px into background,
walk-behind, collision, and foreground pieces.

## 2.5D Layering

Depth sorting uses authored ground-contact points. From back to front:

1. Far background: sky, tunnel darkness, skyline, distant trees, color fields.
2. Mid background: shopfront backs, metro walls, columns, trunks, crowd masses.
3. Gameplay: ground, tiles, actors, enemies, pickups, exits, hazards, puzzle
   objects, interactables, shadows, depth-sorted props.
4. Foreground: arches, awnings, canopies, table edges, sparse framing pieces.
5. Overlay/VFX/UI: dust, music pulses, prompts, HUD, dialogue, panels,
   subtitles, touch controls, accessibility overlays.

Foreground may briefly cover the player, but never hide active prompts, enemy
telegraphs, hazards, quest objects, exits, or required puzzle state. If it
covers more than one third of the player or a critical object for more than a
moment, cut a gap, add transparency, move the object/layer, or change layout.

## Characters, Enemies, And Combat

The player pigeon should read instantly from above/side: rounded body, proud
head, beak direction, wing shape, tiny feet, and ground shadow. Equipment
attaches to optional slots without breaking the base silhouette.

NPCs should be Paris-specific without being only caricatures. Use posture,
props, color accents, and portraits for cafe owners, RATP controllers,
musicians, fashionistas, gallery people, protesters, vendors, party organizers,
and metro regulars.

Enemies are future-facing pressure sources, not noise. Build designs from
behavior: patrollers show facing, chargers compress before movement,
area-denial threats show real range, social obstacles use posture/line of sight,
and hazards show rhythm. Never copy protected characters or named game enemies.

Combat art must preserve readable anticipation, active, and recovery phases.
Telegraphs align with hit areas, danger contrasts with floors, state changes
use shape/motion/outline/sound/UI not color alone, and active threats remain
visible under VFX, camera motion, foregrounds, and mobile touch UI.

## Quest And Environment Readability

Puzzle objects, quest items, exits, hazards, and interactables must win
composition over decoration.

- Required objects should be identifiable on arrival without pixel hunting.
- Each required object needs a unique silhouette, contrast lift, and clear
  inactive/in-range/active/completed/unavailable states when applicable.
- Small clues need at least 16 x 16 px source area or an attached marker.
- State-changing objects need visible aftermath: removal, pose change, decal,
  color change, opened path, NPC reaction, effect, or world-state prop.
- Exits/routes need environmental framing, not HUD text alone.
- Hazards must show exact edges and timing.
- Hidden-object clues must point to a visible search area and reveal an
  unambiguous object.

Environment art should provide mood and navigation: walkable lanes, blockers,
exits, landmarks, local texture, and framing. Keep playable ground lower
contrast than actors, hazards, exits, and interactables.

Zone cues:

- City: curbs, terrace grids, crosswalks, awnings, posters, bins, restaurant
  fronts, readable cafe chair legs.
- Metro: platform edges, tiles, posters, rails, machines, signage, stairs,
  lights, controller positions, crowd gaps.
- Cafe/interiors: tables, chairs, counters, menus, floor tiles, serving paths,
  plates, steam, warm light.
- Nature: path curves, grass clusters, tree bases, lake edges, benches, roots,
  party equipment, cables, lights.
- Catacombes: narrow routes, damp shine, lantern pools, chalk marks, bones,
  gates, high-contrast drops/blocked tunnels.
- Protest/crowds: banners, placards, barricades, smoke, media lights, crowd
  waves, visible route and objectives.

Prefer reusable tiles, trim sheets, compact atlases, palette variants, and
short loops. Split large landmarks into reusable pieces and document asset-size
impact.

## UI And Animation

UI is pixel-styled but quieter than the world. HUD, panels, dialogue, quest log,
map, inventory, pause/settings, subtitles, and touch controls need crisp
borders, readable type, high contrast, focus states, stable desktop/mobile
layout, and important prompts readable over every palette.

Use text for story/objectives, icons for repeated commands/slots, and icon plus
text for uncommon or critical controls. Keep body text readable, focus visible,
hit areas at least 44 x 44 CSS px, and persistent UI out of common telegraph,
exit, or prompt areas. Quest markers should resolve ambiguity, not compensate
for unclear art.

Animation should add life without hurting responsiveness or budget. Use short
expressive loops, strong first frames, stable collision footprints, stable
shadows, interaction anticipation/completion, puzzle aftermath, hazard
anticipation/active/recovery, offset ambience loops, and reduced-motion-safe UI.
Favor 2-4 frame idles, 4-8 frame walk/hop loops, and 3-6 frame feedback bursts
unless a hero moment justifies more.

## Forbidden Directions

Never copy protected assets, named game layouts, trademarked presentation,
logos, recognizable characters, UI compositions, animation cycles, sprite
silhouettes, map layouts, or proprietary palettes. Study references for
readability, staging, pacing, and polish; describe desired qualities instead of
asking for a named game's style.

Avoid photorealism, AI-photo collage, painterly/vector/anime/3D styles,
anti-aliased sprites, blurry scaling, glow-heavy effects, gradient-heavy
backgrounds, high-frequency noise, single-hue palettes, generic postcard Paris,
monument wallpaper, luxury-ad cliches, cruel caricature, dehumanizing
stereotypes, clutter that hides gameplay, and UI that imitates another game's
arrangement, icons, typography, panel shapes, colors, or rhythm.

When unsure, choose original shape language, local materials, readable staging,
documented provenance, and modular theme data.
