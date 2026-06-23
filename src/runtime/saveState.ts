import {
  CRUMB_COURIER_QUEST_ID,
  type CrumbCourierQuestStatus,
  type CrumbCourierRuntimeState,
  createInitialQuestState,
  normalizeCrumbCourierQuestState,
} from '../game/questState';
import {
  TERRACE_QUEST_ID,
  TERRACE_ROUTE_OPEN_FLAG_ID,
  TERRACE_TABLE_TWELVE_STAND_ID,
  createInitialTerraceQuestState,
  getTerraceRouteStepCount,
  normalizeTerraceQuestState,
  terraceObjectiveIds,
  type TerraceQuestStatus,
  type TerraceRuntimeState,
} from '../game/terraceQuestState';
import type {
  GenericQuestRewardGrant,
  GenericQuestRuntimeState,
  GenericQuestState,
} from '../game/genericQuestRuntime';
import { DEFAULT_AUDIO_THEME_ID } from '../audio/defaultAudioTheme';
import { DEFAULT_VISUAL_THEME_ID } from '../themes/defaultVisualTheme';

export const SAVE_SCHEMA_VERSION = '0.1.0';
export const SAVE_KIND = 'save-file';
export const SAVE_STORAGE_KEY = 'paris-pigeon-adventure:save';

export const DEFAULT_SAVE_ID = 'local_first_playable';
export const DEFAULT_SAVE_TIMESTAMP = '2026-06-22T00:00:00.000Z';
export const FIRST_PLAYABLE_CONTENT_PACK_ID = 'first_playable';
export const FIRST_PLAYABLE_ZONE_ID = 'rue_des_miettes';
export const FIRST_PLAYABLE_APPEARANCE_CATALOG_ID =
  'first_playable_appearance';
export const FIRST_PLAYABLE_EQUIPMENT_CATALOG_ID = 'first_playable_equipment';

export type FacingDirection = 'north' | 'east' | 'south' | 'west';
export type SaveQuestStatus =
  | 'locked'
  | 'available'
  | 'active'
  | 'completed'
  | 'failed';
export type SaveObjectiveStatus =
  | 'inactive'
  | 'active'
  | 'completed'
  | 'failed';
export type VariableValue =
  | string
  | number
  | boolean
  | null
  | readonly unknown[]
  | Readonly<Record<string, unknown>>;

