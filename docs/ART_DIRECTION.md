# Art Direction

## Game identity

The game is a browser and mobile 2.5D pixel-art action-adventure about a
pigeon crossing Paris through city streets, metro spaces, restaurants, cafe
terrasses, nature zones, underground locations, music gatherings, and protest
crowds. It should feel funny, quest-led, story-forward, and playable in short
sessions.

The art must support modular production. Story, quests, zone data, visual
themes, audio themes, UI skin, player appearance, and equipment are replaceable
systems. Art direction belongs in visual-theme manifests, sprites, tiles,
animation sets, palettes, UI skin tokens, zone variants, and documented asset
briefs, not hard-coded engine or quest logic.

The player fantasy is small, determined, and street-smart. Paris should feel
specific and lived-in, with readable local details at pigeon scale: chair legs,
metro platform edges, crumbs, table feet, poster layers, puddles, bins, signage,
crowd ankles, cafe awnings, park roots, cables, chalk menus, barricades, and
other objects that make the world navigable from near the ground.

## Visual mood

The visual mood is premium pixel art with warm comedy, dense local texture, and
clear adventure staging. Scenes should feel hand-authored, tactile, and slightly
theatrical: every zone should look arranged for play, not randomly cluttered.

Paris should be recognizable through material and behavior rather than postcard
cliches. Use terrace furniture, zinc counters, metro tiles, worn stone, pasted
posters, brass details, street paint, park gravel, strike placards, and layered
shopfronts. Avoid making the Eiffel Tower, monuments, or generic travel imagery
carry the identity of the game.

Color should shift by zone while preserving project cohesion:

- City: warm stone, terrace reds, soft greens, asphalt blues, cream highlights.
- Metro: dark blue-gray shadows, aged tile, yellowed light, strong safety
  accents, readable platform edges.
- Restaurant and cafe: warm wood, zinc, red awnings, tablecloth accents,
  candle-like highlights, food colors used sparingly.
- Nature: layered greens, dusty paths, water reflections, bark, moss, party
  lights, temporary equipment, and soft atmospheric depth.
- Underground and Catacombes: chalky bone, damp stone, lantern warmth, narrow
  readable paths, high contrast on hazards and exits.
- Protest scenes: banner color, smoke, crowd rhythm, police or barrier shapes,
  and motion density without hiding the playable route.

The tone is playful but not flat. Rougher settings can be comic, but the joke
should come from systems, social rituals, misunderstandings, and absurd
consequences rather than cruelty.

## Pixel-art constraints

Author all gameplay art on a crisp pixel grid. The asset workflow baseline is
a 32 x 32 px base tile. Use integer scaling only, with nearest-neighbor
sampling in Phaser and browser previews. Do not paint anti-aliased edges,
blurred pixels, subpixel ramps, semi-photographic textures, or
resolution-mixed elements.

Source assets must remain readable at the accepted 960 x 540 game viewport and
at common 1280 x 720 desktop browser framing. Mobile layouts must preserve the
same silhouettes and gameplay targets when the canvas is scaled down. HUD and
touch controls should assume a minimum 44 x 44 CSS px hit area for interactive
buttons, even when their pixel-art frame is visually smaller.

Use these source-size targets for future pixel-art assets:

| Asset type | Target source size | Notes |
| --- | ---: | --- |
| Base tile | 32 x 32 px | Ground, floor, wall trims, and repeatable texture units. |
| Player sprite | 32 x 48 px or 48 x 64 px | Allow transparent padding for hop, wing, and accessory motion. |
| Small enemy | 32 x 32 px | Must keep a unique silhouette and clear contact point. |
| Medium enemy | 48 x 48 px or 64 x 64 px | Must still expose readable anticipation and hit feedback. |
| UI icons | 16 x 16 px or 32 x 32 px | Keep icons readable without text at 3x pixel scale. |
| Props | 16 x 16 px, 32 x 32 px, or 64 x 64 px | Chair legs, bottles, cones, bags, crumbs, puzzle props. |
| Puzzle object | 32 x 32 px or 64 x 64 px | Use if the object changes quest or world state. |
| Dialogue portrait | 48 x 48 px or 64 x 64 px | Use strong expressions and limited frame variants. |

