import { describe, expect, it } from 'vitest';
import { firstPlayableContent } from '../../src/content/firstPlayableContent';
import {
  advanceQuestBibleRuntime,
  advanceQuestBibleRuntimeWithUpdate,
  createInitialQuestBibleRuntimeState,
  createQuestBibleSeedRewards,
  getActiveQuestBibleObjective,
  getQuestBibleInteractionEvent,
  getQuestBibleZoneEnterEvent,
  normalizeQuestBibleRuntimeState,
  questBibleQuestIds,
  unlockQuestBibleRuntime,
  unlockQuestBibleRuntimeWithUpdate,
  withQuestBiblePrerequisiteRewards,
} from '../../src/game/questBibleRuntime';
import {
  advanceCrumbCourier,
  createInitialQuestState,
} from '../../src/game/questState';
import {
  advanceTerraceQuest,
  createInitialTerraceQuestState,
} from '../../src/game/terraceQuestState';
import {
  createDefaultGameSave,
  getGenericQuestRuntimeValue,
  withGenericQuestRuntimeState,
} from '../../src/runtime/saveState';

const BOIS_QUEST_ID = 'bois_de_vincennes_free_party';
const CATACOMBES_QUEST_ID = 'catacombes_bass_below';
const BOIS_REWARD_ID = 'reward_bass_crumb_map';
const QUEST_BIBLE_ROUTE_QUEST_IDS = [
  'bois_de_vincennes_free_party',
  'catacombes_bass_below',
  'cafe_marais_gallery_gaze',
  'river_quais_fanfare_signal',
  'stalingrad_crumb_constitution',
  'ratp_controller_checkpoint',
  'republique_president_strike',
] as const;

describe('quest bible runtime coordinator', () => {
  it('returns authored content effects while preserving state-only helpers', () => {
    const lockedState = withQuestBiblePrerequisiteRewards(
      createInitialQuestBibleRuntimeState(),
      createQuestBibleSeedRewards(
        completeCrumbCourier(),
        createInitialTerraceQuestState(),
      ),
    );
    const unlockUpdate = unlockQuestBibleRuntimeWithUpdate(lockedState);

    expect(unlockUpdate.state.quests[BOIS_QUEST_ID]?.status).toBe('available');
    expect(unlockQuestBibleRuntime(lockedState)).toEqual(unlockUpdate.state);
    expect(
      unlockUpdate.appliedTransitions.map((transition) => transition.transitionId),
    ).toEqual(expect.arrayContaining(['unlock_after_crumb_courier']));
    expect(
      unlockUpdate.appliedEffects
        .filter((effect) => effect.effect.type === 'emit_content_effect')
        .map((effect) =>
          effect.effect.type === 'emit_content_effect'
            ? effect.effect.contentEffect
            : undefined,
        ),
    ).toEqual(
      expect.arrayContaining([
        {
          type: 'play-cue',
          id: 'cue_bois_bass_heard_from_park_gate',
        },
      ]),
    );

    const advanceUpdate = advanceQuestBibleRuntimeWithUpdate(unlockUpdate.state, {
      type: 'redirect_bass_speaker',
      questId: BOIS_QUEST_ID,
    });

    expect(advanceUpdate.state.quests[BOIS_QUEST_ID]?.status).toBe(
      'speaker_aligned',
    );
    expect(
      advanceQuestBibleRuntime(unlockUpdate.state, {
        type: 'redirect_bass_speaker',
        questId: BOIS_QUEST_ID,
      }),
    ).toEqual(advanceUpdate.state);
    expect(
      advanceUpdate.appliedEffects
        .filter((effect) => effect.effect.type === 'emit_content_effect')
        .map((effect) =>
          effect.effect.type === 'emit_content_effect'
            ? effect.effect.contentEffect
            : undefined,
        ),
    ).toEqual(
      expect.arrayContaining([
        {
          type: 'play-cue',
          id: 'cue_bois_speaker_finds_flour',
        },
      ]),
    );
  });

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

  it('resolves the full quest-bible route through authored targets', () => {
    let state = unlockQuestBibleRuntime(
      withQuestBiblePrerequisiteRewards(
        createInitialQuestBibleRuntimeState(),
        createQuestBibleSeedRewards(completeCrumbCourier(), completeTerrace()),
      ),
    );

    for (const questId of QUEST_BIBLE_ROUTE_QUEST_IDS) {
      for (let step = 0; step < 12; step += 1) {
        const quest = state.quests[questId];

        expect(quest, questId).toBeDefined();

        if (quest?.status === 'completed') {
          break;
        }

        const objective = getActiveQuestBibleObjective(state, questId);

        expect(objective, `${questId} active objective`).toBeDefined();

        const event = objective?.kind === 'reach-zone'
          ? getQuestBibleZoneEnterEvent(state, objective.targetId ?? '')
          : getNextQuestBibleInteractionEvent(state, questId);

        expect(event, `${questId}.${objective?.id}`).toBeDefined();

        const update = advanceQuestBibleRuntimeWithUpdate(state, event!);

        expect(update.appliedTransitions.length).toBeGreaterThan(0);
        state = update.state;
      }

      expect(state.quests[questId]?.status).toBe('completed');
    }
  });
});

function completeCrumbCourier() {
  let state = createInitialQuestState();

  state = advanceCrumbCourier(state, 'accept');
  state = advanceCrumbCourier(state, 'collect_tag');
  state = advanceCrumbCourier(state, 'return_tag');

  return state;
}

function completeTerrace() {
  let state = createInitialTerraceQuestState();

  state = advanceTerraceQuest(state, 'unlock');
  state = advanceTerraceQuest(state, 'collect_score');
  state = advanceTerraceQuest(state, 'route_table');
  state = advanceTerraceQuest(state, 'open_umbrella');
  state = advanceTerraceQuest(state, 'deliver_score');

  return state;
}

function getNextQuestBibleInteractionEvent(
  state: ReturnType<typeof createInitialQuestBibleRuntimeState>,
  questId: string,
) {
  return firstPlayableContent.interactables
    .map((interactable) => getQuestBibleInteractionEvent(state, interactable))
    .find((event) => event?.questId === questId);
}
