# Paris Quest Bible

Status: Draft
Date: 2026-06-22

## Purpose

This bible gives future agents a shared adventure structure, tone, quest list,
and review checklist for Paris pigeon story content. Use it with
[`content-authoring-guide.md`](content-authoring-guide.md), the content-pack
contract in [`contracts/content-pack.schema.json`](contracts/content-pack.schema.json),
and ADR [`0007`](adr/0007-adventure-quest-design-guidelines.md).

The quest bible is design guidance, not engine code. Quest text, NPCs, rewards,
world flags, music cues, interactables, and location-specific jokes should be
authored in content packs or specs before runtime implementation.

## Adventure Spine

Working arc title: `the_great_signal_mix_up`.

Paris is being "cleaned" by an overconfident presidential order that treats
crumbs, unofficial music, protest routes, cafe life, metro shortcuts, and pigeon
movement as public disorder. The pigeon uncovers the order by following city
signals that humans barely notice: bass vibrations, chalk marks, ticket stamps,
fanfare rhythms, terrace choreography, and crowd chants.

The story should stay funny and pigeon-scale, but each quest asks a real
philosophical question. The pigeon does not solve philosophy by lecturing; it
solves tiny physical problems that make the question playable.

## Shared Quest Template

Every new quest concept should include:

- Quest ID
- Location
- Philosophical question
- Player goal
- Visible obstacle
- Active challenge
- Clue or hint
- Reward or world change
- Next hook
- Tone notes
- Content-pack notes

Use the standard loop: arrival, goal, visible obstacle, active challenge, clue
or hint, reward or world-state change, and next hook. Keep most quests playable
in 8 to 12 minutes, with one primary gameplay focus and limited backtracking.

## Delegation Model For Agents

- One coordinator owns the quest bible, arc logic, recurring motifs, final
  editing, TODO status, and coherence review.
- Subagents may draft location clusters, but each cluster must use the shared
  quest template and content-pack boundaries.
- Subagents should not edit the same files in parallel unless the coordinator
  explicitly gives them disjoint write scopes.
- The coordinator must reconcile duplicate hooks, repeated philosophy themes,
  tonal drift, and inconsistent world-state rewards before merging.

## Quest Arc Order

1. `bois_de_vincennes_free_party`: the pigeon learns that unofficial sound can
   reveal hidden Paris routes.
2. `catacombes_bass_below`: the pigeon finds evidence that official routes are
   being deliberately scrambled below the city.
3. `cafe_marais_gallery_gaze`: the pigeon discovers the presidential clean-city
   order has a surface-world stamp and social disguise.
4. `river_quais_fanfare_signal`: the pigeon turns a broken score into a public
   signal that draws the riverside into the arc.
5. `street_terrasses_table_republic`: terraces and restaurants become an
   obstacle course and then a support network.
6. `stalingrad_crumb_constitution`: broken station signs and crackheads expose
   a hidden RATP route scrap.
7. `ratp_controller_checkpoint`: the pigeon recovers confiscated route tags and
   proves that rules can fail when they cannot recognize life.
8. `republique_president_strike`: restored signals converge in a large French
   strike against the president, opening a civic route through the city.

## Philosophical Question Bank

Use one primary question per quest. The current arc already covers freedom,
truth, justice, death/memory, success, and knowledge. Future quests can draw
from the same bank without changing the arc:

- Meaning of life: What gives a small life importance in a city that barely
  notices it?
- Freedom: Is freedom moving alone, or moving together toward something?
- Good and bad: Is a bad act still bad when it feeds someone hungry?
- Truth: Is truth what is real, what is stamped, or what a room agrees to
  admire?
- Justice: Is justice clean order, shared space, or fair recognition?
- Death: What remains after a life becomes memory, infrastructure, or ritual?
- Success: Is success being seen, being useful, or changing what happens next?
- Knowledge: What can really be known when signs, rumors, and official maps
  disagree?

## Quest Concepts

### `bois_de_vincennes_free_party`

- Location: Bois de Vincennes, night clearing behind a service path near the
  lake, where a hidden free party techno/dub sound system runs on borrowed
  batteries.
- Philosophical question: Is freedom still freedom when everyone follows the
  same beat?
