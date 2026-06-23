import { describe, expect, it } from 'vitest';
import { firstPlayableContent } from '../../src/content/firstPlayableContent';
import {
  advanceQuestBibleRuntime,
  createInitialQuestBibleRuntimeState,
  createQuestBibleSeedRewards,
  getActiveQuestBibleObjective,
  getQuestBibleInteractionEvent,
  normalizeQuestBibleRuntimeState,
  questBibleQuestIds,
  unlockQuestBibleRuntime,
  withQuestBiblePrerequisiteRewards,
} from '../../src/game/questBibleRuntime';
import {
  advanceCrumbCourier,
  createInitialQuestState,
} from '../../src/game/questState';
import { createInitialTerraceQuestState } from '../../src/game/terraceQuestState';
import {
  createDefaultGameSave,
  getGenericQuestRuntimeValue,
  withGenericQuestRuntimeState,
} from '../../src/runtime/saveState';

const BOIS_QUEST_ID = 'bois_de_vincennes_free_party';
const CATACOMBES_QUEST_ID = 'catacombes_bass_below';
const BOIS_REWARD_ID = 'reward_bass_crumb_map';

describe('quest bible runtime coordinator', () => {
  it('routes active objective targets through the real quest-bible content', () => {
    let state = unlockQuestBibleRuntime(
      withQuestBiblePrerequisiteRewards(
        createInitialQuestBibleRuntimeState(),
        createQuestBibleSeedRewards(
          completeCrumbCourier(),
          createInitialTerraceQuestState(),
        ),
      ),
    );

    expect(state.quests[BOIS_QUEST_ID]?.status).toBe('available');

    for (const expectedEvent of [
      'redirect_bass_speaker',
      'tug_party_cable',
      'collect_bass_crumb_map',
    ]) {
      const objective = getActiveQuestBibleObjective(state, BOIS_QUEST_ID);
      const target = firstPlayableContent.interactables.find(
        (interactable) => interactable.id === objective?.targetId,
      );

      expect(target, objective?.id).toBeDefined();

      const event = getQuestBibleInteractionEvent(state, target!);

      expect(event).toEqual({
        type: expectedEvent,
        questId: BOIS_QUEST_ID,
      });

      state = advanceQuestBibleRuntime(state, event!);
    }

    expect(state.quests[BOIS_QUEST_ID]?.status).toBe('completed');
    expect(state.quests[CATACOMBES_QUEST_ID]?.status).toBe('available');
    expect(
      state.rewards.some(
        (reward) =>
          reward.sourceQuestId === BOIS_QUEST_ID &&
          reward.rewardId === BOIS_REWARD_ID,
      ),
    ).toBe(true);
  });

  it('round-trips quest-bible runtime through generic quest saves', () => {
    const completedBoisState = advanceQuestBibleRuntime(
      advanceQuestBibleRuntime(
        advanceQuestBibleRuntime(
          unlockQuestBibleRuntime(
            withQuestBiblePrerequisiteRewards(
              createInitialQuestBibleRuntimeState(),
              createQuestBibleSeedRewards(
                completeCrumbCourier(),
                createInitialTerraceQuestState(),
              ),
            ),
          ),
          { type: 'redirect_bass_speaker', questId: BOIS_QUEST_ID },
        ),
        { type: 'tug_party_cable', questId: BOIS_QUEST_ID },
      ),
      { type: 'collect_bass_crumb_map', questId: BOIS_QUEST_ID },
    );
    const save = withGenericQuestRuntimeState(
      createDefaultGameSave(),
      completedBoisState,
      questBibleQuestIds,
    );
    const restored = normalizeQuestBibleRuntimeState(
      getGenericQuestRuntimeValue(save, questBibleQuestIds),
    );

    expect(restored.quests[BOIS_QUEST_ID]?.status).toBe('completed');
    expect(restored.quests[CATACOMBES_QUEST_ID]?.status).toBe('available');
  });
});

function completeCrumbCourier() {
  let state = createInitialQuestState();

  state = advanceCrumbCourier(state, 'accept');
  state = advanceCrumbCourier(state, 'collect_tag');
  state = advanceCrumbCourier(state, 'return_tag');

  return state;
}