Every gameplay-critical asset needs a stable footprint, pivot, shadow, and
interaction bounds. Decorative transparent padding is allowed only when it does
not change collision, depth sorting, or prompt placement. Any asset larger than
96 x 96 px that can overlap the player should be split into background,
walk-behind, collision, and foreground pieces so the 2.5D layer order stays
predictable.

Sprites must be transparent PNGs unless the asset is an opaque background.
Pixel sprites must avoid anti-aliasing, use nearest-neighbor scaling, preserve
strong silhouettes, and stay within limited biome palettes.

## 2.5D layering rules

The world is built as layered 2D art with depth sorting by vertical position.
The player should understand what is walkable, what blocks movement, what can
be passed behind, what can be interacted with, and what is only atmosphere.

Use this scene layer order from back to front:

1. Far background: sky, void, tunnel darkness, distant skyline, distant trees,
   large color fields, and slow parallax silhouettes.
2. Mid background: shopfront backs, metro wall tiles, cafe backs, columns,
   fountain backs, tree trunks, cave walls, protest crowd masses, and other
   depth-setting objects that do not hide gameplay state.
3. Gameplay layer: walkable ground, 32 x 32 tiles, actors, enemies, pickups,
   exits, hazards, puzzle objects, interactables, contact shadows, and
   depth-sorted props.
4. Foreground decoration: arch fronts, awnings, tree canopies, table edges,
   close crowd legs, and sparse framing pieces.
5. Overlay VFX: dust puffs, music pulses, exclamation marks, sparkle feedback,
   impact flashes, interaction rings, HUD, prompts, dialogue, quest log, map,
   inventory, pause, settings, subtitles, touch controls, and accessibility
   overlays.

Depth sorting uses the object's authored ground-contact point, not the top of
the sprite. Characters and props that touch the same Y band need intentional
overlap spacing so silhouettes remain readable. A foreground object may cover
part of the player briefly, but it must never hide an active prompt, enemy
telegraph, hazard edge, quest object, exit, or required puzzle state.

Gameplay-critical objects must never be hidden by decorative foreground
layers. If a foreground decoration would cover a puzzle object, combat
telegraph, pickup, exit, prompt, or required state change, move the decoration,
cut a visibility gap, make it non-occluding, or move the critical object into a
clearer gameplay-layer position.

Foreground occlusion should be shallow and purposeful. If a foreground layer
would cover more than one third of the player body or a gameplay-critical
object for more than a moment, cut a visibility gap, add transparency, move the
object to the depth-sorted layer, or change the scene layout.

## Character style

Characters use compact, readable silhouettes with large attitude changes and
small detail clusters. The player pigeon should read instantly from above and
slightly to the side: rounded body, proud head, beak direction, wing shape,
tiny feet, and an obvious ground contact shadow. Accessories and equipment
must attach cleanly to authored slots and remain optional; a missing hat, scarf,
bag, badge, or usable item must not break the base silhouette.

NPCs should be grounded in Paris places and social roles without becoming
caricature only. A cafe owner, RATP controller, fanfare musician, fashionista,
gallery person, protester, street vendor, party organizer, or metro regular
should be readable through posture, props, and color accents at small sizes.
Dialogue portraits can carry extra expression, but in-world sprites must still
communicate mood through stance and animation.

Characters need a clear front, back, and side read when used by movement,
dialogue, or interaction systems. If the runtime only uses limited facing
states, the art should exaggerate beak, shoulders, tool, sign, bag, hat, or
feet placement so the facing direction is still legible.

## Enemy style

Enemies are future-facing and should be treated as readable pressure sources,
not visual noise. They can be animals, people, machines, environmental systems,
or social obstacles depending on the quest. Their style must fit the same
pixel-art world, but each enemy class needs a distinct silhouette, motion
rhythm, color accent, and readable intent.

Enemy designs should be built around behavior:

- Patrollers have long horizontal or vertical reads and obvious facing.
- Chargers lean forward, compress before movement, and use a strong warning
  color or shape.
- Area-denial enemies carry circular, rectangular, or cone-like danger shapes
  that match their actual gameplay range.
- Social enemies, such as controllers or guards, use posture, line of sight,
  uniform accents, tickets, radios, clipboards, or barriers instead of weapon
  clutter.
- Environmental hazards use mechanical rhythm, light, steam, rails, crowd
  motion, traffic movement, or falling objects with clear timing.