export interface Vector3State {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface ContentSnapshotState {
  readonly contentPackId: string;
  readonly contentPackVersion: string;
  readonly visualThemeId?: string;
  readonly visualThemeVersion?: string;
  readonly audioThemeId?: string;
  readonly audioThemeVersion?: string;
  readonly equipmentCatalogIds?: readonly string[];
  readonly appearanceCatalogIds?: readonly string[];
}

export interface AppearanceState {
  readonly catalogId: string;
  readonly slotSelections: Readonly<Record<string, string>>;
  readonly colorSelections?: Readonly<Record<string, string>>;
  readonly unlockedOptionIds?: readonly string[];
}

export interface InventoryEntryState {
  readonly itemId: string;
  readonly quantity: number;
}

export interface InventoryState {
  readonly items: readonly InventoryEntryState[];
}

export interface EquipmentLoadoutState {
  readonly catalogId?: string;
  readonly slotItems: Readonly<Record<string, readonly string[]>>;
}

export interface PlayerSaveState {
  readonly displayName: string;
  readonly zoneId: string;
  readonly position: Vector3State;
  readonly facing: FacingDirection;
  readonly appearance: AppearanceState;
  readonly inventory: InventoryState;
  readonly equipment: EquipmentLoadoutState;
  readonly variables?: Readonly<Record<string, VariableValue>>;
}

export interface ObjectiveSaveState {
  readonly objectiveId: string;
  readonly status: SaveObjectiveStatus;
  readonly currentCount?: number;
}

export interface QuestSaveState {
  readonly questId: string;
  readonly status: SaveQuestStatus;
  readonly startedAt?: string;
  readonly completedAt?: string;
  readonly objectives: readonly ObjectiveSaveState[];
  readonly variables?: Readonly<Record<string, VariableValue>>;
}

export interface DialogueSaveState {
  readonly seenNodeIds?: readonly string[];
  readonly conversationVariables?: Readonly<Record<string, VariableValue>>;
}

export interface ZoneSaveState {
  readonly zoneId: string;
  readonly collectedItemIds?: readonly string[];
  readonly variables?: Readonly<Record<string, VariableValue>>;
}

export interface WorldSaveState {
  readonly visitedZoneIds: readonly string[];
  readonly flags: Readonly<Record<string, boolean>>;
  readonly zoneStates?: readonly ZoneSaveState[];
  readonly variables?: Readonly<Record<string, VariableValue>>;
}

export interface GameSaveState {
  readonly schemaVersion: typeof SAVE_SCHEMA_VERSION;
  readonly kind: typeof SAVE_KIND;
  readonly saveId: string;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly playTimeSeconds?: number;
  readonly content: ContentSnapshotState;
  readonly player: PlayerSaveState;
  readonly quests: readonly QuestSaveState[];
  readonly dialogue?: DialogueSaveState;
  readonly world: WorldSaveState;
}

export interface GameSaveStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const crumbCourierObjectiveIds = {
  talkToCafeOwner: 'talk_to_cafe_owner',
  collectChalkTag: 'collect_chalk_tag',
  returnToCafeOwner: 'return_to_cafe_owner',
} as const;

const resourceIdPattern = /^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*$/;
const hexColorPattern = /^#(?:[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/;
const packageVersionPattern =
  /^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
const saveQuestStatuses: ReadonlySet<string> = new Set([
  'locked',
  'available',
  'active',
  'completed',
  'failed',
]);
const saveObjectiveStatuses: ReadonlySet<string> = new Set([
  'inactive',
  'active',
  'completed',
  'failed',
]);
const facingDirections: ReadonlySet<string> = new Set([
  'north',
  'east',
  'south',
  'west',
]);

const defaultContent = {
  contentPackId: FIRST_PLAYABLE_CONTENT_PACK_ID,
  contentPackVersion: SAVE_SCHEMA_VERSION,
  visualThemeId: DEFAULT_VISUAL_THEME_ID,
  visualThemeVersion: SAVE_SCHEMA_VERSION,
  audioThemeId: DEFAULT_AUDIO_THEME_ID,
  audioThemeVersion: SAVE_SCHEMA_VERSION,
  equipmentCatalogIds: [FIRST_PLAYABLE_EQUIPMENT_CATALOG_ID],
  appearanceCatalogIds: [FIRST_PLAYABLE_APPEARANCE_CATALOG_ID],
} as const satisfies ContentSnapshotState;

const defaultPlayer = {
  displayName: 'Paris Pigeon',
  zoneId: FIRST_PLAYABLE_ZONE_ID,
  position: {
    x: 380,
    y: 690,
    z: 0,
  },
  facing: 'east',
  appearance: {
    catalogId: FIRST_PLAYABLE_APPEARANCE_CATALOG_ID,
    slotSelections: {
      body: 'default_gray',
      feathers: 'paris_gray',
    },
    colorSelections: {},
    unlockedOptionIds: [],
  },
  inventory: {
    items: [],
  },
  equipment: {
    catalogId: FIRST_PLAYABLE_EQUIPMENT_CATALOG_ID,
    slotItems: {},
  },
} as const satisfies PlayerSaveState;

const defaultWorld = {
  visitedZoneIds: [FIRST_PLAYABLE_ZONE_ID],
  flags: {},
  zoneStates: [
    {
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      collectedItemIds: [],
    },
  ],
} as const satisfies WorldSaveState;

export function createDefaultGameSave(): GameSaveState {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    kind: SAVE_KIND,
    saveId: DEFAULT_SAVE_ID,
    createdAt: DEFAULT_SAVE_TIMESTAMP,
    updatedAt: DEFAULT_SAVE_TIMESTAMP,
    playTimeSeconds: 0,
    content: cloneContent(defaultContent),
    player: clonePlayer(defaultPlayer),
    quests: [createCrumbCourierQuestSave(createInitialQuestState())],
    dialogue: {
      seenNodeIds: [],
      conversationVariables: {},
    },
    world: cloneWorld(defaultWorld),
  };
}

export function createCrumbCourierQuestSave(
  state: CrumbCourierRuntimeState,
): QuestSaveState {
  const normalizedState = normalizeCrumbCourierQuestState(state);

  return {
    questId: CRUMB_COURIER_QUEST_ID,
    status: toSaveQuestStatus(normalizedState.status),
    objectives: createCrumbCourierObjectives(normalizedState.status),
    variables: {
      runtime_status: normalizedState.status,
      progress_tag_ids: [...normalizedState.progressTags],
      reward_ids: normalizedState.rewards.map((reward) => reward.id),
    },
  };
}

export function getCrumbCourierQuestState(
  save: GameSaveState,
): CrumbCourierRuntimeState {
  const quest = save.quests.find(
    (questSave) => questSave.questId === CRUMB_COURIER_QUEST_ID,
  );

  return quest
    ? inferCrumbCourierRuntimeState(quest as unknown as Record<string, unknown>)
    : createInitialQuestState();
}

export function createTerraceQuestSave(
  state: TerraceRuntimeState,
): QuestSaveState {
  const normalizedState = normalizeTerraceQuestState(state);

  return {
    questId: TERRACE_QUEST_ID,
    status: toTerraceSaveQuestStatus(normalizedState.status),
    objectives: createTerraceObjectives(normalizedState),
    variables: {
      runtime_status: normalizedState.status,
      progress_item_ids: [...normalizedState.progressItems],
      quest_flags: { ...normalizedState.flags },
      reward_ids: normalizedState.rewards.map((reward) => reward.id),
    },
  };
}

export function getTerraceQuestState(save: GameSaveState): TerraceRuntimeState {
  const quest = save.quests.find(
    (questSave) => questSave.questId === TERRACE_QUEST_ID,
  );

  return quest
    ? inferTerraceRuntimeState(quest as unknown as Record<string, unknown>)
    : createInitialTerraceQuestState();
}

