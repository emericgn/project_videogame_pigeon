import { describe, expect, it } from 'vitest';
import {
  CRUMB_COURIER_QUEST_ID,
  CRUMB_COURIER_REWARD_ID,
  CRUMB_COURIER_TAG_ID,
  advanceCrumbCourier,
  createInitialQuestState,
} from '../../src/game/questState';
import { DEFAULT_AUDIO_THEME_ID } from '../../src/audio/defaultAudioTheme';
import {
  SAVE_KIND,
  SAVE_SCHEMA_VERSION,
  SAVE_STORAGE_KEY,
  type GameSaveState,
  type GameSaveStorage,
  type QuestSaveState,
  clearGameSave,
  createCrumbCourierQuestSave,
  createDefaultGameSave,
  getCrumbCourierQuestState,
  loadGameSave,
  parseGameSave,
  saveGameSave,
  serializeGameSave,
  withCrumbCourierQuestState,
} from '../../src/runtime/saveState';
import { DEFAULT_VISUAL_THEME_ID } from '../../src/themes/defaultVisualTheme';

const TERRACE_QUEST_ID = 'street_terrasses_table_republic';
const TERRACE_ROUTE_REWARD_ID = 'terrasse_route_to_stalingrad';

describe('game save state', () => {
  it('serializes and parses the contract-shaped first playable save', () => {
    const accepted = advanceCrumbCourier(createInitialQuestState(), 'accept');
    const collected = advanceCrumbCourier(accepted, 'collect_tag');
    const completed = advanceCrumbCourier(collected, 'return_tag');
    const save: GameSaveState = {
      schemaVersion: SAVE_SCHEMA_VERSION,
      kind: SAVE_KIND,
      saveId: 'slot_1',
      createdAt: '2026-06-22T10:00:00.000Z',
      updatedAt: '2026-06-22T10:05:00.000Z',
      playTimeSeconds: 300,
      content: {
        contentPackId: 'first_playable',
        contentPackVersion: '0.1.0',
        visualThemeId: DEFAULT_VISUAL_THEME_ID,
        visualThemeVersion: '0.1.0',
        audioThemeId: DEFAULT_AUDIO_THEME_ID,
        audioThemeVersion: '0.1.0',
        equipmentCatalogIds: ['first_playable_equipment'],
        appearanceCatalogIds: ['first_playable_appearance'],
      },
      player: {
        displayName: 'Inspector Plume',
        zoneId: 'rue_des_miettes',
        position: {
          x: 192,
          y: 256,
          z: 0,
        },
        facing: 'south',
        appearance: {
          catalogId: 'first_playable_appearance',
          slotSelections: {
            body: 'blue_gray',
            feathers: 'speckled',
          },
          colorSelections: {
            scarf: '#ffcc00',
          },
          unlockedOptionIds: [CRUMB_COURIER_REWARD_ID],
        },
        inventory: {
          items: [
            {
              itemId: CRUMB_COURIER_REWARD_ID,
              quantity: 1,
            },
          ],
        },
        equipment: {
          catalogId: 'first_playable_equipment',
          slotItems: {
            head: [CRUMB_COURIER_REWARD_ID],
          },
        },
      },
      quests: [
        {
          questId: 'crumb_courier',
          status: 'completed',
          objectives: [
            {
              objectiveId: 'talk_to_cafe_owner',
              status: 'completed',
            },
            {
              objectiveId: 'collect_chalk_tag',
              status: 'completed',
              currentCount: 1,
            },
            {
              objectiveId: 'return_to_cafe_owner',
              status: 'completed',
            },
          ],
          variables: {
            runtime_status: completed.status,
            progress_tag_ids: [CRUMB_COURIER_TAG_ID],
            reward_ids: [CRUMB_COURIER_REWARD_ID],
          },
        },
      ],
      dialogue: {
        seenNodeIds: ['cafe_intro'],
        conversationVariables: {
          cafe_intro_seen: true,
        },
      },
      world: {
        visitedZoneIds: ['rue_des_miettes'],
        flags: {
          first_playable_complete: true,
        },
        zoneStates: [
          {
            zoneId: 'rue_des_miettes',
            collectedItemIds: [CRUMB_COURIER_TAG_ID],
          },
        ],
      },
    };

    expect(parseGameSave(serializeGameSave(save))).toEqual(save);
    expect(getCrumbCourierQuestState(save)).toMatchObject({
      status: 'completed',
      rewards: [{ id: CRUMB_COURIER_REWARD_ID }],
    });
  });

  it('updates the crumb courier quest through a pure scene-facing helper', () => {
    const save = createDefaultGameSave();
    const accepted = advanceCrumbCourier(
      getCrumbCourierQuestState(save),
      'accept',
    );
    const updatedSave = withCrumbCourierQuestState(save, accepted);

    expect(updatedSave.quests).toContainEqual(
      expect.objectContaining({
        questId: 'crumb_courier',
        status: 'active',
      }),
    );
    expect(getCrumbCourierQuestState(updatedSave).status).toBe('accepted');
  });

  it('normalizes generic Crumb Courier quest saves into compatibility variables', () => {
    const genericQuestCases: {
      readonly quest: QuestSaveState;
      readonly expectedState: 'accepted' | 'tag_collected' | 'completed';
      readonly expectedProgressTags: readonly string[];
      readonly expectedRewardIds: readonly string[];
    }[] = [
      {
        quest: {
          questId: CRUMB_COURIER_QUEST_ID,
          status: 'active',
          objectives: [
            {
              objectiveId: 'collect_chalk_tag',
              status: 'active',
              currentCount: 0,
            },
          ],
        },
        expectedState: 'accepted',
        expectedProgressTags: [],
        expectedRewardIds: [],
      },
      {
        quest: {
          questId: CRUMB_COURIER_QUEST_ID,
          status: 'active',
          objectives: [
            {
              objectiveId: 'collect_chalk_tag',
              status: 'completed',
              currentCount: 1,
            },
            {
              objectiveId: 'return_to_cafe_owner',
              status: 'active',
            },
          ],
        },
        expectedState: 'tag_collected',
        expectedProgressTags: [CRUMB_COURIER_TAG_ID],
        expectedRewardIds: [],
      },
      {
        quest: {
          questId: CRUMB_COURIER_QUEST_ID,
          status: 'completed',
          objectives: [
            {
              objectiveId: 'collect_chalk_tag',
              status: 'completed',
              currentCount: 1,
            },
            {
              objectiveId: 'return_to_cafe_owner',
              status: 'completed',
            },
          ],
        },
        expectedState: 'completed',
        expectedProgressTags: [CRUMB_COURIER_TAG_ID],
        expectedRewardIds: [CRUMB_COURIER_REWARD_ID],
      },
    ];

    for (const {
      quest,
      expectedState,
      expectedProgressTags,
      expectedRewardIds,
    } of genericQuestCases) {
      const normalizedSave = parseSaveWithQuests([quest]);
      const normalizedQuest = getSavedQuest(
        normalizedSave,
        CRUMB_COURIER_QUEST_ID,
      );

      expect(getCrumbCourierQuestState(normalizedSave)).toMatchObject({
        status: expectedState,
        progressTags: expectedProgressTags,
      });
      expect(normalizedQuest?.variables).toEqual({
        runtime_status: expectedState,
        progress_tag_ids: expectedProgressTags,
        reward_ids: expectedRewardIds,
      });
    }
  });

  it('preserves unrelated generic quest saves beside the Crumb Courier wrapper', () => {
    const terraceQuest: QuestSaveState = {
      questId: TERRACE_QUEST_ID,
      status: 'active',
      objectives: [
        {
          objectiveId: 'borrow_tiny_menu',
          status: 'active',
          currentCount: 1,
        },
      ],
      variables: {
        table_claimed: false,
      },
    };

    const normalizedSave = parseSaveWithQuests([
      {
        questId: CRUMB_COURIER_QUEST_ID,
        status: 'active',
        objectives: [
          {
            objectiveId: 'collect_chalk_tag',
            status: 'active',
          },
        ],
      },
      terraceQuest,
    ]);

    expect(getSavedQuest(normalizedSave, terraceQuest.questId)).toEqual(
      terraceQuest,
    );
    expect(getCrumbCourierQuestState(normalizedSave).status).toBe('accepted');
  });

  it('round-trips multiple quest saves while updating the Crumb Courier wrapper', () => {
    const storage = createMemoryStorage();
    const terraceQuest = createTerraceQuestSave();
    const stalingradHookQuest: QuestSaveState = {
      questId: 'stalingrad_crumb_constitution',
      status: 'locked',
      objectives: [],
      variables: {
        unlocked_by_reward_id: TERRACE_ROUTE_REWARD_ID,
      },
    };
    const save = parseSaveWithQuests([
      {
        questId: CRUMB_COURIER_QUEST_ID,
        status: 'active',
        objectives: [
          {
            objectiveId: 'collect_chalk_tag',
            status: 'active',
          },
        ],
      },
      terraceQuest,
      stalingradHookQuest,
    ]);

    saveGameSave(save, storage);

    const loadedSave = loadGameSave(storage);

    expect(getCrumbCourierQuestState(loadedSave).status).toBe('accepted');
    expect(getSavedQuest(loadedSave, TERRACE_QUEST_ID)).toEqual(terraceQuest);
    expect(getSavedQuest(loadedSave, stalingradHookQuest.questId)).toEqual(
      stalingradHookQuest,
    );

    const collected = advanceCrumbCourier(
      getCrumbCourierQuestState(loadedSave),
      'collect_tag',
    );
    const completed = advanceCrumbCourier(collected, 'return_tag');
    const updatedSave = withCrumbCourierQuestState(loadedSave, completed);

    saveGameSave(updatedSave, storage);

    const reloadedUpdatedSave = loadGameSave(storage);

    expect(getCrumbCourierQuestState(reloadedUpdatedSave).status).toBe(
      'completed',
    );
    expect(getSavedQuest(reloadedUpdatedSave, TERRACE_QUEST_ID)).toEqual(
      terraceQuest,
    );
    expect(
      getSavedQuest(reloadedUpdatedSave, stalingradHookQuest.questId),
    ).toEqual(stalingradHookQuest);
  });

  it('filters malformed content and terrace quest reference ids from saves', () => {
    const parsed = parseGameSave(
      JSON.stringify({
        ...createDefaultGameSave(),
        content: {
          contentPackId: 'bad pack id',
          contentPackVersion: 'soon',
          visualThemeId: 'bad visual theme',
          visualThemeVersion: 'tomorrow',
          audioThemeId: 'bad audio theme',
          audioThemeVersion: 'later',
          equipmentCatalogIds: [
            'first_playable_equipment',
            'bad equipment catalog',
          ],
          appearanceCatalogIds: [
            'first_playable_appearance',
            'bad appearance catalog',
          ],
        },
        quests: [
          createCrumbCourierQuestSave(createInitialQuestState()),
          {
            questId: TERRACE_QUEST_ID,
            status: 'active',
            startedAt: 'not a date',
            completedAt: '2026-06-22T12:00:00.000Z',
            objectives: [
              {
                objectiveId: 'carry_fanfare_score',
                status: 'completed',
                currentCount: 1,
              },
              {
                objectiveId: 'bad objective id',
                status: 'active',
                currentCount: 1,
              },
              {
                objectiveId: 'deliver_score_to_strike_steward',
                status: 'pending',
              },
            ],
            variables: {
              route_open: true,
              missing_actor_id: 'npc_missing_steward',
              'bad variable key': true,
            },
          },
          {
            questId: 'bad quest id',
            status: 'active',
            objectives: [],
          },
        ],
      }),
    );
    const terraceQuest = getSavedQuest(parsed, TERRACE_QUEST_ID);

    expect(parsed.content).toMatchObject({
      contentPackId: 'first_playable',
      contentPackVersion: '0.1.0',
      equipmentCatalogIds: ['first_playable_equipment'],
      appearanceCatalogIds: ['first_playable_appearance'],
    });
    expect(parsed.content.visualThemeId).toBeUndefined();
    expect(parsed.content.visualThemeVersion).toBeUndefined();
    expect(parsed.content.audioThemeId).toBeUndefined();
    expect(parsed.content.audioThemeVersion).toBeUndefined();
    expect(terraceQuest).toEqual({
      questId: TERRACE_QUEST_ID,
      status: 'active',
      completedAt: '2026-06-22T12:00:00.000Z',
      objectives: [
        {
          objectiveId: 'carry_fanfare_score',
          status: 'completed',
          currentCount: 1,
        },
      ],
      variables: {
        route_open: true,
        missing_actor_id: 'npc_missing_steward',
      },
    });
    expect(getSavedQuest(parsed, 'bad quest id')).toBeUndefined();
  });

  it('defaults missing or malformed saves deterministically', () => {
    expect(parseGameSave(null)).toEqual(createDefaultGameSave());
    expect(parseGameSave('{')).toEqual(createDefaultGameSave());
    expect(
      parseGameSave(
        JSON.stringify({
          schemaVersion: '9.9.9',
          kind: SAVE_KIND,
          player: {},
          quests: [],
        }),
      ),
    ).toEqual(createDefaultGameSave());
  });

  it('normalizes invalid nested save fields without throwing', () => {
    const parsed = parseGameSave(
      JSON.stringify({
        schemaVersion: SAVE_SCHEMA_VERSION,
        kind: SAVE_KIND,
        saveId: 'bad slot',
        createdAt: 'not a date',
        updatedAt: '2026-06-22T11:00:00.000Z',
        playTimeSeconds: -20,
        content: {
          contentPackId: '',
          contentPackVersion: 'not-semver',
          equipmentCatalogIds: ['first_playable_equipment', 'bad id'],
        },
        player: {
          displayName: '',
          zoneId: '',
          position: {
            x: 'west',
            y: 44,
          },
          facing: 'up',
          appearance: {
            catalogId: 'first_playable_appearance',
            slotSelections: {
              body: 'white',
              'bad slot': 'ignored',
            },
            colorSelections: {
              scarf: 'yellow',
              beak: '#ffaa00',
            },
            unlockedOptionIds: [
              CRUMB_COURIER_REWARD_ID,
              CRUMB_COURIER_REWARD_ID,
              12,
            ],
          },
          inventory: {
            items: [
              {
                itemId: CRUMB_COURIER_REWARD_ID,
                quantity: 1,
              },
              {
                itemId: CRUMB_COURIER_REWARD_ID,
                quantity: 2,
              },
              {
                itemId: 'bad item',
                quantity: 1,
              },
            ],
          },
          equipment: {
            catalogId: 'first_playable_equipment',
            slotItems: {
              head: [CRUMB_COURIER_REWARD_ID, CRUMB_COURIER_REWARD_ID, 99],
              'bad slot': [CRUMB_COURIER_REWARD_ID],
            },
          },
        },
        quests: [
          {
            questId: 'crumb_courier',
            status: 'completed',
            objectives: [],
            variables: {
              runtime_status: 'completed',
              progress_tag_ids: [],
              reward_ids: [],
            },
          },
        ],
        world: {
          visitedZoneIds: [],
          flags: {
            first_playable_complete: true,
            'bad flag': true,
            ignored: 'yes',
          },
          zoneStates: [
            {
              zoneId: 'rue_des_miettes',
              collectedItemIds: [
                CRUMB_COURIER_TAG_ID,
                CRUMB_COURIER_TAG_ID,
                'bad item',
              ],
            },
          ],
        },
      }),
    );

    expect(parsed.saveId).toBe('local_first_playable');
    expect(parsed.createdAt).toBe('2026-06-22T00:00:00.000Z');
    expect(parsed.updatedAt).toBe('2026-06-22T11:00:00.000Z');
    expect(parsed.playTimeSeconds).toBeUndefined();
    expect(parsed.content).toMatchObject({
      contentPackId: 'first_playable',
      contentPackVersion: '0.1.0',
      equipmentCatalogIds: ['first_playable_equipment'],
    });
    expect(parsed.player).toMatchObject({
      displayName: 'Paris Pigeon',
      zoneId: 'rue_des_miettes',
      position: {
        x: 380,
        y: 44,
        z: 0,
      },
      facing: 'east',
    });
    expect(parsed.player.appearance).toEqual({
      catalogId: 'first_playable_appearance',
      slotSelections: {
        body: 'white',
      },
      colorSelections: {
        beak: '#ffaa00',
      },
      unlockedOptionIds: [CRUMB_COURIER_REWARD_ID],
    });
    expect(parsed.player.inventory).toEqual({
      items: [
        {
          itemId: CRUMB_COURIER_REWARD_ID,
          quantity: 3,
        },
      ],
    });
    expect(parsed.player.equipment).toEqual({
      catalogId: 'first_playable_equipment',
      slotItems: {
        head: [CRUMB_COURIER_REWARD_ID],
      },
    });
    expect(parsed.world).toMatchObject({
      visitedZoneIds: ['rue_des_miettes'],
      flags: {
        first_playable_complete: true,
      },
      zoneStates: [
        {
          zoneId: 'rue_des_miettes',
          collectedItemIds: [CRUMB_COURIER_TAG_ID],
        },
      ],
    });
    expect(getCrumbCourierQuestState(parsed)).toMatchObject({
      status: 'completed',
      progressTags: [CRUMB_COURIER_TAG_ID],
      rewards: [{ id: CRUMB_COURIER_REWARD_ID }],
    });
  });

  it('loads, saves, and clears through a localStorage-shaped adapter', () => {
    const storage = createMemoryStorage();
    const save = createDefaultGameSave();

    saveGameSave(save, storage);

    expect(storage.getItem(SAVE_STORAGE_KEY)).toBeTypeOf('string');
    expect(loadGameSave(storage)).toEqual(save);

    clearGameSave(storage);

    expect(storage.getItem(SAVE_STORAGE_KEY)).toBeNull();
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

function parseSaveWithQuests(
  quests: readonly QuestSaveState[],
): GameSaveState {
  return parseGameSave(
    JSON.stringify({
      ...createDefaultGameSave(),
      quests,
    }),
  );
}

function getSavedQuest(
  save: GameSaveState,
  questId: string,
): QuestSaveState | undefined {
  return save.quests.find((quest) => quest.questId === questId);
}

function createTerraceQuestSave(): QuestSaveState {
  return {
    questId: TERRACE_QUEST_ID,
    status: 'active',
    startedAt: '2026-06-22T12:00:00.000Z',
    objectives: [
      {
        objectiveId: 'carry_fanfare_score',
        status: 'completed',
        currentCount: 1,
      },
      {
        objectiveId: 'redirect_waiter_paths',
        status: 'active',
        currentCount: 1,
      },
      {
        objectiveId: 'deliver_score_to_strike_steward',
        status: 'inactive',
      },
    ],
    variables: {
      route_open: false,
      current_table_id: 'table_12',
      reward_id: TERRACE_ROUTE_REWARD_ID,
    },
  };
}
