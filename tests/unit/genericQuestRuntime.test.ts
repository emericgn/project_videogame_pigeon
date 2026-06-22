import { describe, expect, it } from 'vitest';
import {
  advanceGenericQuestRuntime,
  createGenericQuestRuntime,
  getGenericQuestObjective,
  hasGenericQuestFlag,
  hasGenericQuestReward,
  hasGenericRuntimeFlag,
  normalizeGenericQuestRuntime,
  type GenericQuestDefinition,
} from '../../src/game/genericQuestRuntime';

describe('generic quest runtime', () => {
  it('applies data-authored transitions to the targeted quest only', () => {
    const definitions = [
      {
        id: 'terrace_debate',
        initialStatus: 'available',
        transitions: [
          {
            id: 'accept_terrace_case',
            eventType: 'accept',
            fromStatus: 'available',
            toStatus: 'active',
          },
        ],
      },
      {
        id: 'metro_ticket',
        initialStatus: 'available',
        transitions: [
          {
            id: 'accept_ticket_case',
            eventType: 'accept',
            fromStatus: 'available',
            toStatus: 'active',
          },
        ],
      },
    ] satisfies readonly GenericQuestDefinition[];
    const initialState = createGenericQuestRuntime(definitions);

    const update = advanceGenericQuestRuntime(initialState, definitions, {
      type: 'accept',
      questId: 'terrace_debate',
    });

    expect(update.appliedTransitions).toEqual([
      {
        questId: 'terrace_debate',
        transitionId: 'accept_terrace_case',
        fromStatus: 'available',
        toStatus: 'active',
      },
    ]);
    expect(update.state.quests.terrace_debate?.status).toBe('active');
    expect(update.state.quests.metro_ticket?.status).toBe('available');

    expect(
      advanceGenericQuestRuntime(update.state, definitions, {
        type: 'finish',
        questId: 'terrace_debate',
      }),
    ).toEqual({
      state: update.state,
      appliedTransitions: [],
      appliedEffects: [],
    });
  });

  it('tracks objective progress and gates later transitions on completion', () => {
    const definitions = [
      {
        id: 'kiosk_clues',
        initialStatus: 'active',
        objectives: [
          {
            id: 'collect_rumors',
            initialStatus: 'active',
            targetCount: 3,
          },
        ],
        transitions: [
          {
            id: 'collect_rumor',
            eventType: 'collect_rumor',
            fromStatus: 'active',
            effects: [
              {
                type: 'advance_objective',
                objectiveId: 'collect_rumors',
              },
            ],
          },
          {
            id: 'solve_kiosk_case',
            eventType: 'solve',
            fromStatus: 'active',
            toStatus: 'completed',
            conditions: [
              {
                type: 'objective_status',
                objectiveId: 'collect_rumors',
                status: 'completed',
              },
            ],
          },
        ],
      },
    ] satisfies readonly GenericQuestDefinition[];
    let state = createGenericQuestRuntime(definitions);

    expect(
      advanceGenericQuestRuntime(state, definitions, {
        type: 'solve',
        questId: 'kiosk_clues',
      }).state,
    ).toBe(state);

    for (const index of [1, 2, 3]) {
      state = advanceGenericQuestRuntime(state, definitions, {
        type: 'collect_rumor',
        questId: 'kiosk_clues',
      }).state;

      expect(
        getGenericQuestObjective(state, 'kiosk_clues', 'collect_rumors')
          ?.currentCount,
      ).toBe(index);
    }

    expect(
      getGenericQuestObjective(state, 'kiosk_clues', 'collect_rumors')?.status,
    ).toBe('completed');

    state = advanceGenericQuestRuntime(state, definitions, {
      type: 'solve',
      questId: 'kiosk_clues',
    }).state;

    expect(state.quests.kiosk_clues?.status).toBe('completed');
  });

  it('grants rewards once by default even when a transition repeats', () => {
    const definitions = [
      {
        id: 'crumb_appeal',
        initialStatus: 'ready',
        transitions: [
          {
            id: 'approve_appeal',
            eventType: 'approve',
            fromStatus: ['ready', 'completed'],
            toStatus: 'completed',
            effects: [
              {
                type: 'grant_reward',
                rewardId: 'tiny_beret',
                payload: {
                  catalogId: 'first_playable_appearance',
                },
              },
            ],
          },
        ],
      },
    ] satisfies readonly GenericQuestDefinition[];
    const firstUpdate = advanceGenericQuestRuntime(
      createGenericQuestRuntime(definitions),
      definitions,
      {
        type: 'approve',
        questId: 'crumb_appeal',
      },
    );
    const secondUpdate = advanceGenericQuestRuntime(
      firstUpdate.state,
      definitions,
      {
        type: 'approve',
        questId: 'crumb_appeal',
      },
    );

    expect(secondUpdate.state.rewards).toEqual([
      {
        rewardId: 'tiny_beret',
        sourceQuestId: 'crumb_appeal',
        sourceTransitionId: 'approve_appeal',
        grantedAtStatus: 'completed',
        payload: {
          catalogId: 'first_playable_appearance',
        },
      },
    ]);
    expect(
      hasGenericQuestReward(secondUpdate.state, 'crumb_appeal', 'tiny_beret'),
    ).toBe(true);
  });

  it('sets quest flags and uses them as transition conditions', () => {
    const definitions = [
      {
        id: 'elder_warning',
        initialStatus: 'available',
        transitions: [
          {
            id: 'hear_warning',
            eventType: 'hear_warning',
            fromStatus: 'available',
            toStatus: 'investigating',
            effects: [
              {
                type: 'set_quest_flag',
                flagId: 'warning_heard',
                value: true,
              },
            ],
          },
          {
            id: 'cross_square',
            eventType: 'cross_square',
            fromStatus: 'investigating',
            toStatus: 'ready_to_return',
            conditions: [
              {
                type: 'quest_flag',
                flagId: 'warning_heard',
              },
            ],
          },
        ],
      },
    ] satisfies readonly GenericQuestDefinition[];
    const initialState = createGenericQuestRuntime(definitions);

    expect(
      advanceGenericQuestRuntime(initialState, definitions, {
        type: 'cross_square',
        questId: 'elder_warning',
      }).state,
    ).toBe(initialState);

    const warnedState = advanceGenericQuestRuntime(initialState, definitions, {
      type: 'hear_warning',
      questId: 'elder_warning',
    }).state;

    expect(hasGenericQuestFlag(warnedState, 'elder_warning', 'warning_heard')).toBe(
      true,
    );

    const crossedState = advanceGenericQuestRuntime(warnedState, definitions, {
      type: 'cross_square',
      questId: 'elder_warning',
    }).state;

    expect(crossedState.quests.elder_warning?.status).toBe('ready_to_return');
  });

  it('returns simple content-pack effects while applying runtime flags', () => {
    const definitions = [
      {
        id: 'terrace_table_republic',
        initialStatus: 'debating',
        transitions: [
          {
            id: 'settle_table_motion',
            eventType: 'settle_motion',
            fromStatus: 'debating',
            effects: [
              {
                type: 'set_runtime_flag',
                flagId: 'terrace_tables_rearranged',
                value: true,
              },
              {
                type: 'emit_content_effect',
                contentEffect: {
                  type: 'set-flag',
                  id: 'terrace_tables_rearranged',
                  params: {
                    zoneId: 'rue_des_miettes',
                  },
                },
              },
            ],
          },
        ],
      },
    ] satisfies readonly GenericQuestDefinition[];
    const update = advanceGenericQuestRuntime(
      createGenericQuestRuntime(definitions),
      definitions,
      {
        type: 'settle_motion',
        questId: 'terrace_table_republic',
      },
    );

    expect(hasGenericRuntimeFlag(update.state, 'terrace_tables_rearranged')).toBe(
      true,
    );
    expect(update.appliedEffects).toEqual([
      {
        questId: 'terrace_table_republic',
        transitionId: 'settle_table_motion',
        effect: {
          type: 'set_runtime_flag',
          flagId: 'terrace_tables_rearranged',
          value: true,
        },
      },
      {
        questId: 'terrace_table_republic',
        transitionId: 'settle_table_motion',
        effect: {
          type: 'emit_content_effect',
          contentEffect: {
            type: 'set-flag',
            id: 'terrace_tables_rearranged',
            params: {
              zoneId: 'rue_des_miettes',
            },
          },
        },
      },
    ]);
  });

  it('normalizes serializable runtime state for later save wrappers', () => {
    const definitions = [
      {
        id: 'legacy_ready',
        initialStatus: 'available',
        initialFlags: {
          initially_visible: true,
        },
        objectives: [
          {
            id: 'bring_note',
            initialStatus: 'active',
            targetCount: 1,
          },
        ],
        transitions: [],
      },
    ] satisfies readonly GenericQuestDefinition[];

    expect(
      normalizeGenericQuestRuntime(definitions, {
        quests: {
          legacy_ready: {
            status: 'completed',
            objectives: {
              bring_note: {
                status: 'completed',
                currentCount: 1,
              },
            },
            flags: {
              bad: 'ignored',
              note_delivered: true,
            },
          },
        },
        flags: {
          world_changed: true,
          broken: 'ignored',
        },
        rewards: [
          {
            rewardId: 'ledger_stamp',
            sourceQuestId: 'legacy_ready',
            sourceTransitionId: 'stamp_ledger',
            grantedAtStatus: 'completed',
          },
          {
            rewardId: 'missing',
            sourceQuestId: 'missing_quest',
          },
        ],
      }),
    ).toEqual({
      quests: {
        legacy_ready: {
          questId: 'legacy_ready',
          status: 'completed',
          objectives: {
            bring_note: {
              objectiveId: 'bring_note',
              status: 'completed',
              currentCount: 1,
              targetCount: 1,
            },
          },
          flags: {
            initially_visible: true,
            note_delivered: true,
          },
        },
      },
      flags: {
        world_changed: true,
      },
      rewards: [
        {
          rewardId: 'ledger_stamp',
          sourceQuestId: 'legacy_ready',
          sourceTransitionId: 'stamp_ledger',
          grantedAtStatus: 'completed',
        },
      ],
    });
  });
});