export function withCrumbCourierQuestState(
  save: GameSaveState,
  state: CrumbCourierRuntimeState,
): GameSaveState {
  const questSave = createCrumbCourierQuestSave(state);
  const otherQuests = save.quests.filter(
    (quest) => quest.questId !== CRUMB_COURIER_QUEST_ID,
  );

  return normalizeGameSave({
    ...save,
    quests: [...otherQuests, questSave],
  });
}

export function withTerraceQuestState(
  save: GameSaveState,
  state: TerraceRuntimeState,
): GameSaveState {
  const questSave = createTerraceQuestSave(state);
  const otherQuests = save.quests.filter(
    (quest) => quest.questId !== TERRACE_QUEST_ID,
  );

  return normalizeGameSave({
    ...save,
    quests: [...otherQuests, questSave],
    world: {
      ...save.world,
      flags: {
        ...save.world.flags,
        ...(state.status === 'completed'
          ? { [TERRACE_ROUTE_OPEN_FLAG_ID]: true }
          : {}),
      },
    },
  });
}

export function getGenericQuestRuntimeValue(
  save: GameSaveState,
  questIds: readonly string[],
  seedRewards: readonly GenericQuestRewardGrant[] = [],
): unknown {
  const questIdSet = new Set(questIds);
  const questSaves = save.quests.filter((quest) =>
    questIdSet.has(quest.questId),
  );
  const quests = Object.fromEntries(
    questSaves.map((quest) => [quest.questId, createGenericRuntimeQuest(quest)]),
  );
  const rewards = questSaves.flatMap(createGenericRewardGrantsFromQuestSave);

  return {
    flags: save.world.flags,
    quests,
    rewards: [...seedRewards, ...rewards],
  };
}

export function withGenericQuestRuntimeState(
  save: GameSaveState,
  state: GenericQuestRuntimeState,
  questIds: readonly string[],
): GameSaveState {
  const questIdSet = new Set(questIds);
  const genericQuestSaves = questIds
    .map((questId) => state.quests[questId])
    .filter((quest): quest is GenericQuestState => quest !== undefined)
    .map((quest) => createGenericQuestSave(quest, state.rewards));
  const otherQuests = save.quests.filter(
    (quest) => !questIdSet.has(quest.questId),
  );

  return normalizeGameSave({
    ...save,
    quests: [...otherQuests, ...genericQuestSaves],
    world: {
      ...save.world,
      flags: {
        ...save.world.flags,
        ...state.flags,
      },
    },
  });
}

export function serializeGameSave(save: GameSaveState): string {
  return JSON.stringify(normalizeGameSave(save));
}

export function parseGameSave(rawSave: string | null | undefined): GameSaveState {
  if (!rawSave) {
    return createDefaultGameSave();
  }

  try {
    return normalizeGameSave(JSON.parse(rawSave) as unknown);
  } catch {
    return createDefaultGameSave();
  }
}

export function normalizeGameSave(value: unknown): GameSaveState {
  if (
    !isRecord(value) ||
    value.schemaVersion !== SAVE_SCHEMA_VERSION ||
    value.kind !== SAVE_KIND
  ) {
    return createDefaultGameSave();
  }

  const player = isRecord(value.player) ? value.player : {};

  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    kind: SAVE_KIND,
    saveId: normalizeResourceId(value.saveId, DEFAULT_SAVE_ID),
    createdAt: normalizeDateTime(value.createdAt, DEFAULT_SAVE_TIMESTAMP),
    updatedAt: normalizeDateTime(value.updatedAt, DEFAULT_SAVE_TIMESTAMP),
    playTimeSeconds: normalizeOptionalNonNegativeNumber(value.playTimeSeconds),
    content: normalizeContent(value.content),
    player: {
      displayName: normalizeDisplayName(player.displayName),
      zoneId: normalizeResourceId(player.zoneId, FIRST_PLAYABLE_ZONE_ID),
      position: normalizeVector3(player.position, defaultPlayer.position),
      facing: normalizeFacing(player.facing),
      appearance: normalizeAppearance(player.appearance),
      inventory: normalizeInventory(player.inventory),
      equipment: normalizeEquipment(player.equipment),
      variables: normalizeOptionalVariableMap(player.variables),
    },
    quests: normalizeQuests(value.quests),
    dialogue: normalizeDialogue(value.dialogue),
    world: normalizeWorld(value.world),
  };
}

export function loadGameSave(storage = getLocalStorage()): GameSaveState {
  if (!storage) {
    return createDefaultGameSave();
  }

  return parseGameSave(storage.getItem(SAVE_STORAGE_KEY));
}

export function saveGameSave(
  save: GameSaveState,
  storage = getLocalStorage(),
): GameSaveState {
  const normalizedSave = normalizeGameSave(save);

  if (storage) {
    storage.setItem(SAVE_STORAGE_KEY, serializeGameSave(normalizedSave));
  }

  return normalizedSave;
}