- Player goal: Find the `bass_crumb_map`, a vibration pattern that points
  toward buried routes.
- Visible obstacle: Dancers, cables, dogs, speaker stacks, and battery crates
  make normal movement unreadable.
- Active challenge: Navigate the crowd, hop between crates, avoid boots, tug
  loose audio cables, and redirect a wobbling bass speaker so vibrations reveal
  breadcrumb markings in spilled flour.
- Clue or hint: A dub MC says, "The city has two hearts: one above ground for
  tourists, one below ground for people who know where to knock."
- Reward or world change: Night-zone underground entrances pulse faintly after
  the pigeon gains `has_bass_crumb_map`.
- Next hook: The bass pattern ends at a sealed maintenance grate marked with a
  tiny skull sticker, pointing to the Catacombes.
- Tone notes: Treat rave etiquette as a formal bird court: wing-bobbing as
  diplomacy, seed-sharing as guest-list validation, and cable chewing as
  "mixing."
- Content-pack notes: Author party NPCs, dialogue, music cue IDs, crowd
  patterns, interactable props, and `has_bass_crumb_map` as content data.

### `catacombes_bass_below`

- Location: Catacombes-adjacent service tunnels and ossuary chambers beneath
  southern Paris.
- Philosophical question: What remains of a life after the city turns it into
  infrastructure?
- Player goal: Follow the bass vibrations underground and recover a missing
  `bone_permit_fragment`.
- Visible obstacle: The tunnels are dark, maze-like, and patrolled by nervous
  municipal workers who keep rearranging warning signs.
- Active challenge: Match echo patterns from skull alcoves, push loose candles
  into safe sightlines, choose quiet perch routes over gravel, and rotate old
  signboards to open the correct passage.
- Clue or hint: A skull plaque points the wrong way, but its shadow forms an
  arrow when lit by a candle.
- Reward or world change: The `bone_permit_fragment` reveals that official city
  routes have been deliberately scrambled.
- Next hook: The fragment carries a clean-city stamp and a cafe receipt from Le
  Marais.
- Tone notes: Keep the Catacombes eerie but playful. The pigeon misunderstands
  mortality as extreme molting and briefly believes the skull rows are judging
  its posture.
- Content-pack notes: Author tunnel layout metadata, echo puzzle beats,
  municipal-worker dialogue, ossuary prop IDs, and reward flags in content data.

### `cafe_marais_gallery_gaze`

- Location: Le Marais cafe terrasse beside a small art gallery vernissage.
- Philosophical question: Is truth what is real, or what the room agrees to
  admire?
- Player goal: Enter the gallery opening and recover the
  `red_invitation_ribbon`, a clue tied to the presidential clean-city order.
- Visible obstacle: Fashionistas, a nervous gallery assistant, and cafe staff
  block the entrance because pigeons are considered "off-brand."
- Active challenge: Use social stealth: hop between chair backs, steal a foam
  "couture" moustache from an espresso cup, pose on a plinth, and choose short
  dialogue coos so the room accepts the pigeon as performance art.
- Clue or hint: A critic mutters, "Put a frame around anything and people stop
  asking if it belongs."
- Reward or world change: Gallery guests move outside to photograph the "living
  artwork," opening the route toward the Seine; the ribbon's ink bleeds into a
  tiny river-line mark when it touches spilled espresso.
- Next hook: A busker recognizes the river-line mark and says the same stamp is
  on a soggy fanfare score drifting near les quais de Seine.
- Tone notes: Satirize art-world status games and fashion rituals; the pigeon
  misunderstands prestige as feather maintenance.
- Content-pack notes: Keep NPC lines, gallery props, disguise items, invitation
  ribbon, music cue, and world-state flags in content data.

### `river_quais_fanfare_signal`

- Location: Les quais de Seine near bouquinistes, moored boats, benches, and a
  scattered fanfare band.
- Philosophical question: Is success being heard, or helping others find the
  rhythm that lets them move?
- Player goal: Help the fanfare band reassemble its protest melody before a
  bateau-mouche horn drowns it out.
- Visible obstacle: Sheet music is stuck under book crates, on a mooring rope,
  and beside a cyclist lane while the musicians are out of sync.
