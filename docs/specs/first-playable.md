# First Playable Spec

Status: Draft
Date: 2026-06-22

## Purpose

Define the smallest browser-playable slice that proves the Paris pigeon game can
load, move, frame a 2.5D city space, run one quest, and reach a clear win state.
This spec is implementation-ready but intentionally avoids choosing engine or
tooling details.

## Playable Scope

The first playable is a 3 to 5 minute city-zone slice set on a compact Paris
street block named `Rue des Miettes`.

Included:

- One controllable pigeon player character with ground movement and a short
  hop-flap burst.
- One city scene with a cafe terrace, newspaper kiosk, fountain edge, street
  crossing, and blocked exits.
- Basic collision for buildings, cafe furniture, fountain edges, and street
  barriers.
- Depth-sorted 2.5D presentation where actors can pass in front of and behind
  props based on vertical position.
- One interactable NPC, one quest pickup, one delivery target, and one optional
  flavor interaction.
- Minimal HUD with current objective text, interaction prompt, and quest
  completion message.
- Placeholder art, animation, sound, and UI are acceptable if the game state
  and interactions are clear.

The content should be authored so quest text, NPC names, objective labels,
locations, rewards, and theme references can later move into content packs
without rewriting engine/runtime modules.

## P3 Zone Slice Extension

The first playable content pack now includes four primitive playable slices:

- `rue_des_miettes` city quest hub.
- `cite_station_platform` metro platform slice.
- `bistro_crumbs_interior` restaurant slice.
- `square_plume_park` nature slice.

The P3 slices are connected with data-defined exits, spawn points, blockers, and
decorative primitive rectangles. The `crumb_courier` quest remains city-scoped,
so traversal should not reset or break the city quest state.

## Controls

Default keyboard controls:

| Action | Input |
| --- | --- |
| Move | `WASD` or arrow keys |
| Interact / advance dialogue | `E`, `Space`, or `Enter` |
| Hop-flap burst | `Shift` |
| Pause / resume | `Escape` |
| Restart after completion | `R` |

Control behavior:

- Movement is four-directional or eight-directional, whichever is simplest for
  the chosen runtime, but diagonal movement must not be faster than cardinal
  movement.
- Hop-flap is a short mobility burst for game feel, not free flight. It can
  cross small visual gaps but must not bypass scene blockers.
- Interaction prompts appear only when the pigeon is in range and facing or
  overlapping the interactable according to the runtime's interaction model.
- Controls must be centralized in one input mapping layer so remapping can be
  added later.

## Camera

The camera presents the street as a 2.5D play space and follows the pigeon.

Required behavior:

- Follow the player with light smoothing and a small dead zone so tiny movements
  do not jitter the frame.
- Clamp to the authored city scene bounds.
- Keep the pigeon slightly below center when possible, leaving useful lookahead
  toward the top and sides of the street.
- Preserve readable interaction prompts and HUD overlays at common desktop
  browser sizes, starting with 1280x720.
- Sort visible actors and props by vertical position or authored depth so the
  pigeon can pass behind cafe chairs, the kiosk counter, and the fountain rim.

Camera polish such as parallax, screen shake, zoom transitions, and cinematic
cuts is not required for the first playable.

## Quest

Quest id: `crumb_courier`

Title: Crumb Courier

Premise: A cafe owner has lost the chalk tag for today's special. It blew across
the street and landed by the newspaper kiosk. The pigeon must retrieve it before
the cafe blames "a suspiciously organized flock."

Characters and objects:

- `npc_cafe_owner`: Cafe owner at the terrace start point.
- `item_chalk_tag`: Pickup near the newspaper kiosk.
- `prop_fountain`: Optional flavor interaction that displays a short joke line.
- `reward_tiny_beret`: Cosmetic reward named by the completion dialogue, but it
  does not need to become equippable in the first playable.

Quest flow:

1. The player starts near the cafe terrace with no active quest.
2. Interacting with `npc_cafe_owner` starts a short dialogue and offers the
   quest.
3. Accepting the quest sets the objective to find the chalk tag near the kiosk.
4. The player navigates to the kiosk area and interacts with `item_chalk_tag`.
5. Picking up the tag sets the objective to return to the cafe owner.
6. Interacting with `npc_cafe_owner` completes the quest, shows reward dialogue,
   and triggers the first playable win state.

Quest states:

- `not_started`
- `accepted`
- `tag_collected`
- `completed`

Failure state is not required. The player can wander indefinitely before or
after accepting the quest.

## Win Condition

The first playable is won when `crumb_courier` reaches `completed`.

On win:

- Show a clear completion overlay or screen: "First playable complete".
- Include a short final line from the cafe owner.
- Allow restart with `R`.
- Do not require persistence after reload.

## Acceptance Criteria

The first playable is acceptable when all of the following are true:

- The browser build loads directly into the playable street slice or through a
  minimal start screen.
- The pigeon can move around the city scene with keyboard controls.
- Collision prevents walking through major props, buildings, and scene exits.
- The camera follows smoothly, clamps to the scene, and does not reveal void
  space outside the authored map.
- Interactable prompts appear for the cafe owner, chalk tag, and optional
  fountain flavor interaction.
- The quest can be completed in this order: talk to cafe owner, collect chalk
  tag, return to cafe owner.
- The HUD always shows the current objective while the quest is active.
- Completing the quest triggers the win state and restart option.
- Quest state changes are deterministic and inspectable in code or tests.
- Placeholder content is clearly separated from runtime logic so it can be
  replaced by future content, visual theme, and audio theme packs.
- There are no uncaught console errors during a clean playthrough.
- A keyboard-only playthrough is possible.

## Out Of Scope

Not required for the first playable:

- Final engine, build, lint, test, or CI decisions beyond what other P0 work
  establishes.
- Save/load persistence.
- Inventory, wearable equipment behavior, or player customization UI.
- Full content pack schema, validation tooling, or localization pipeline.
- Full metro, restaurant, or nature story hubs beyond the primitive P3 slices.
- Multiple quests, branching dialogue, fail states, timers, or combat.
- Final art, final animation sets, final music, final sound effects, or full UI
  skinning.
- Gamepad, touch controls, mobile layout, or remapping UI.
- Performance budgets beyond avoiding obvious first-load or frame-rate issues.
- Browser smoke tests, unless the project stack already provides them.
