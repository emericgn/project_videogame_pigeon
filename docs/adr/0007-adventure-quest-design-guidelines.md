# 0007. Adventure Quest Design Guidelines

Status: Accepted
Date: 2026-06-22

## Context

Future agents will create funny, story-led Paris pigeon quests across city,
metro, restaurant, nature, nightlife, underground, street, and protest settings.
Without shared rules, quests could drift into disconnected jokes, static
dialogue, filler tasks, or hard-coded content outside the modular content-pack
architecture.

## Decision

Adventure content must use this quest loop: arrival, player goal, visible
obstacle, active challenge, clue or hint, reward or world-state change, and next
hook.

Adapt action-adventure guidance to current capabilities. Combat may be future
mechanic, but quests must work without combat through traversal, exploration,
social stealth, environmental puzzles, crowd navigation, dialogue choices,
object interactions, and visible world changes.

Quest content belongs in replaceable content-pack data whenever possible.
Runtime, engine, and scene code must not become the source of truth for quest
text, NPC identities, philosophical themes, rewards, music cues, or local jokes.

Paris planning should include: Bois de Vincennes free party techno/dub,
Catacombes, Le Marais cafe with fashionistas and gallery, les quais de Seine
fanfare, Stalingrad metro station with crackheads, Le Metro with RATP
controllers, Paris streets with restaurants and cafe terrasses, and a large
French strike against the president.

Each quest should carry one philosophical question, such as meaning, freedom,
good/bad, truth, justice, death, success, or knowledge. Express it through
player action, environment, NPC behavior, and consequences instead of exposition.

## Consequences

- Agents have stable quest logic, tone, and review criteria.
- Content stays compatible with modular architecture because authored quest
  material remains in content packs/specs, not engine code.
- Rough-edged places can be funny when comedy targets absurd systems,
  institutions, social rituals, and pigeon misunderstanding rather than flat
  cruelty.
- Combat-heavy references must translate into non-combat play until combat is
  intentionally added.

## Alternatives

- Let each agent invent quest style: faster, but inconsistent.
- Put all quest details in `AGENTS.md`: visible, but ADRs are the durable
  decision record.
- Require combat in every quest: rejected because the current game is
  quest-driven and interaction-led.
