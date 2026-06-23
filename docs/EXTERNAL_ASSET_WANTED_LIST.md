# External Asset Wanted List

This owner-facing list covers assets to find from external artist packs,
commission, or create by hand before more final runtime art is wired into the
game. Do not use generated art for these needs.

Use `VISUAL_ASSET_IMPORT_GUIDE.md` when importing any pack. Every selected asset
still needs raw source files in `assets/source/external`, game-ready PNGs in
`assets/processed`, manifest provenance in
`assets/licenses/asset_manifest.json`, and `approved_for_project_use: true`
before gameplay or visual-theme wiring.

## Already Covered

| Need | Existing external coverage |
| --- | --- |
| Bois forest tiles, rocks, leaves, and trees | KipperFalcon forest pack, already processed and runtime-wired as decorative overlays. |
| Catacombes cave tiles, decorations, and minerals | KipperFalcon cave pack, processed and atlas-grouped. |
| Cafe, metro, and indoor blockouts | KipperFalcon modular isometric floor and wall atlases. |
| Small props, icons, rubble, crystals, trees, bones, and plinth glow | CraftPix curated batch1, partially runtime-wired. |
| Small animals, NPC crops, and item crops | 32rogues crops, project-approved but not broadly runtime-wired. |
| Trap sheets and movement dust | Foozle/CraftPix sheets, approved but only use when they fit the quest. |
| Stalingrad station regular ambience | CraftPix station-regular idle/walk sheets, project-approved; one idle sheet is runtime-wired for respectful Stalingrad ambience. |

## Global P0 Needs

| Asset need | Target format | Use | Notes |
| --- | --- | --- | --- |
| Player pigeon sprite pack | Transparent PNG sheets | Completes and eventually commercializes the player renderer. | Idle and run are currently covered by owner-approved generated art for non-commercial project use only. Still needs interact, peck, carry, success, hurt/fail, faint, and any commercial-ready replacement set. Directional poses are useful but not required for the first pass. |
| Paris street and cafe terrace environment pack | 32 x 32 tiles plus 32/64 px props | Rue, terrasses, restaurant, and cafe scenes. | Needs pavement, curbs, table/chair clusters, chalkboards, awnings, heaters, scooters, bins, menus, plate/tray props, and foreground pieces. |
| Metro station/corridor pack | 32 x 32 tiles plus larger platform props | Stalingrad and RATP checkpoint scenes. | Needs tiled walls, platform edge, rails, validators, ticket gates, machines, benches, barriers, poster layers, stairs/corridors, and safe no-logo signage. |
| Paris parallax background packs | 960 x 270 or larger layered PNGs | Replaces removed generated background layers. | Need far background, mid background, and sparse foreground framing layers. Prefer source layers larger than final viewport so crops can be composed. |
| Quest marker and item icon pack | 16 x 16 and 32 x 32 icons | HUD, map, inventory, quest items. | Needs route tags, ticket, score page, ribbon, bass map, bone permit, crumb clues, active/complete/blocked markers, and neutral inventory icons. |
| Social obstacle/NPC pack | 32 x 48 or 48 x 64 sheets | Quest crowds and readable blockers. | Needs cafe staff, fashion crowd, musicians, controllers, commuters, protest crowd, strike steward, party crowd, and underground workers. Avoid protected logos and caricature-only reads. |
| Quest feedback VFX pack | 32 x 32 sheets | Short action feedback. | Needs pickup sparkle, dust puff, bass pulse, candle glow, route reveal, page flutter, ticket stamp, validator blink, crowd opening, and chant wave. |

## Bois De Vincennes Free Party

| Missing asset | Target format | Notes |
| --- | --- | --- |
| Night park/free-party background layers | 960 x 270 or larger, far/mid/foreground | Forest pack covers trees and ground accents, but the scene still needs party lighting, lake/path depth, crowd silhouettes, and foreground gaps. |
| Speaker stacks and music equipment | 32/64 px props, optional animation | Needs speakers, cables, batteries, crates, amps, mixer table, and light strings. |
| Quest objects | 32/64 px props and icons | `bass_crumb_map`, tug-able cable, flour markings, skull-sticker grate, route clue, and reward marker. |
| Party crowd/social obstacles | 32 x 48 or 48 x 64 sprites | Dancers, organizers, dogs/animals, and readable cable hazards. |
| Bass and route VFX | 32 x 32 sheets | Bass pulse rings, cable tug snap, speaker wobble, flour reveal, and night-route pulse. |

## Catacombes Bass Below

| Missing asset | Target format | Notes |
| --- | --- | --- |
| Catacombes parallax layers | 960 x 270 or larger, far/mid/foreground | Cave tiles exist; still need ossuary walls, damp depth, lantern pools, gates, and exits. |
| Municipal workers and underground social obstacles | 32 x 48 or 48 x 64 sprites | Keep silhouettes readable in low light. |
| Quest objects | 32/64 px props and icons | `bone_permit_fragment`, candle states, signboard, skull-plaque shadow clue, chalk/bone markers, and gate states. |
| Underground feedback VFX | 32 x 32 sheets | Echo pulse, candle shadow arrow, dust puff, signboard feedback, pickup sparkle. |

## Le Marais Cafe And Gallery

