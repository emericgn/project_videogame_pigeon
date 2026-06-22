import type { CrumbCourierRuntimeState } from '../game/questState';
import {
  type AppearanceState,
  type EquipmentLoadoutState,
  type GameSaveStorage,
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
    equipment: normalizedSave.player.equipment,
  };
}

export function clearFirstPlayableSnapshot(storage?: GameSaveStorage): void {
  clearGameSave(storage);
}