export function clearGameSave(storage = getLocalStorage()): void {
  storage?.removeItem(SAVE_STORAGE_KEY);
}

function createGenericQuestSave(
  state: GenericQuestState,
  rewards: readonly GenericQuestRewardGrant[],
): QuestSaveState {
  const questRewards = rewards.filter(
    (reward) => reward.sourceQuestId === state.questId,
  );

  return {
    questId: state.questId,
    status: toGenericSaveQuestStatus(state.status),
    objectives: Object.values(state.objectives).map((objective) =>
      objective.currentCount > 0
        ? {
            objectiveId: objective.objectiveId,
            status: objective.status,
            currentCount: objective.currentCount,
          }
        : {
            objectiveId: objective.objectiveId,
            status: objective.status,
          },
    ),
    variables: {
      runtime_status: state.status,
      quest_flags: { ...state.flags },
      reward_ids: questRewards.map((reward) => reward.rewardId),
    },
  };
}

function createGenericRuntimeQuest(
  quest: QuestSaveState,
): Readonly<Record<string, unknown>> {
  const variables = isRecord(quest.variables) ? quest.variables : {};
  const objectiveEntries = quest.objectives.map((objective) => [
    objective.objectiveId,
    {
      status: objective.status,
      currentCount: objective.currentCount ?? 0,
    },
  ]);

  return {
    status:
      typeof variables.runtime_status === 'string'
        ? variables.runtime_status
        : quest.status,
    objectives: Object.fromEntries(objectiveEntries),
    flags: isRecord(variables.quest_flags) ? variables.quest_flags : {},
  };
}

function createGenericRewardGrantsFromQuestSave(
  quest: QuestSaveState,
): readonly GenericQuestRewardGrant[] {
  const variables = isRecord(quest.variables) ? quest.variables : {};
  const rewardIds = Array.isArray(variables.reward_ids)
    ? variables.reward_ids.filter((id): id is string => typeof id === 'string')
    : [];
  const status =
    typeof variables.runtime_status === 'string'
      ? variables.runtime_status
      : quest.status;

  return rewardIds.map((rewardId) => ({
    rewardId,
    sourceQuestId: quest.questId,
    grantedAtStatus: status,
  }));
}

function createCrumbCourierObjectives(
  status: CrumbCourierQuestStatus,
): readonly ObjectiveSaveState[] {
  const activeObjective =
    status === 'not_started'
      ? crumbCourierObjectiveIds.talkToCafeOwner
      : status === 'accepted'
        ? crumbCourierObjectiveIds.collectChalkTag
        : status === 'tag_collected'
          ? crumbCourierObjectiveIds.returnToCafeOwner
          : undefined;

  return [
    createObjectiveState(
      crumbCourierObjectiveIds.talkToCafeOwner,
      status === 'not_started' ? activeObjective : 'completed',
      activeObjective,
    ),
    createObjectiveState(
      crumbCourierObjectiveIds.collectChalkTag,
      status === 'accepted' ? activeObjective : completedAfter(status, 'accepted'),
      activeObjective,
      status === 'tag_collected' || status === 'completed' ? 1 : 0,
    ),
    createObjectiveState(
      crumbCourierObjectiveIds.returnToCafeOwner,
      status === 'tag_collected'
        ? activeObjective
        : completedAfter(status, 'tag_collected'),
      activeObjective,
    ),
  ];
}

function createTerraceObjectives(
  state: TerraceRuntimeState,
): readonly ObjectiveSaveState[] {
  const routeStepCount = getTerraceRouteStepCount(state);

  return [
    createObjectiveState(
      terraceObjectiveIds.collectScore,
      state.status === 'available'
        ? terraceObjectiveIds.collectScore
        : state.status === 'locked'
          ? 'inactive'
          : 'completed',
      getTerraceActiveObjectiveId(state),
      state.status === 'score_collected' ||
        state.status === 'table_routed' ||
        state.status === 'completed'
        ? 1
        : 0,
    ),
    createObjectiveState(
      terraceObjectiveIds.routeTableTwelve,
      state.status === 'score_collected'
        ? terraceObjectiveIds.routeTableTwelve
        : state.status === 'table_routed' || state.status === 'completed'
          ? 'completed'
          : 'inactive',
      getTerraceActiveObjectiveId(state),
      state.status === 'table_routed' || state.status === 'completed'
        ? 2
        : routeStepCount,
    ),
    createObjectiveState(
      terraceObjectiveIds.deliverToSteward,
      state.status === 'table_routed'
        ? terraceObjectiveIds.deliverToSteward
        : state.status === 'completed'
          ? 'completed'
          : 'inactive',
      getTerraceActiveObjectiveId(state),
      state.status === 'completed' ? 1 : 0,
    ),
  ];
}

function createObjectiveState(
  objectiveId: string,
  candidate:
    | SaveObjectiveStatus
    | typeof objectiveId
    | undefined,
  activeObjective: string | undefined,
  currentCount?: number,
): ObjectiveSaveState {
  const status =
    candidate === objectiveId && activeObjective === objectiveId
      ? 'active'
      : isSaveObjectiveStatus(candidate)
        ? candidate
        : 'inactive';

  return typeof currentCount === 'number'
    ? { objectiveId, status, currentCount }
    : { objectiveId, status };
}

