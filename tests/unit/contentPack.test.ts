import { describe, expect, it } from 'vitest';
import {
  CRUMB_COURIER_QUEST_ID,
  FIRST_PLAYABLE_ZONE_ID,
  METRO_ZONE_ID,
  NATURE_ZONE_ID,
  RESTAURANT_ZONE_ID,
} from '../../src/content/firstPlayableIds';
import {
  firstPlayableContent,
  firstPlayablePack,
  getFirstPlayableZone,
  loadFirstPlayableContent,
  resolveZoneExit,
  validateContentPack,
  type ContentPackData,
} from '../../src/content/firstPlayableContent';

describe('first playable content pack', () => {
  it('loads the Rue des Miettes slice from authored pack data', () => {
    expect(firstPlayableContent.packId).toBe('first_playable');
    expect(firstPlayableContent.zone).toMatchObject({
      id: FIRST_PLAYABLE_ZONE_ID,
      displayName: 'Rue des Miettes',
      width: 1600,
      height: 960,
    });
    expect(firstPlayableContent.playerStart).toEqual({
      x: 380,
      y: 690,
      facing: 'east',
    });
    expect(firstPlayableContent.objectives.completed).toBe(
      'First playable complete.',
    );
    expect(firstPlayableContent.zones.slice(0, 4).map((zone) => zone.kind)).toEqual([
      'city',
      'metro',
      'restaurant',
      'nature',
    ]);
    expect(firstPlayableContent.zones.length).toBeGreaterThan(4);
    expect(firstPlayableContent.ambientActors).toEqual(
      firstPlayablePack.ambientActors,
    );
  });

  it('validates the committed first playable pack', () => {
    expect(validateContentPack(firstPlayablePack)).toEqual({
      ok: true,
      errors: [],
    });
  });

  it('accepts optional ambient actors as non-interactive pack data', () => {
    const packWithAmbientActors = {
      ...firstPlayablePack,
      ambientActors: [
        {
          id: 'ambient_rooftop_pigeon',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: 502,
            y: 214,
          },
          animationId: 'peck',
          depthY: 218,
        },
      ],
    } satisfies ContentPackData;

    expect(validateContentPack(packWithAmbientActors)).toEqual({
      ok: true,
      errors: [],
    });
    expect(loadFirstPlayableContent(packWithAmbientActors).ambientActors).toEqual(
      packWithAmbientActors.ambientActors,
    );
  });

  it('reports malformed ambient actor definitions', () => {
    const cityZone = firstPlayablePack.zones[0];
    const malformed = {
      ...firstPlayablePack,
      ambientActors: [
        {
          id: 'bad actor id',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: 80,
            y: 80,
          },
          animationId: 'idle',
        },
        {
          id: 'ambient_duplicate',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: 120,
            y: 120,
          },
          animationId: 'walk',
        },
        {
          id: 'ambient_duplicate',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: 140,
            y: 140,
          },
          animationId: 'flutter',
        },
        {
          id: 'npc_cafe_owner',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: 160,
            y: 160,
          },
          animationId: 'idle',
        },
        {
          id: 'ambient_missing_zone',
          zoneId: 'missing_zone',
          position: {
            x: 180,
            y: 180,
          },
          animationId: 'peck',
        },
        {
          id: 'ambient_nonfinite_position',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: Number.POSITIVE_INFINITY,
            y: 200,
          },
          animationId: 'idle',
        },
        {
          id: 'ambient_out_of_zone',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: cityZone.size.width + 1,
            y: 220,
          },
          animationId: 'idle',
        },
        {
          id: 'ambient_bad_depth',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: 240,
            y: 240,
          },
          animationId: 'walk',
          depthY: Number.NaN,
        },
        {
          id: 'ambient_bad_animation',
          zoneId: FIRST_PLAYABLE_ZONE_ID,
          position: {
            x: 260,
            y: 260,
          },
          animationId: 'tap_dance' as never,
        },
      ],
    } satisfies ContentPackData;

    expect(validateContentPack(malformed).errors).toEqual(
      expect.arrayContaining([
        "Ambient actor id 'bad actor id' must use lower snake case.",
        "Duplicate ambient actor id 'ambient_duplicate'.",
        "Ambient actor 'npc_cafe_owner' conflicts with an interactable id.",
        "Ambient actor 'ambient_missing_zone' references missing zone 'missing_zone'.",
        "Ambient actor 'ambient_nonfinite_position' must have a finite position.",
        "Ambient actor 'ambient_out_of_zone' position (1601, 220) must be inside zone 'rue_des_miettes'.",
        "Ambient actor 'ambient_bad_depth' must have a finite depthY.",
        "Ambient actor 'ambient_bad_animation' uses unknown animation 'tap_dance'.",
      ]),
    );
  });

  it('loads the expanded Crumb Courier story arc metadata', () => {
    const [storyArc] = firstPlayableContent.storyArcs;

    expect(storyArc).toBeDefined();

    if (!storyArc) {
      throw new Error('Expected first playable story arc.');
    }

    expect(storyArc).toMatchObject({
      id: 'arc_crumb_courier_paris',
      questIds: [CRUMB_COURIER_QUEST_ID],
    });
    expect(storyArc.recurringJokes.map((joke) => joke.id)).toEqual([
      'joke_ministry_of_crumbs',
      'joke_left_facing_croissant',
      'joke_serious_soup',
    ]);
    expect(storyArc.stakes.map((stake) => stake.status)).toEqual([
      'not_started',
      'accepted',
      'tag_collected',
      'completed',
    ]);
    expect(storyArc.memorableNpcs.map((npc) => npc.interactableId)).toEqual([
      'npc_cafe_owner',
      'npc_kiosk_poet',
      'npc_terrace_critic',
      'npc_pigeon_elder',
    ]);
  });

  it('resolves data-defined exits between the four playable zone slices', () => {
    const city = getFirstPlayableZone(
      firstPlayableContent,
      FIRST_PLAYABLE_ZONE_ID,
    );

    expect(city.exits.map((exit) => exit.targetZoneId)).toEqual([
      METRO_ZONE_ID,
      RESTAURANT_ZONE_ID,
      NATURE_ZONE_ID,
    ]);

    expect(
      resolveZoneExit(
        firstPlayableContent,
        FIRST_PLAYABLE_ZONE_ID,
        'to_metro_platform',
      ),
    ).toMatchObject({
      targetZone: {
        id: METRO_ZONE_ID,
        kind: 'metro',
      },
      targetSpawn: {
        id: 'from_city',
      },
    });

    for (const zoneId of [METRO_ZONE_ID, RESTAURANT_ZONE_ID, NATURE_ZONE_ID]) {
      const [returnExit] = getFirstPlayableZone(firstPlayableContent, zoneId).exits;

      expect(
        resolveZoneExit(firstPlayableContent, zoneId, returnExit.id),
      ).toMatchObject({
        targetZone: {
          id: FIRST_PLAYABLE_ZONE_ID,
          kind: 'city',
        },
      });
    }
  });

  it('rejects a malformed start zone before scene creation', () => {
    const malformed = {
      ...firstPlayablePack,
      start: {
        ...firstPlayablePack.start,
        zoneId: 'missing_zone',
      },
    } satisfies ContentPackData;

    expect(validateContentPack(malformed).errors).toContain(
      "Start zone 'missing_zone' does not exist.",
    );
    expect(() => loadFirstPlayableContent(malformed)).toThrow(
      "Invalid content pack 'first_playable'",
    );
  });

  it('reports duplicate ids and missing quest actors', () => {
    const duplicateZone = firstPlayablePack.zones[0];
    const malformed = {
      ...firstPlayablePack,
      zones: [...firstPlayablePack.zones, duplicateZone],
      interactables: firstPlayablePack.interactables.filter(
        (interactable) => interactable.id !== 'prop_fountain',
      ),
    } satisfies ContentPackData;

    expect(validateContentPack(malformed).errors).toEqual(
      expect.arrayContaining([
        "Duplicate zone id 'rue_des_miettes'.",
        `Quest '${CRUMB_COURIER_QUEST_ID}' references missing actor 'prop_fountain'.`,
      ]),
    );
  });

  it('reports broken expanded story dialogue references', () => {
    const [storyArc] = firstPlayablePack.storyArcs;
    const malformed = {
      ...firstPlayablePack,
      storyArcs: [
        {
          ...storyArc,
          dialogueBeatIds: [
            ...storyArc.dialogueBeatIds,
            'missing_dialogue',
          ],
          memorableNpcs: [
            ...storyArc.memorableNpcs,
            {
              ...storyArc.memorableNpcs[0],
              interactableId: 'npc_missing_critic',
              dialogueIds: ['missing_npc_dialogue'],
            },
          ],
        },
      ],
    } satisfies ContentPackData;

    expect(validateContentPack(malformed).errors).toEqual(
      expect.arrayContaining([
        "Story arc 'arc_crumb_courier_paris' references missing dialogue 'missing_dialogue'.",
        "Story arc 'arc_crumb_courier_paris' references missing NPC 'npc_missing_critic'.",
        "Story arc 'arc_crumb_courier_paris' NPC 'npc_missing_critic' references missing dialogue 'missing_npc_dialogue'.",
      ]),
    );
  });

  it('reports broken status dialogue references on interactables', () => {
    const malformed = {
      ...firstPlayablePack,
      interactables: firstPlayablePack.interactables.map((interactable) =>
        interactable.id === 'npc_kiosk_poet'
          ? {
              ...interactable,
              dialogueByStatus: {
                ...interactable.dialogueByStatus,
                accepted: 'missing_kiosk_dialogue',
              },
            }
          : interactable,
      ),
    } satisfies ContentPackData;

    expect(validateContentPack(malformed).errors).toContain(
      "Interactable 'npc_kiosk_poet' references missing dialogue 'missing_kiosk_dialogue'.",
    );
  });

  it('reports exits that target missing zones or spawns', () => {
    const [city, metro, ...otherZones] = firstPlayablePack.zones;
    const [metroExit, restaurantExit, natureExit] = city.exits;
    const malformed = {
      ...firstPlayablePack,
      zones: [
        {
          ...city,
          exits: [
            {
              ...metroExit,
              targetZoneId: 'missing_zone',
            },
            {
              ...restaurantExit,
              targetSpawnPointId: 'missing_spawn',
            },
            natureExit,
          ],
        },
        metro,
        ...otherZones,
      ],
    } satisfies ContentPackData;

    expect(validateContentPack(malformed).errors).toEqual(
      expect.arrayContaining([
        "Exit 'rue_des_miettes.to_metro_platform' references missing zone 'missing_zone'.",
        "Exit 'rue_des_miettes.to_bistro' references missing spawn 'missing_spawn' in 'bistro_crumbs_interior'.",
      ]),
    );
  });
});
