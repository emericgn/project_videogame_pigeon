import type { CrumbCourierRuntimeState } from '../game/questState';
import {
  type AppearanceState,
  type EquipmentLoadoutState,
  type GameSaveStorage,
  type InventoryState,
  type Vector3State,
  clearGameSave,
  getCrumbCourierQuestState,
  loadGameSave,
  saveGameSave,
  withCrumbCourierQuestState,
} from './saveState';

export interface FirstPlayableSnapshot {
  readonly position: Vector3State;
  readonly questState: CrumbCourierRuntimeState;
  readonly appearance: AppearanceState;
  readonly inventory: InventoryState;
  readonly equipment: EquipmentLoadoutState;
}

export function loadFirstPlayableSnapshot(
  storage?: GameSaveStorage,
): FirstPlayableSnapshot {
  const save = loadGameSave(storage);

  return {
    position: save.player.position,
    questState: getCrumbCourierQuestState(save),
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
  const updatedSave = withCrumbCourierQuestState(
    {
      ...currentSave,
      player: {
        ...currentSave.player,
        position: snapshot.position,
        appearance: snapshot.appearance,
        inventory: snapshot.inventory,
        equipment: snapshot.equipment,
      },
    },
    snapshot.questState,
  );
  const normalizedSave = saveGameSave(updatedSave, storage);

  return {
    position: normalizedSave.player.position,
    questState: getCrumbCourierQuestState(normalizedSave),
    appearance: normalizedSave.player.appearance,
    inventory: normalizedSave.player.inventory,
    equipment: normalizedSave.player.equipment,
  };
}

export function clearFirstPlayableSnapshot(storage?: GameSaveStorage): void {
  clearGameSave(storage);
}