function completedAfter(
  status: CrumbCourierQuestStatus,
  previousStatus: 'accepted' | 'tag_collected',
): SaveObjectiveStatus {
  if (status === 'completed') {
    return 'completed';
  }

  if (previousStatus === 'accepted' && status === 'tag_collected') {
    return 'completed';
  }

  return 'inactive';
}

function toSaveQuestStatus(status: CrumbCourierQuestStatus): SaveQuestStatus {
  if (status === 'not_started') {
    return 'available';
  }

  if (status === 'completed') {
    return 'completed';
  }

  return 'active';
}

function toTerraceSaveQuestStatus(status: TerraceQuestStatus): SaveQuestStatus {
  if (status === 'locked') {
    return 'locked';
  }

  if (status === 'available') {
    return 'available';
  }

  if (status === 'completed') {
    return 'completed';
  }

  return 'active';
}

function toGenericSaveQuestStatus(status: string): SaveQuestStatus {
  if (status === 'locked') {
    return 'locked';
  }

  if (status === 'available') {
    return 'available';
  }

  if (status === 'completed') {
    return 'completed';
  }

  if (status === 'failed') {
    return 'failed';
  }

  return 'active';
}

function normalizeQuests(value: unknown): readonly QuestSaveState[] {
  const rawQuests = Array.isArray(value)
    ? value
    : isRecord(value)
      ? Object.values(value)
      : [];
  const normalizedQuests = rawQuests
    .map(normalizeQuest)
    .filter((quest): quest is QuestSaveState => quest !== undefined);

  if (
    !normalizedQuests.some(
      (quest) => quest.questId === CRUMB_COURIER_QUEST_ID,
    )
  ) {
    normalizedQuests.push(createCrumbCourierQuestSave(createInitialQuestState()));
  }

  return normalizedQuests;
}

function getTerraceActiveObjectiveId(
  state: TerraceRuntimeState,
): string | undefined {
  if (state.status === 'available') {
    return terraceObjectiveIds.collectScore;
  }

  if (state.status === 'score_collected') {
    return terraceObjectiveIds.routeTableTwelve;
  }

  if (state.status === 'table_routed') {
    return terraceObjectiveIds.deliverToSteward;
  }

  return undefined;
}

function normalizeQuest(value: unknown): QuestSaveState | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  if (value.questId === CRUMB_COURIER_QUEST_ID || value.id === CRUMB_COURIER_QUEST_ID) {
    return createCrumbCourierQuestSave(inferCrumbCourierRuntimeState(value));
  }

  const questId = normalizeOptionalResourceId(value.questId);
  const status = normalizeSaveQuestStatus(value.status);

  if (!questId || !status) {
    return undefined;
  }

  return {
    questId,
    status,
    startedAt: normalizeOptionalDateTime(value.startedAt),
    completedAt: normalizeOptionalDateTime(value.completedAt),
    objectives: normalizeObjectives(value.objectives),
    variables: normalizeOptionalVariableMap(value.variables),
  };
}

function inferTerraceRuntimeState(
  value: Record<string, unknown>,
): TerraceRuntimeState {
  const variables = isRecord(value.variables) ? value.variables : {};

  if (typeof variables.runtime_status === 'string') {
    const normalizedState = normalizeTerraceQuestState({
      id: TERRACE_QUEST_ID,
      status: variables.runtime_status,
      progressItems: variables.progress_item_ids,
      flags: variables.quest_flags,
      rewards: Array.isArray(variables.reward_ids)
        ? variables.reward_ids.map((id) => ({
            id,
            sourceQuestId: TERRACE_QUEST_ID,
          }))
        : [],
    });

    if (normalizedState.status !== 'locked') {
      return normalizedState;
    }
  }

  const legacyState = normalizeTerraceQuestState(value);

  if (legacyState.status !== 'locked') {
    return legacyState;
  }

  return inferTerraceRuntimeStateFromObjectives(value);
}

function inferTerraceRuntimeStateFromObjectives(
  value: Record<string, unknown>,
): TerraceRuntimeState {
  if (value.status === 'completed') {
    return normalizeTerraceQuestState('completed');
  }

  if (value.status === 'available') {
    return normalizeTerraceQuestState('available');
  }

  const objectives = Array.isArray(value.objectives) ? value.objectives : [];
  const collectObjective = findObjective(
    objectives,
    terraceObjectiveIds.collectScore,
  );
  const routeObjective = findObjective(
    objectives,
    terraceObjectiveIds.routeTableTwelve,
  );
  const deliverObjective = findObjective(
    objectives,
    terraceObjectiveIds.deliverToSteward,
  );

  if (isRecord(deliverObjective) && deliverObjective.status === 'active') {
    return normalizeTerraceQuestState('table_routed');
  }

  if (isRecord(routeObjective) && routeObjective.status === 'active') {
    const currentCount = normalizeOptionalInteger(routeObjective.currentCount);

    return normalizeTerraceQuestState({
      id: TERRACE_QUEST_ID,
      status: 'score_collected',
      progressItems:
        currentCount && currentCount > 0 ? [TERRACE_TABLE_TWELVE_STAND_ID] : [],
    });
  }

  if (isRecord(collectObjective) && collectObjective.status === 'active') {
    return normalizeTerraceQuestState('available');
  }

  return createInitialTerraceQuestState();
}

