import type { CrumbCourierRuntimeState } from '../game/questState';
import type { TerraceRuntimeState } from '../game/terraceQuestState';
import {
  createQuestBibleSeedRewards,
  normalizeQuestBibleRuntimeState,
  questBibleQuestIds,
} from '../game/questBibleRuntime';
import type { GenericQuestRuntimeState } from '../game/genericQuestRuntime';
import {
  type AppearanceState,
  type EquipmentLoadoutState,
  type GameSaveStorage,
  type InventoryState,
  type Vector3State,
  clearGameSave,
  getCrumbCourierQuestState,
  getGenericQuestRuntimeValue,
  getTerraceQuestState,
  loadGameSave,
  saveGameSave,
  withCrumbCourierQuestState,
  withGenericQuestRuntimeState,
  withTerraceQuestState,
} from './saveState';

export interface FirstPlayableSnapshot {
  readonly zoneId: string;
  readonly position: Vector3State;
  readonly questState: CrumbCourierRuntimeState;
  readonly terraceQuestState: TerraceRuntimeState;
  readonly genericQuestRuntimeState: GenericQuestRuntimeState;
  readonly appearance: AppearanceState;
  readonly inventory: InventoryState;
  readonly equipment: EquipmentLoadoutState;
}

export function loadFirstPlayableSnapshot(
  storage?: GameSaveStorage,
): FirstPlayableSnapshot {
  const save = loadGameSave(storage);
  const questState = getCrumbCourierQuestState(save);
  const terraceQuestState = getTerraceQuestState(save);

  return {
    zoneId: save.player.zoneId,
    position: save.player.position,
    questState,
    terraceQuestState,
    genericQuestRuntimeState: normalizeQuestBibleRuntimeState(
      getGenericQuestRuntimeValue(
        save,
        questBibleQuestIds,
        createQuestBibleSeedRewards(questState, terraceQuestState),
      ),
    ),
    appearance: save.player.appearance,
    inventory: save.player.inventory,
    equipment: save.player.equipment,
  };
}

export function saveFirstPlayableSnapshot(
  snapshot: FirstPlayableSnapshot,
  storage?: GameSaveStorage,
): FirstPlayableSnapshot {
  const currentSave = loadGameSave(storage);
  const visitedZoneIds = Array.from(
    new Set([...currentSave.world.visitedZoneIds, snapshot.zoneId]),
  );
  const existingZoneStates = currentSave.world.zoneStates ?? [];
  const updatedSave = withGenericQuestRuntimeState(
    withTerraceQuestState(
      withCrumbCourierQuestState(
        {
          ...currentSave,
          player: {
            ...currentSave.player,
            zoneId: snapshot.zoneId,
            position: snapshot.position,
            appearance: snapshot.appearance,
            inventory: snapshot.inventory,
            equipment: snapshot.equipment,
          },
          world: {
            ...currentSave.world,
            visitedZoneIds,
            zoneStates: existingZoneStates.some(
              (zoneState) => zoneState.zoneId === snapshot.zoneId,
            )
              ? existingZoneStates
              : [
                  ...existingZoneStates,
                  {
                    zoneId: snapshot.zoneId,
                    collectedItemIds: [],
                  },
                ],
          },
        },
        snapshot.questState,
      ),
      snapshot.terraceQuestState,
    ),
    snapshot.genericQuestRuntimeState,
    questBibleQuestIds,
  );
  const normalizedSave = saveGameSave(updatedSave, storage);
  const questState = getCrumbCourierQuestState(normalizedSave);
  const terraceQuestState = getTerraceQuestState(normalizedSave);

  return {
    zoneId: normalizedSave.player.zoneId,
    position: normalizedSave.player.position,
    questState,
    terraceQuestState,
    genericQuestRuntimeState: normalizeQuestBibleRuntimeState(
      getGenericQuestRuntimeValue(
        normalizedSave,
        questBibleQuestIds,
        createQuestBibleSeedRewards(questState, terraceQuestState),
      ),
    ),
    appearance: normalizedSave.player.appearance,
    inventory: normalizedSave.player.inventory,
    equipment: normalizedSave.player.equipment,
  };
}

export function clearFirstPlayableSnapshot(storage?: GameSaveStorage): void {
  clearGameSave(storage);
}