Enemy art should never resemble protected characters or named game enemies.
Use behavior-first shape language and local Paris materials instead.

## Combat readability

Combat may arrive later, but all combat-facing art must preserve readability
from the start. A player should know who can hurt them, where the hit will
land, when the hit becomes active, how to dodge or interrupt it, and when the
danger is over.

Required combat readability rules:

- Every attack needs anticipation, active, and recovery poses.
- Telegraphs must appear before damage and must align with the real hit area.
- Damage zones need high contrast against the local floor palette.
- Friendly, neutral, hostile, interactable, and objective states must not share
  the same color-only signal.
- Use shape, motion, outline, sound cue mapping, and UI feedback together so
  color-blind players can still parse danger.
- The player sprite must remain visible during hit flashes, dust, screen shake,
  and foreground occlusion.
- Enemy crowds can feel dense, but only active threats may use combat telegraph
  accents.

For mobile play, combat targets, dodge lanes, and warning zones must remain
legible under touch controls and thumbs. Do not place critical telegraphs under
fixed UI surfaces.

## Puzzle-object readability

Puzzle objects, quest items, exits, hazards, and interactables are
gameplay-critical and must win the scene composition. Decorative density is
secondary to visibility.

Required visibility rules:

- A required object must be identifiable on first arrival without opening a
  menu, reading a long dialogue, or sweeping every pixel.
- Every required object needs a unique silhouette, a local contrast lift, and a
  clear inactive, hover/in-range, active, completed, and unavailable state when
  those states apply.
- Interaction rings, sparkles, outline highlights, bounce motion, or prompt
  anchors may be used, but they must not replace good base silhouette design.
- Pickups and small clues must occupy at least a 16 x 16 px source area or use
  an attached marker, light, or shadow that makes the target readable at the
  960 x 540 viewport.
- Any object that changes quest state must have visible feedback after use:
  removed item, changed pose, new decal, altered color, opened path, changed
  NPC stance, emitted effect, or updated world-state prop.
- Exits and traversal routes must be framed by floor direction, gap lighting,
  arrows in the environment, crowd opening, curb shape, path texture, or
  repeated props. They must not depend only on HUD text.
- Hazards must show their exact edge. Use floor markings, shadows, particles,
  timing frames, or outline contrast so the player can judge contact.
- Disabled or unavailable objects should stay readable as objects but lose the
  active accent, not disappear into the background.

Do not hide required objects behind tall foreground layers, same-value clutter,
dialogue panels, or UI. If an object is intentionally hidden for a clue, the
clue must point to a visible search area and the discovered object must become
unambiguous once found.

## Environment style

Environment art should provide both mood and navigation. Every zone should have
clear walkable lanes, blockers, exits, landmark props, local texture, and
framing elements that support quest goals.

Use layered density. The far background can be atmospheric and simplified.
Midground areas carry identity and navigation hints. The playable ground must
stay lower contrast than actors, hazards, exits, and interactables. Foreground
detail should frame the scene without making the play space feel boxed in.

Zone guidance:

- City streets: use curb lines, terrace grids, crosswalk marks, awnings,
  newspaper layers, fountain stone, bollards, bins, signs, and restaurant
  fronts. Keep cafe chair legs readable because they affect depth and blockers.
- Metro: use strong platform-edge language, tiled walls, posters, rails,
  ticket machines, signage blocks, stairs, lights, controller positions, and
  crowd gaps. Platform danger must be visually sharper than decorative rails.
- Restaurant and cafe interiors: use table shapes, chair clusters, counter
  edges, menu boards, floor tiles, serving paths, plates, steam, and warm light.
  Avoid clutter that makes interactable food, keys, notes, or exits ambiguous.
- Nature: use path curves, grass clusters, tree bases, lake edges, benches,
  roots, party equipment, cables, speaker stacks, and light strings. Separate
  walkable foliage from blocker foliage with value and edge rules.
- Catacombes and underground: use narrow route framing, damp shine, lantern
  pools, chalk marks, bone piles, gated passages, and floor cracks. Dangerous
  drops or blocked tunnels need hard edge contrast.
- Protest and street crowd scenes: use banners, placards, barricades, police
  lines, smoke, media lights, and crowd waves. Preserve a playable route and
  keep active objectives above crowd texture.