function findObjective(
  objectives: readonly unknown[],
  objectiveId: string,
): Record<string, unknown> | undefined {
  const objective = objectives.find(
    (candidate) =>
      isRecord(candidate) && candidate.objectiveId === objectiveId,
  );

  return isRecord(objective) ? objective : undefined;
}

function inferCrumbCourierRuntimeState(
  value: Record<string, unknown>,
): CrumbCourierRuntimeState {
  const variables = isRecord(value.variables) ? value.variables : {};

  if (typeof variables.runtime_status === 'string') {
    const normalizedState = normalizeCrumbCourierQuestState({
      id: CRUMB_COURIER_QUEST_ID,
      status: variables.runtime_status,
      progressTags: variables.progress_tag_ids,
      rewards: Array.isArray(variables.reward_ids)
        ? variables.reward_ids.map((id) => ({
            id,
            sourceQuestId: CRUMB_COURIER_QUEST_ID,
          }))
        : [],
    });

    if (normalizedState.status !== 'not_started') {
      return normalizedState;
    }
  }

  const legacyState = normalizeCrumbCourierQuestState(value);

  if (legacyState.status !== 'not_started') {
    return legacyState;
  }

  return inferCrumbCourierRuntimeStateFromObjectives(value);
}

function inferCrumbCourierRuntimeStateFromObjectives(
  value: Record<string, unknown>,
): CrumbCourierRuntimeState {
  if (value.status === 'completed') {
    return normalizeCrumbCourierQuestState('completed');
  }

  const objectives = Array.isArray(value.objectives) ? value.objectives : [];
  const collectObjective = objectives.find(
    (objective) =>
      isRecord(objective) &&
      objective.objectiveId === crumbCourierObjectiveIds.collectChalkTag,
  );
  const returnObjective = objectives.find(
    (objective) =>
      isRecord(objective) &&
      objective.objectiveId === crumbCourierObjectiveIds.returnToCafeOwner,
  );

  if (isRecord(returnObjective) && returnObjective.status === 'active') {
    return normalizeCrumbCourierQuestState('tag_collected');
  }

  if (isRecord(collectObjective) && collectObjective.status === 'active') {
    return normalizeCrumbCourierQuestState('accepted');
  }

  return createInitialQuestState();
}

function normalizeObjectives(value: unknown): readonly ObjectiveSaveState[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((objective): ObjectiveSaveState | undefined => {
      if (!isRecord(objective)) {
        return undefined;
      }

      const objectiveId = normalizeOptionalResourceId(objective.objectiveId);
      const status = normalizeSaveObjectiveStatus(objective.status);

      if (!objectiveId || !status) {
        return undefined;
      }

      const currentCount = normalizeOptionalInteger(objective.currentCount);

      return currentCount === undefined
        ? { objectiveId, status }
        : { objectiveId, status, currentCount };
    })
    .filter((objective): objective is ObjectiveSaveState => objective !== undefined);
}

function normalizeContent(value: unknown): ContentSnapshotState {
  if (!isRecord(value)) {
    return cloneContent(defaultContent);
  }

  return {
    contentPackId: normalizeResourceId(
      value.contentPackId,
      defaultContent.contentPackId,
    ),
    contentPackVersion: normalizePackageVersion(
      value.contentPackVersion,
      defaultContent.contentPackVersion,
    ),
    visualThemeId: normalizeOptionalResourceId(value.visualThemeId),
    visualThemeVersion: normalizeOptionalPackageVersion(value.visualThemeVersion),
    audioThemeId: normalizeOptionalResourceId(value.audioThemeId),
    audioThemeVersion: normalizeOptionalPackageVersion(value.audioThemeVersion),
    equipmentCatalogIds: normalizeOptionalIdArray(value.equipmentCatalogIds),
    appearanceCatalogIds: normalizeOptionalIdArray(value.appearanceCatalogIds),
  };
}

function normalizeAppearance(value: unknown): AppearanceState {
  if (!isRecord(value)) {
    return cloneAppearance(defaultPlayer.appearance);
  }

  return {
    catalogId: normalizeResourceId(
      value.catalogId,
      defaultPlayer.appearance.catalogId,
    ),
    slotSelections: normalizeIdRecord(value.slotSelections),
    colorSelections: normalizeColorRecord(value.colorSelections),
    unlockedOptionIds: normalizeOptionalIdArray(value.unlockedOptionIds),
  };
}

