import { describe, expect, it } from 'vitest';
import { ratpControllerCheckpointSlice } from '../../../src/content/questBible/ratp_controller_checkpoint';
import { stalingradCrumbConstitutionSlice } from '../../../src/content/questBible/stalingrad_crumb_constitution';
import {
  advanceGenericQuestRuntime,
  createGenericQuestRuntime,
  getGenericQuestObjective,
  hasGenericQuestReward,
  hasGenericRuntimeFlag,
  type GenericQuestDefinition,
} from '../../../src/game/genericQuestRuntime';

const TERRACE_QUEST_ID = 'street_terrasses_table_republic';
const TERRACE_REWARD_ID = 'reward_terrace_support_route';
const STALINGRAD_QUEST_ID = 'stalingrad_crumb_constitution';
const STALINGRAD_REWARD_ID = 'reward_stalingrad_hidden_corridor';
const RATP_QUEST_ID = 'ratp_controller_checkpoint';
const RATP_REWARD_ID = 'reward_metro_decoy_ticket';

describe('P5.13 metro control quest bible slices', () => {
  it('keeps authored objective targets resolvable by local interactables', () => {
    for (const slice of [
      stalingradCrumbConstitutionSlice,
      ratpControllerCheckpointSlice,
    ]) {
      const interactableIds = new Set(
        slice.interactables.map((interactable) => interactable.id),
      );

      for (const objective of slice.quest.objectives) {
        expect(objective.targetId, objective.id).toBeDefined();
        expect(interactableIds.has(objective.targetId ?? '')).toBe(true);
      }
    }
  });

  it('progresses Stalingrad and then unlocks the RATP checkpoint from rewards', () => {
    const definitions = [
      {
        id: TERRACE_QUEST_ID,
        initialStatus: 'completed',
        transitions: [
          {
            id: 'grant_terrace_support_route',
            eventType: 'grant_terrace_support_route',
            fromStatus: 'completed',
            effects: [
              {
                type: 'grant_reward',
                rewardId: TERRACE_REWARD_ID,
              },
            ],
          },
        ],
      },
      stalingradCrumbConstitutionSlice.quest,
      ratpControllerCheckpointSlice.quest,
    ] satisfies readonly GenericQuestDefinition[];

    let state = createGenericQuestRuntime(definitions);

    state = advanceGenericQuestRuntime(state, definitions, {
      type: 'grant_terrace_support_route',
      questId: TERRACE_QUEST_ID,
    }).state;
    state = advanceGenericQuestRuntime(state, definitions, {
      type: 'unlock_stalingrad_route',
      questId: STALINGRAD_QUEST_ID,
    }).state;

    expect(state.quests[STALINGRAD_QUEST_ID]?.status).toBe('available');
    expect(
      getGenericQuestObjective(
        state,
        STALINGRAD_QUEST_ID,
        'hear_broken_sign_debate',
      )?.status,
    ).toBe('active');

    for (const type of [
      'hear_stalingrad_debate',
      'dodge_cleaner_spray',
      'collect_route_scrap',
      'match_controller_stamp',
      'declare_crumb_constitution',
    ]) {
      state = advanceGenericQuestRuntime(state, definitions, {
        type,
        questId: STALINGRAD_QUEST_ID,
      }).state;
    }

    expect(state.quests[STALINGRAD_QUEST_ID]?.status).toBe('completed');
    expect(
      hasGenericQuestReward(
        state,
        STALINGRAD_QUEST_ID,
        STALINGRAD_REWARD_ID,
      ),
    ).toBe(true);
    expect(
      hasGenericRuntimeFlag(
        state,
        'stalingrad_hidden_controller_corridor_open',
      ),
    ).toBe(true);

    state = advanceGenericQuestRuntime(state, definitions, {
      type: 'unlock_ratp_checkpoint',
      questId: RATP_QUEST_ID,
    }).state;

    expect(state.quests[RATP_QUEST_ID]?.status).toBe('available');
    expect(
      getGenericQuestObjective(state, RATP_QUEST_ID, 'press_validator_button')
        ?.status,
    ).toBe('active');
  });

  it('completes the RATP checkpoint and emits explicit world-state flags', () => {
    const definitions = [
      {
        id: STALINGRAD_QUEST_ID,
        initialStatus: 'completed',
        transitions: [
          {
            id: 'grant_stalingrad_corridor',
            eventType: 'grant_stalingrad_corridor',
            fromStatus: 'completed',
            effects: [
              {
                type: 'grant_reward',
                rewardId: STALINGRAD_REWARD_ID,
              },
            ],
          },
        ],
      },
      ratpControllerCheckpointSlice.quest,
    ] satisfies readonly GenericQuestDefinition[];

    let state = createGenericQuestRuntime(definitions);

    for (const event of [
      {
        type: 'grant_stalingrad_corridor',
        questId: STALINGRAD_QUEST_ID,
      },
      {
        type: 'unlock_ratp_checkpoint',
        questId: RATP_QUEST_ID,
      },
      {
        type: 'press_validator_button',
        questId: RATP_QUEST_ID,
      },
      {
        type: 'validate_decoy_ticket',
        questId: RATP_QUEST_ID,
      },
      {
        type: 'shadow_commuter_group',
        questId: RATP_QUEST_ID,
      },
      {
        type: 'cross_inspection_cones',
        questId: RATP_QUEST_ID,
      },
      {
        type: 'recover_route_tags',
        questId: RATP_QUEST_ID,
      },
      {
        type: 'read_republique_clipboard',
        questId: RATP_QUEST_ID,
      },
    ]) {
      state = advanceGenericQuestRuntime(state, definitions, event).state;
    }

    expect(state.quests[RATP_QUEST_ID]?.status).toBe('completed');
    expect(
      getGenericQuestObjective(state, RATP_QUEST_ID, 'read_republique_clipboard')
        ?.status,
    ).toBe('completed');
    expect(hasGenericQuestReward(state, RATP_QUEST_ID, RATP_REWARD_ID)).toBe(
      true,
    );
    expect(hasGenericRuntimeFlag(state, 'ratp_route_tags_recovered')).toBe(true);
    expect(hasGenericRuntimeFlag(state, 'metro_controller_patrols_thinned')).toBe(
      true,
    );
  });
});
