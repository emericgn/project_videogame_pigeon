import { describe, expect, it } from 'vitest';
import {
  FIRST_PLAYABLE_ZONE_ID,
  METRO_ZONE_ID,
} from '../../src/content/firstPlayableIds';
import {
  loadFirstPlayableSnapshot,
  saveFirstPlayableSnapshot,
} from '../../src/runtime/firstPlayableSave';
import {
  type GameSaveStorage,
  loadGameSave,
} from '../../src/runtime/saveState';

describe('first playable snapshot persistence', () => {
  it('persists the current zone and records newly visited zones', () => {
    const storage = createMemoryStorage();
    const initialSnapshot = loadFirstPlayableSnapshot(storage);

    const savedSnapshot = saveFirstPlayableSnapshot(
      {
        ...initialSnapshot,
        zoneId: METRO_ZONE_ID,
        position: {
          x: 168,
          y: 540,
          z: 0,
        },
      },
      storage,
    );

    expect(savedSnapshot).toMatchObject({
      zoneId: METRO_ZONE_ID,
      position: {
        x: 168,
        y: 540,
        z: 0,
      },
    });
    expect(loadFirstPlayableSnapshot(storage).zoneId).toBe(METRO_ZONE_ID);
    expect(loadGameSave(storage).world.visitedZoneIds).toEqual([
      FIRST_PLAYABLE_ZONE_ID,
      METRO_ZONE_ID,
    ]);
  });
});

function createMemoryStorage(): GameSaveStorage {
  const values = new Map<string, string>();

  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}