function normalizeInventory(value: unknown): InventoryState {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    return { items: [] };
  }

  const quantitiesByItem = new Map<string, number>();

  for (const item of value.items) {
    if (!isRecord(item) || !isResourceId(item.itemId)) {
      continue;
    }

    const quantity = normalizePositiveInteger(item.quantity);

    if (!quantity) {
      continue;
    }

    quantitiesByItem.set(
      item.itemId,
      (quantitiesByItem.get(item.itemId) ?? 0) + quantity,
    );
  }

  return {
    items: Array.from(quantitiesByItem.entries()).map(([itemId, quantity]) => ({
      itemId,
      quantity,
    })),
  };
}

function normalizeEquipment(value: unknown): EquipmentLoadoutState {
  if (!isRecord(value)) {
    return cloneEquipment(defaultPlayer.equipment);
  }

  return {
    catalogId: normalizeOptionalResourceId(value.catalogId),
    slotItems: normalizeSlotItems(value.slotItems),
  };
}

function normalizeDialogue(value: unknown): DialogueSaveState {
  if (!isRecord(value)) {
    return {
      seenNodeIds: [],
      conversationVariables: {},
    };
  }

  return {
    seenNodeIds: normalizeOptionalIdArray(value.seenNodeIds),
    conversationVariables: normalizeOptionalVariableMap(
      value.conversationVariables,
    ),
  };
}

function normalizeWorld(value: unknown): WorldSaveState {
  if (!isRecord(value)) {
    return cloneWorld(defaultWorld);
  }

  const visitedZoneIds = normalizeIdArray(value.visitedZoneIds);

  return {
    visitedZoneIds:
      visitedZoneIds.length > 0 ? visitedZoneIds : [...defaultWorld.visitedZoneIds],
    flags: normalizeBooleanRecord(value.flags),
    zoneStates: normalizeZoneStates(value.zoneStates),
    variables: normalizeOptionalVariableMap(value.variables),
  };
}

function normalizeZoneStates(value: unknown): readonly ZoneSaveState[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((zoneState): ZoneSaveState | undefined => {
      if (!isRecord(zoneState)) {
        return undefined;
      }

      const zoneId = normalizeOptionalResourceId(zoneState.zoneId);

      if (!zoneId) {
        return undefined;
      }

      const collectedItemIds = normalizeOptionalIdArray(
        zoneState.collectedItemIds,
      );
      const variables = normalizeOptionalVariableMap(zoneState.variables);

      return {
        zoneId,
        ...(collectedItemIds ? { collectedItemIds } : {}),
        ...(variables ? { variables } : {}),
      };
    })
    .filter((zoneState): zoneState is ZoneSaveState => zoneState !== undefined);
}

function normalizeVector3(value: unknown, fallback: Vector3State): Vector3State {
  if (!isRecord(value)) {
    return { ...fallback };
  }

  return {
    x: normalizeFiniteNumber(value.x, fallback.x),
    y: normalizeFiniteNumber(value.y, fallback.y),
    z: normalizeFiniteNumber(value.z, fallback.z),
  };
}

function normalizeFacing(value: unknown): FacingDirection {
  return typeof value === 'string' && facingDirections.has(value)
    ? (value as FacingDirection)
    : defaultPlayer.facing;
}

function normalizeSlotItems(
  value: unknown,
): Readonly<Record<string, readonly string[]>> {
  if (!isRecord(value)) {
    return {};
  }

  const normalizedSlots: Record<string, readonly string[]> = {};

  for (const [slotId, itemIds] of Object.entries(value)) {
    if (!isResourceId(slotId)) {
      continue;
    }

    normalizedSlots[slotId] = normalizeIdArray(itemIds);
  }

  return normalizedSlots;
}

function normalizeIdRecord(value: unknown): Readonly<Record<string, string>> {
  if (!isRecord(value)) {
    return {};
  }

  const normalizedRecord: Record<string, string> = {};

  for (const [key, recordValue] of Object.entries(value)) {
    if (isResourceId(key) && isResourceId(recordValue)) {
      normalizedRecord[key] = recordValue;
    }
  }

  return normalizedRecord;
}

function normalizeColorRecord(value: unknown): Readonly<Record<string, string>> {
  if (!isRecord(value)) {
    return {};
  }

  const normalizedRecord: Record<string, string> = {};

  for (const [key, recordValue] of Object.entries(value)) {
    if (
      isResourceId(key) &&
      typeof recordValue === 'string' &&
      hexColorPattern.test(recordValue)
    ) {
      normalizedRecord[key] = recordValue;
    }
  }

  return normalizedRecord;
}

function normalizeBooleanRecord(
  value: unknown,
): Readonly<Record<string, boolean>> {
  if (!isRecord(value)) {
    return {};
  }

  const normalizedRecord: Record<string, boolean> = {};

  for (const [key, recordValue] of Object.entries(value)) {
    if (isResourceId(key) && typeof recordValue === 'boolean') {
      normalizedRecord[key] = recordValue;
    }
  }

  return normalizedRecord;
}

function normalizeOptionalVariableMap(
  value: unknown,
): Readonly<Record<string, VariableValue>> | undefined {
  if (!isRecord(value)) {
    return undefined;
  }

  const normalizedVariables: Record<string, VariableValue> = {};

  for (const [key, variableValue] of Object.entries(value)) {
    if (isResourceId(key) && isVariableValue(variableValue)) {
      normalizedVariables[key] = variableValue;
    }
  }

  return normalizedVariables;
}

