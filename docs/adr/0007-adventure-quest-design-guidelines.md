# 0007. Adventure Quest Design Guidelines

Status: Accepted
Date: 2026-06-22

## Context

The game is a funny, story-led 2.5D adventure about a pigeon in Paris. Future
agents will create quests across city, metro, restaurant, nature, nightlife,
underground, street, and protest settings. Without shared design rules, new
quests could drift into disconnected jokes, static dialogue, filler fetch tasks,
or hard-coded content that does not fit the modular content-pack architecture.

The project also needs a consistent tone: specific Paris locations, pigeon-scale
absurdity, recurring comedy, and deeper philosophical questions without turning
the game into a lecture or a postcard cliche.

## Decision

Future adventure and quest content must follow a shared quest design loop:
arrival, player goal, visible obstacle, active challenge, clue or hint, reward
or world-state change, and next hook.

Agents should adapt action-adventure design guidance to this project's current
capabilities. Combat may be planned as a future mechanic, but quests should work
without combat by using traversal, exploration, social stealth, environmental
puzzles, crowd navigation, dialogue choices, object interactions, and visible
world changes.

Quest content should be authored as replaceable content-pack data whenever
possible. Runtime, engine, and scene code must not become the source of truth
for quest text, NPC identities, philosophical themes, rewards, music cues, or
location-specific jokes.

Paris quest planning should include these settings: Bois de Vincennes free
party techno/dub, the Catacombes, a Le Marais cafe with fashionistas and an art
gallery, les quais de Seine with a fanfare band, Stalingrad metro station with
crackheads, Le Metro with RATP controllers, Parisian streets with restaurants
and cafe terrasses, and a large French strike against the president.

Each quest should include one philosophical question, such as the meaning of
life, freedom, good and bad, truth, justice, death, success, or what can really
be known. The question should be expressed through player action, environment,
NPC behavior, and consequences rather than long exposition.

## Consequences

- Agents have a stable logic and tone for creating Paris adventures.
- Quest proposals can be reviewed against clear structure, theme, and tone
  criteria before implementation.
- Content remains compatible with the modular architecture because authored
  quest material stays in content packs and specs rather than engine code.
- Sensitive or rough-edged locations can still be funny, but the comedy should
  target absurd situations, institutions, social rituals, and pigeon
  misunderstanding rather than flat cruelty.
- Combat-heavy guidance from generic action-adventure references must be
  translated into non-combat challenges until the project intentionally adds
  combat systems.

## Alternatives

- Let each agent invent its own quest style. This would speed up individual
  drafts but would create inconsistent tone, structure, and content quality.
- Put all quest details directly into AGENTS.md. This would make instructions
  visible, but ADRs are the project's durable record for workflow and content
  pipeline decisions.
- Require combat in every quest. This was rejected because the current game is
  quest-driven and interaction-led, and combat has not been accepted as a
  required runtime system.