- Active challenge: Traverse parapets, ropes, benches, and instrument cases;
  peck music pages loose; then cue musicians in the right order by following the
  boat horn timing.
- Clue or hint: The drummer taps the missing rhythm on a crate:
  short-short-long, matching the horn delay under the bridge.
- Reward or world change: The fanfare plays a clear signal that draws cafe
  workers, diners, and street regulars into the wider anti-decree arc.
- Next hook: The trumpet player points to blocked restaurant terrasses where
  inspectors are counting crumbs as "public disorder."
- Tone notes: Keep the fanfare chaotic but affectionate: brass bravado, river
  acoustics, and a pigeon treating sheet music as nesting material.
- Content-pack notes: Store melody steps, musician NPCs, timing hints, score
  fragments, audio cue IDs, and crowd-state changes in content data.

### `street_terrasses_table_republic`

- Location: Parisian restaurant street with packed cafe terrasses, chalkboard
  menus, heaters, scooters, servers, and narrow chair lanes.
- Philosophical question: Is justice a clean pavement, or a shared table?
- Player goal: Carry the fanfare's stamped score through the terrasses and
  deliver it to the neighborhood strike steward.
- Visible obstacle: Servers, inspectors, chair mazes, menu boards, and table
  dogs create a moving barrier across the street.
- Active challenge: Navigate crowds, rotate chalkboards to redirect waiter
  paths, open umbrellas as cover, swap table-number stands, and time hops to
  the fanfare rhythm.
- Clue or hint: A dishwasher says, "Table twelve always gets served first, even
  when table twelve does not exist."
- Reward or world change: The terrasses join the protest: diners toss lawful
  crumbs, servers block inspectors with trays, and a street route opens toward
  metro territory.
- Next hook: The strike steward marks the next route through Stalingrad, where
  station regulars are arguing over broken signs and official stamps.
- Tone notes: Comedy comes from service choreography, terrace etiquette, and
  bureaucratic crumb enforcement; avoid generic tourist-street framing.
- Content-pack notes: Keep terrasse layout variants, table IDs, NPC barks,
  inspector rules, clue text, reward flags, and next-quest routing in content
  data.

### `stalingrad_crumb_constitution`

- Location: Stalingrad metro station around a ticket-machine area with broken
  screens, commuters, station regulars, confused tourists, and crackheads.
- Philosophical question: What can really be known when every sign is broken,
  delayed, or argued over?
- Player goal: Find the missing metro-route scrap explaining why pigeons across
  Paris are being redirected underground.
- Visible obstacle: The ticket-machine area has become an improvised debate
  court around an "hors service" screen.
- Active challenge: Navigate the platform crowd, hop between benches and
  railings, eavesdrop on short dialogue loops, and steal back torn route scraps
  without startling the group or stepping into cleaner spray.
- Clue or hint: A crackhead comparing ticket stamps says "truth is stamped,
  never spoken," pointing the pigeon toward a dropped RATP controller mark.
- Reward or world change: The station map updates with a hidden controller
  corridor, and NPCs shift from blocking machines to arguing over the pigeon's
  "official" crumb constitution.
- Next hook: The stamp points deeper into Le Metro, where route tags are being
  confiscated.
- Tone notes: Use the term crackhead for the setting, but avoid making every
  crackhead NPC a punchline or oracle. Keep comedy focused on bureaucracy,
  broken machines, overheard certainty, and pigeon misunderstandings of public
  order rather than flat cruelty.
- Content-pack notes: Store NPC barks, route scrap item text, station-state
  changes, music cue, and hidden-corridor unlock as content data.

### `ratp_controller_checkpoint`

- Location: Le Metro controller corridor.
- Philosophical question: Is a rule still just when it cannot recognize the
  life in front of it?
- Player goal: Slip through an RATP controller checkpoint and recover
  confiscated pigeon route tags before the network locks down.
- Visible obstacle: Controllers are checking tickets, Navigo passes, stroller
  wheels, buskers, and one pigeon-shaped "unvalidated passenger category."
- Active challenge: Use social stealth by shadowing commuter groups, pecking
  validator buttons, swapping decoy bottle-cap tickets, and timing hops between
  inspection cones.