Scene art should support performance budgets. Prefer small reusable tiles,
trim sheets, compact atlases, palette variants, and short animation loops over
many unique large images. If a scene needs a large landmark, split it into
reusable pieces and document the expected asset-size impact.

## UI style

The UI is pixel-art styled but should remain quieter than the game world.
Panels, HUD, dialogue, quest log, map, inventory, pause, settings, subtitles,
and touch controls need crisp borders, readable type, high contrast, clear
focus states, and stable layout at desktop and mobile sizes.

UI skinning belongs in visual-theme UI tokens and DOM or canvas UI components.
The UI may use pixel corners, block shadows, slot frames, icon states, and
limited patterned fills, but it must not obscure play. Important prompts and
subtitles must remain readable over every zone palette.

Rules:

- Use text for story and objective clarity, icons for repeated commands and
  inventory slots, and icon plus text when a control is uncommon or critical.
- Keep body text readable on small screens. Do not use tiny decorative fonts
  for quest objectives, prompts, subtitles, settings, or inventory counts.
- Maintain keyboard focus indicators and touch hit areas of at least 44 x 44
  CSS px.
- Do not place persistent UI over common combat telegraph, exit, or prompt
  areas unless the layout reserves safe space.
- Dialogue portraits should enhance character expression, not replace clear
  in-world staging.
- Quest markers should be sparse and authored. Use them to resolve ambiguity,
  not to compensate for unclear environment art.

UI palettes should coordinate with zone palettes while preserving contrast.
The player should always be able to distinguish HUD status, interact prompts,
quest completion, error or unavailable states, selected inventory slots, and
settings focus.

## Animation rules

Animation should make the world feel alive without sacrificing control
responsiveness or asset budget. Use short, expressive loops, strong key poses,
and clear timing. The player, NPCs, enemies, props, and UI should share a
pixel-consistent frame cadence.

Required animation principles:

- Player movement needs readable idle, walk, hop-flap, interact, pickup,
  success, hurt or fail, and optional equipment poses.
- The first frame of any loop must read as the intended state without motion.
- Movement animation must not shift the collision footprint unexpectedly.
- Ground contact shadows should stay stable enough to preserve depth and
  landing read.
- Interactions need small anticipation and completion beats, even when the
  quest logic is instant.
- Puzzle objects need state-change animation or visual aftermath when they
  affect progress.
- Enemy and hazard animations need anticipation, active, and recovery timing.
- Crowd and ambience loops should use offset timing and limited frames so they
  feel alive without drawing attention away from objectives.
- UI transitions should be snappy and reduced-motion compatible.

Keep frame counts modest. Favor 2 to 4 frame idle loops, 4 to 8 frame walk or
hop loops, and short 3 to 6 frame feedback bursts unless a hero moment justifies
more. Large animated props should animate only the moving part rather than the
entire sprite sheet.

## Forbidden styles and references

Do not copy protected assets, named game layouts, trademarked presentation,
logos, recognizable characters, UI compositions, animation cycles, sprite
silhouettes, map layouts, or proprietary palettes. Successful 2.5D and
pixel-art adventure games may be studied for readability, staging, pacing, and
polish, but briefs and docs should describe the desired qualities instead of
asking for a named game's style.

Forbidden visual directions:

- Photorealism, AI-photo collage, painterly concept art, vector-flat art, 3D
  low-poly, smooth cartoon rigging, comic-book ink wash, clay render, or
  resolution-mixed art unless explicitly isolated as a non-gameplay mockup.
- Anti-aliased sprites, blurry scaling, glow-heavy effects, gradient-heavy
  backgrounds, high-frequency texture noise, or single-hue palettes that make
  gameplay states hard to parse.
- Generic postcard Paris, monument wallpaper, luxury-ad cliches, or tourist
  brochure composition as the main identity.
- Cruel caricature, dehumanizing stereotypes, or comedy aimed only at rough
  personal circumstances. Keep satire aimed at systems, rituals, institutions,
  and pigeon misunderstanding.
- Decorative clutter that hides required objectives, hazards, exits, prompts,
  enemy telegraphs, or puzzle state.
- UI that imitates another game's arrangement, icon set, typography, panel
  shapes, colors, or trademarked visual rhythm.

When in doubt, choose original shape language, local materials, readable
gameplay staging, documented provenance, and modular theme data over a
recognizable reference.
