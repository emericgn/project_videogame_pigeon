import { describe, expect, it } from 'vitest';
import {
  CRUMB_COURIER_QUEST_ID,
  FIRST_PLAYABLE_ZONE_ID,
} from '../../src/content/firstPlayableIds';
import {
  firstPlayableContent,
  firstPlayablePack,
  loadFirstPlayableContent,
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
  });

  it('validates the committed first playable pack', () => {
    expect(validateContentPack(firstPlayablePack)).toEqual({
      ok: true,
      errors: [],
    });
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
});