- Clue or hint: A tired controller says extra staff are being reassigned to the
  president's strike route, and the confiscation clipboard lists Republique as
  the next pressure point.
- Reward or world change: The pigeon earns `metro_decoy_ticket`; controller
  patrols thin out in earlier metro rooms, and recovered route tags reveal the
  civic disruption path.
- Next hook: The recovered tags point above ground to a massive strike march.
- Tone notes: Controllers should feel officious, overworked, and weirdly
  literal rather than villainous.
- Content-pack notes: Define checkpoint patrol patterns, decoy ticket item,
  dialogue variants, route-tag collectibles, and patrol-thinning world state as
  replaceable content-pack entries.

### `republique_president_strike`

- Location: Place de la Republique during a large French strike against the
  president.
- Philosophical question: What is freedom: moving wherever you want, or moving
  together toward something?
- Player goal: Deliver recovered route tags to the strike signal cart so
  pigeons, commuters, and marchers can reopen a safe crossing through the city.
- Visible obstacle: Banners, drums, police barriers, scooters, union balloons,
  and a snack stand declared "temporarily revolutionary" fill the boulevard.
- Active challenge: Cross the moving crowd by reading chant rhythms, perching
  on signs, redirecting banner ropes, choosing brief dialogue responses, and
  triggering nonviolent crowd openings.
- Clue or hint: The metro tags align with chant call-and-response beats; when
  the pigeon follows the rhythm, the march briefly parts like a living
  timetable.
- Reward or world change: A civic route opens between metro, street, river, and
  future Paris zones; protest ambience replaces traffic noise, and NPCs call
  the pigeon "the tiny logistics committee."
- Next hook: The opened route can lead into a future finale or a new content
  pack about who wrote the clean-city order.
- Tone notes: Treat the strike as energetic, specific, and civic rather than
  generic chaos. Satire should target presidential grandeur, administrative
  confusion, and pigeon-scale labor theory.
- Content-pack notes: Keep chants, banners, crowd states, route unlocks,
  dialogue choices, ambience cues, and next-zone hooks in content data with
  localization-ready strings.

## Quest Review Checklist

- [ ] The quest has one clear player goal and one visible obstacle.
- [ ] The quest uses the standard loop: arrival, goal, obstacle, challenge,
  clue, reward or world change, next hook.
- [ ] The player actively does something beyond reading dialogue.
- [ ] The next interaction target is readable without random wandering.
- [ ] The quest fits an 8 to 12 minute session or is intentionally smaller.
- [ ] Backtracking introduces new information, a shortcut, or a changed world
  state.
- [ ] The philosophical question appears through play, space, consequences, or
  short dialogue.
- [ ] Comedy comes from pigeon-scale misunderstanding, local absurdity, systems,
  and social rituals, not generic stereotypes.
- [ ] Stalingrad content uses `crackhead` only where the setting calls for it
  and avoids flat cruelty.
- [ ] Rewards create a visible world-state change, map change, item, flag,
  shortcut, audio cue, or next hook.
- [ ] User-facing strings are localization-ready and not concatenated from
  fragments.
- [ ] Quest content stays in content-pack data or specs, not runtime code.
- [ ] IDs are stable lowercase resource IDs and are safe for saves, dialogue
  references, rewards, and tests.
- [ ] The PR includes validation notes and known gaps.

## Coherence Review

The eight quests make sense as a single arc because each reward becomes the next
quest's clue:

- The bass map from Bois de Vincennes reveals an underground entry.
- The Catacombes permit fragment exposes the clean-city stamp.
- The Marais ribbon shows the order also operates through status and social
  gatekeeping.
- The Seine fanfare turns a private clue into a public signal.
- The terrasse route converts public rhythm into neighborhood support.
- The Stalingrad route scrap ties street disruption to metro control.
- The RATP checkpoint turns confiscated tags into a route toward civic action.
- The Republique strike pays off the repeated rhythm, route, and rule motifs by
  opening the city through collective movement.

The quest order also covers the requested Paris settings without forcing every
zone into one long corridor. Future content packs can keep the order linear for
a chapter arc or branch after `catacombes_bass_below` into surface and metro
routes that later converge at `republique_president_strike`.