function normalizeResourceId(value: unknown, fallback: string): string {
  return isResourceId(value) ? value : fallback;
}

function normalizeOptionalResourceId(value: unknown): string | undefined {
  return isResourceId(value) ? value : undefined;
}

function normalizeDisplayName(value: unknown): string {
  return typeof value === 'string' && value.length > 0 && value.length <= 64
    ? value
    : defaultPlayer.displayName;
}

function normalizePackageVersion(value: unknown, fallback: string): string {
  return typeof value === 'string' && packageVersionPattern.test(value)
    ? value
    : fallback;
}

function normalizeOptionalPackageVersion(value: unknown): string | undefined {
  return typeof value === 'string' && packageVersionPattern.test(value)
    ? value
    : undefined;
}

function normalizeDateTime(value: unknown, fallback: string): string {
  return isDateTimeString(value) ? value : fallback;
}

function normalizeOptionalDateTime(value: unknown): string | undefined {
  return isDateTimeString(value) ? value : undefined;
}

function normalizeSaveQuestStatus(value: unknown): SaveQuestStatus | undefined {
  return typeof value === 'string' && saveQuestStatuses.has(value)
    ? (value as SaveQuestStatus)
    : undefined;
}

function normalizeSaveObjectiveStatus(
  value: unknown,
): SaveObjectiveStatus | undefined {
  return typeof value === 'string' && saveObjectiveStatuses.has(value)
    ? (value as SaveObjectiveStatus)
    : undefined;
}

function normalizeOptionalNonNegativeNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}

function normalizeFiniteNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function normalizePositiveInteger(value: unknown): number | undefined {
  return Number.isInteger(value) && typeof value === 'number' && value >= 1
    ? value
    : undefined;
}

function normalizeOptionalInteger(value: unknown): number | undefined {
  return Number.isInteger(value) && typeof value === 'number' && value >= 0
    ? value
    : undefined;
}

function normalizeIdArray(value: unknown): readonly string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return Array.from(new Set(value.filter(isResourceId)));
}

function normalizeOptionalIdArray(value: unknown): readonly string[] | undefined {
  return Array.isArray(value) ? normalizeIdArray(value) : undefined;
}

function cloneContent(content: ContentSnapshotState): ContentSnapshotState {
  return {
    ...content,
    equipmentCatalogIds: content.equipmentCatalogIds
      ? [...content.equipmentCatalogIds]
      : undefined,
    appearanceCatalogIds: content.appearanceCatalogIds
      ? [...content.appearanceCatalogIds]
      : undefined,
  };
}

function clonePlayer(player: PlayerSaveState): PlayerSaveState {
  return {
    ...player,
    position: { ...player.position },
    appearance: cloneAppearance(player.appearance),
    inventory: {
      items: player.inventory.items.map((item) => ({ ...item })),
    },
    equipment: cloneEquipment(player.equipment),
    variables: player.variables ? { ...player.variables } : undefined,
  };
}

function cloneAppearance(appearance: AppearanceState): AppearanceState {
  return {
    catalogId: appearance.catalogId,
    slotSelections: { ...appearance.slotSelections },
    colorSelections: appearance.colorSelections
      ? { ...appearance.colorSelections }
      : undefined,
    unlockedOptionIds: appearance.unlockedOptionIds
      ? [...appearance.unlockedOptionIds]
      : undefined,
  };
}

function cloneEquipment(equipment: EquipmentLoadoutState): EquipmentLoadoutState {
  return {
    catalogId: equipment.catalogId,
    slotItems: Object.fromEntries(
      Object.entries(equipment.slotItems).map(([slotId, itemIds]) => [
        slotId,
        [...itemIds],
      ]),
    ),
  };
}

function cloneWorld(world: WorldSaveState): WorldSaveState {
  return {
    visitedZoneIds: [...world.visitedZoneIds],
    flags: { ...world.flags },
    zoneStates: world.zoneStates?.map((zoneState) => ({
      zoneId: zoneState.zoneId,
      collectedItemIds: zoneState.collectedItemIds
        ? [...zoneState.collectedItemIds]
        : undefined,
      variables: zoneState.variables ? { ...zoneState.variables } : undefined,
    })),
    variables: world.variables ? { ...world.variables } : undefined,
  };
}

function getLocalStorage(): GameSaveStorage | undefined {
  return typeof globalThis.localStorage === 'undefined'
    ? undefined
    : globalThis.localStorage;
}

function isResourceId(value: unknown): value is string {
  return typeof value === 'string' && resourceIdPattern.test(value);
}

function isDateTimeString(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

function isSaveObjectiveStatus(
  value: unknown,
): value is SaveObjectiveStatus {
  return typeof value === 'string' && saveObjectiveStatuses.has(value);
}

function isVariableValue(value: unknown): value is VariableValue {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'boolean'
  ) {
    return true;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value);
  }

  if (Array.isArray(value)) {
    return true;
  }

  return isRecord(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