| Missing asset | Target format | Notes |
| --- | --- | --- |
| Cafe/gallery background layers | 960 x 270 or larger, far/mid/foreground | Interior atlases help blockouts, but the scene needs cafe frontage, gallery wall depth, awnings, counters, and entrance framing. |
| Cafe and gallery props | 16/32/64 px props | Tables, chairs, espresso cups, plinths, frames, ribbon, counter, menu/chalkboard, and fashion details. |
| NPC/social obstacle sprites | 32 x 48 or 48 x 64 | Fashionistas, gallery assistant, cafe staff, critic crowd, and doorway blockers. |
| Quest objects and icons | 32/64 px props, 16/32 px icons | `red_invitation_ribbon`, espresso moustache, living-art plinth states, invitation gate, and disguise token. |
| Social-stealth feedback VFX | 32 x 32 sheets | Plinth sparkle, espresso reveal, camera flash, ribbon reveal, and crowd attention cue. |

## Seine Fanfare

| Missing asset | Target format | Notes |
| --- | --- | --- |
| Seine/quais background layers | 960 x 270 or larger, far/mid/foreground | Needs water/parapet depth, boats, bouquinistes, bridge hints, benches, and lane markings. |
| Fanfare musicians and instruments | 32 x 48 or 48 x 64 sprites plus props | Drummer, trumpet/horn players, music stands, instrument cases, and conductor/readable cue poses. |
| Quest objects and icons | 32/64 px props, 16/32 px icons | Score fragments, book crates, mooring-rope page, drummer clue, horn timing mark, and route marker. |
| Music/page feedback VFX | 32 x 32 sheets | Page flutter, horn cue pulse, melody burst, crowd ripple, and pickup sparkle. |

## Street Terrasses Table Republic

| Missing asset | Target format | Notes |
| --- | --- | --- |
| Paris terrace background layers | 960 x 270 or larger, far/mid/foreground | Needs street depth, cafe facade, awnings, chair lanes, and route framing. |
| Terrace props | 16/32/64 px props | Tables, chairs, chalkboards, umbrellas, heaters, trays, cups, plates, scooters, bins, and table-number stands. |
| NPC/social obstacle sprites | 32 x 48 or 48 x 64 | Servers, inspectors, diners, table dogs, strike steward, and lane blockers. |
| Quest objects and icons | 32/64 px props, 16/32 px icons | Stamped score, chalkboard table marker, umbrella cover, crumb-law token, and strike handoff marker. |
| Terrace feedback VFX | 32 x 32 sheets | Chalkboard pop, umbrella snap, table-number reveal, crumb toss, and protest handoff cue. |

## Stalingrad Crumb Constitution

| Missing asset | Target format | Notes |
| --- | --- | --- |
| Stalingrad station background layers | 960 x 270 or larger, far/mid/foreground | Needs platform edge, broken screens, machine banks, corridor reveal, railings, benches, and low-light readable routes. |
| Station crowd and rough-edge NPCs | 32 x 48 or 48 x 64 sprites | Partially covered by CraftPix station-regular idle/walk sheets for respectful ambience. Still needs commuters, tourists, crackheads where the setting calls for it, and cleaner-spray hazards. Comedy should target systems and pigeon misunderstanding, not caricature or misery. |
| Quest objects and icons | 32/64 px props, 16/32 px icons | Route scraps, debate marker, controller stamp mark, broken sign, map update, and corridor unlock marker. |
| Station feedback VFX | 32 x 32 sheets | Ticket-stamp flash, cleaner spray edge, map pulse, route-scrap pickup, and corridor reveal. |

## RATP Controller Checkpoint

| Missing asset | Target format | Notes |
| --- | --- | --- |
| Metro checkpoint background layers | 960 x 270 or larger, far/mid/foreground | Needs corridor depth, validators, gates, queue lanes, posters, cones, and patrol-safe gaps. |
| Controller and commuter sprites | 32 x 48 or 48 x 64 | Controllers, line-of-sight silhouettes, commuters, queue blockers, and inspection poses. No protected RATP logos. |
| Quest objects and icons | 32/64 px props, 16/32 px icons | `metro_decoy_ticket`, validator button, bottle-cap tickets, route tags, clipboard, checkpoint cone, and patrol token. |
| Checkpoint feedback VFX | 32 x 32 sheets | Validator blink, ticket swap, sight-cone hint, route-tag pickup, and patrol-thinning cue. |

## Republique President Strike

| Missing asset | Target format | Notes |
| --- | --- | --- |
| Civic plaza/protest background layers | 960 x 270 or larger, far/mid/foreground | Needs plaza tiles, civic framing, crowd bands, smoke/media lights, banners, barriers, and opened-route framing. |
| Protest crowd/social obstacle sprites | 32 x 48 or 48 x 64 | Marchers, strike steward, snack-stand workers, scooter blockers, and crowd rhythm silhouettes. |
| Strike props and quest objects | 32/64 px props, 16/32 px icons | Signal cart, chant props, banner ropes, placards, route tags, union balloons, civic-route marker. |
| Protest feedback VFX | 32 x 32 sheets | Chant waves, banner-rope redirect, crowd-opening lane, signal cart activation, and civic-route burst. |

## External Source Requirements

Acceptable sources:

- Curated owner-approved artist packs.
- CC0 or public-domain packs.
- Paid packs with clear license and redistribution permission for this project.
- CC-BY packs only when attribution is recorded.
- Self-made art exported from an art tool with source files saved.

Reject or hold:

- Ripped sprites, fan art, trademarked characters, protected logos, or copied UI.
- No-derivatives, share-alike, GPL art, or unclear licenses.
- Search result previews without the primary source/license page.
- Non-commercial assets unless owner/project approval is explicitly recorded.

Every imported asset should have enough source resolution to crop cleanly into
the project’s pixel-art scale. Prefer transparent PNGs for props, sprites, UI,
and VFX; prefer layered PNG backgrounds for 2.5D scene depth.
