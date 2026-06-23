import { firstPlayableContent } from '../content/firstPlayableContent';
import {
  CRUMB_COURIER_QUEST_ID,
  CRUMB_COURIER_REWARD_ID,
  TERRACE_QUEST_ID,
  TERRACE_REWARD_ID,
  TERRACE_ROUTE_OPEN_FLAG_ID,
  TERRACE_SCORE_ID,
  TERRACE_STRIKE_STEWARD_ID,
  TERRACE_TABLE_TWELVE_STAND_ID,
  TERRACE_UMBRELLA_COVER_ID,
  type TerraceQuestId,
  type TerraceQuestStatus,
  type TerraceRewardId,
} from '../content/firstPlayableIds';
import {
  advanceGenericQuestRuntime,
  normalizeGenericQuestRuntime,
  type GenericQuestAppliedEffect,
  type GenericQuestDefinition,
  type GenericQuestRuntimeEvent,
  type GenericQuestRuntimeState,
} from './genericQuestRuntime';

export {
  TERRACE_QUEST_ID,
  TERRACE_REWARD_ID,
  TERRACE_ROUTE_OPEN_FLAG_ID,
  TERRACE_SCORE_ID,
  TERRACE_STRIKE_STEWARD_ID,
  TERRACE_TABLE_TWELVE_STAND_ID,
  TERRACE_UMBRELLA_COVER_ID,
};
export type { TerraceQuestId, TerraceQuestStatus, TerraceRewardId };

export type TerraceProgressItemId =
  | typeof TERRACE_SCORE_ID
  | typeof TERRACE_TABLE_TWELVE_STAND_ID
  | typeof TERRACE_UMBRELLA_COVER_ID;

export type TerraceQuestAction =
  | 'unlock'
  | 'collect_score'
  | 'route_table'
  | 'open_umbrella'
  | 'deliver_score'
  | 'complete'
  | { type: 'unlock' }
  | { type: 'collect_score'; itemId?: string }
  | { type: 'route_table'; itemId?: string }
  | { type: 'open_umbrella'; itemId?: string }
  | { type: 'deliver_score'; stewardId?: string }
  | { type: 'complete' };

export interface TerraceRewardGrant {
  readonly id: TerraceRewardId;
  readonly sourceQuestId: TerraceQuestId;
  readonly recordedAtStatus: 'completed';
}

export interface TerraceRuntimeState {
  readonly id: TerraceQuestId;
  readonly status: TerraceQuestStatus;
  readonly progressItems: readonly TerraceProgressItemId[];
  readonly flags: Readonly<Record<string, boolean>>;
  readonly rewards: readonly TerraceRewardGrant[];
}

export interface TerraceRuntimeUpdate {
  readonly state: TerraceRuntimeState;
  readonly appliedEffects: readonly GenericQuestAppliedEffect[];
}

export const terraceQuest = firstPlayableContent.terraceQuest;

export const terraceObjectiveIds = {
  collectScore: 'collect_fanfare_stamped_score',
  routeTableTwelve: 'route_table_twelve',
  deliverToSteward: 'deliver_score_to_steward',
} as const;

const terraceQuestDefinitions = [
  {
    id: CRUMB_COURIER_QUEST_ID,
    initialStatus: 'completed',
    transitions: [],
  },
  firstPlayableContent.terraceQuest.definition,
] as const satisfies readonly GenericQuestDefinition[];

const terraceStatuses: ReadonlySet<string> = new Set(terraceQuest.statuses);
const terraceProgressItemIds: ReadonlySet<string> = new Set([
  TERRACE_SCORE_ID,
  TERRACE_TABLE_TWELVE_STAND_ID,
  TERRACE_UMBRELLA_COVER_ID,
]);
const terraceRewardGrant = {
  id: TERRACE_REWARD_ID,
  sourceQuestId: TERRACE_QUEST_ID,
  recordedAtStatus: 'completed',
} as const satisfies TerraceRewardGrant;

export function createInitialTerraceQuestState(): TerraceRuntimeState {
  return {
    id: TERRACE_QUEST_ID,
    status: 'locked',
    progressItems: [],
    flags: {},
    rewards: [],
  };
}

export function advanceTerraceQuest(
  state: TerraceRuntimeState,
  action: TerraceQuestAction,
): TerraceRuntimeState {
  return advanceTerraceQuestWithUpdate(state, action).state;
}

export function advanceTerraceQuestWithUpdate(
  state: TerraceRuntimeState,
  action: TerraceQuestAction,
): TerraceRuntimeUpdate {
  const normalizedAction = normalizeTerraceAction(action);

  if (!isTerraceActionTargetValid(normalizedAction)) {
    return {
      state,
      appliedEffects: [],
    };
  }

  const update = advanceGenericQuestRuntime(
    createTerraceGenericRuntime(state),
    terraceQuestDefinitions,
    createTerraceGenericEvent(normalizedAction),
  );

  if (update.appliedTransitions.length === 0) {
    return {
      state,
      appliedEffects: [],
    };
  }

  return {
    state: createTerraceStateFromGenericRuntime(update.state),
    appliedEffects: update.appliedEffects,
  };
}

export function getTerraceObjectiveText(
  state: TerraceRuntimeState | TerraceQuestStatus,
): string {
  const status = typeof state === 'string' ? state : state.status;

  return terraceQuest.objectives[status] ?? '';
}

export function getTerraceActiveObjectiveId(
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

export function getTerraceRouteStepCount(state: TerraceRuntimeState): number {
  let count = 0;

  if (state.progressItems.includes(TERRACE_TABLE_TWELVE_STAND_ID)) {
    count += 1;
  }

  if (state.progressItems.includes(TERRACE_UMBRELLA_COVER_ID)) {
    count += 1;
  }

  return count;
}

export function normalizeTerraceQuestState(
  value: unknown,
): TerraceRuntimeState {
  if (isTerraceQuestStatus(value)) {
    return createTerraceStateFromStatus(value);
  }

  if (!isRecord(value)) {
    return createInitialTerraceQuestState();
  }

  if ((value.id ?? value.questId) !== TERRACE_QUEST_ID) {
    return createInitialTerraceQuestState();
  }

  const variables = isRecord(value.variables) ? value.variables : {};
  const status = resolveTerraceQuestStatus(value.status, variables.runtime_status);

  if (!status) {
    return createInitialTerraceQuestState();
  }

  return normalizeTerraceStateForStatus(status, {
    ...value,
    progressItems: value.progressItems ?? variables.progress_item_ids,
    flags: value.flags ?? variables.quest_flags,
    rewards: value.rewards ?? createRewardGrantsFromIds(variables.reward_ids),
  });
}

export function isTerraceCompleted(state: TerraceRuntimeState): boolean {
  return state.status === 'completed';
}

function normalizeTerraceAction(
  action: TerraceQuestAction,
): Extract<TerraceQuestAction, { type: string }> {
  if (typeof action !== 'string') {
    return action;
  }

  return { type: action };
}

function isTerraceActionTargetValid(
  action: Extract<TerraceQuestAction, { type: string }>,
): boolean {
  if (action.type === 'collect_score') {
    return action.itemId === undefined || action.itemId === TERRACE_SCORE_ID;
  }

  if (action.type === 'route_table') {
    return (
      action.itemId === undefined ||
      action.itemId === TERRACE_TABLE_TWELVE_STAND_ID
    );
  }

  if (action.type === 'open_umbrella') {
    return (
      action.itemId === undefined ||
      action.itemId === TERRACE_UMBRELLA_COVER_ID
    );
  }

  if (action.type === 'deliver_score') {
    return (
      action.stewardId === undefined ||
      action.stewardId === TERRACE_STRIKE_STEWARD_ID
    );
  }

  return true;
}

function createTerraceGenericEvent(
  action: Extract<TerraceQuestAction, { type: string }>,
): GenericQuestRuntimeEvent {
  const eventType =
    action.type === 'unlock'
      ? 'unlock_terrace_route'
      : action.type === 'route_table'
        ? 'route_table_twelve'
        : action.type;

  return {
    type: eventType,
    questId: TERRACE_QUEST_ID,
  };
}

function createTerraceGenericRuntime(
  state: TerraceRuntimeState,
): GenericQuestRuntimeState {
  const normalizedState = normalizeTerraceQuestState(state);
  const rewards = [
    ...normalizedState.rewards.map((reward) => ({
      rewardId: reward.id,
      sourceQuestId: reward.sourceQuestId,
      grantedAtStatus: reward.recordedAtStatus,
    })),
    {
      rewardId: CRUMB_COURIER_REWARD_ID,
      sourceQuestId: CRUMB_COURIER_QUEST_ID,
      grantedAtStatus: 'completed',
    },
  ];

  return normalizeGenericQuestRuntime(terraceQuestDefinitions, {
    flags: {
      [TERRACE_ROUTE_OPEN_FLAG_ID]:
        normalizedState.flags[TERRACE_ROUTE_OPEN_FLAG_ID] === true ||
        normalizedState.status === 'table_routed' ||
        normalizedState.status === 'completed',
    },
    quests: {
      [TERRACE_QUEST_ID]: {
        status: normalizedState.status,
        objectives: createGenericObjectivesFromTerraceState(normalizedState),
        flags: {
          ...normalizedState.flags,
          [TERRACE_SCORE_ID]: normalizedState.progressItems.includes(
            TERRACE_SCORE_ID,
          ),
          [TERRACE_TABLE_TWELVE_STAND_ID]:
            normalizedState.progressItems.includes(
              TERRACE_TABLE_TWELVE_STAND_ID,
            ),
          [TERRACE_UMBRELLA_COVER_ID]: normalizedState.progressItems.includes(
            TERRACE_UMBRELLA_COVER_ID,
          ),
        },
      },
    },
    rewards,
  });
}

function createGenericObjectivesFromTerraceState(
  state: TerraceRuntimeState,
): Record<string, Record<string, number | string>> {
  const routeStepCount = getTerraceRouteStepCount(state);

  return {
    [terraceObjectiveIds.collectScore]: {
      status:
        state.status === 'locked'
          ? 'inactive'
          : state.status === 'available'
            ? 'active'
            : 'completed',
      currentCount:
        state.status === 'score_collected' ||
        state.status === 'table_routed' ||
        state.status === 'completed'
          ? 1
          : 0,
    },
    [terraceObjectiveIds.routeTableTwelve]: {
      status:
        state.status === 'table_routed' || state.status === 'completed'
          ? 'completed'
          : state.status === 'score_collected'
            ? 'active'
            : 'inactive',
      currentCount:
        state.status === 'table_routed' || state.status === 'completed'
          ? 2
          : routeStepCount,
    },
    [terraceObjectiveIds.deliverToSteward]: {
      status:
        state.status === 'completed'
          ? 'completed'
          : state.status === 'table_routed'
            ? 'active'
            : 'inactive',
      currentCount: state.status === 'completed' ? 1 : 0,
    },
  };
}

function createTerraceStateFromGenericRuntime(
  runtime: GenericQuestRuntimeState,
): TerraceRuntimeState {
  const quest = runtime.quests[TERRACE_QUEST_ID];
  const status = resolveTerraceQuestStatus(quest?.status, undefined);

  if (!quest || !status) {
    return createInitialTerraceQuestState();
  }

  return normalizeTerraceStateForStatus(status, {
    id: TERRACE_QUEST_ID,
    status,
    progressItems: [
      ...(quest.flags[TERRACE_SCORE_ID] ? [TERRACE_SCORE_ID] : []),
      ...(quest.flags[TERRACE_TABLE_TWELVE_STAND_ID]
        ? [TERRACE_TABLE_TWELVE_STAND_ID]
        : []),
      ...(quest.flags[TERRACE_UMBRELLA_COVER_ID]
        ? [TERRACE_UMBRELLA_COVER_ID]
        : []),
    ],
    flags: {
      ...quest.flags,
      [TERRACE_ROUTE_OPEN_FLAG_ID]:
        runtime.flags[TERRACE_ROUTE_OPEN_FLAG_ID] === true ||
        quest.flags[TERRACE_ROUTE_OPEN_FLAG_ID] === true,
    },
    rewards: runtime.rewards.map((reward) => ({
      id: reward.rewardId,
      sourceQuestId: reward.sourceQuestId,
    })),
  });
}

function createTerraceStateFromStatus(
  status: TerraceQuestStatus,
): TerraceRuntimeState {
  return normalizeTerraceStateForStatus(status, {
    id: TERRACE_QUEST_ID,
    status,
    progressItems: [],
    flags: {},
    rewards: [],
  });
}

function normalizeTerraceStateForStatus(
  status: TerraceQuestStatus,
  value: Record<string, unknown>,
): TerraceRuntimeState {
  if (status === 'locked') {
    return createInitialTerraceQuestState();
  }

  if (status === 'available') {
    return {
      id: TERRACE_QUEST_ID,
      status,
      progressItems: [],
      flags: normalizeTerraceFlags(value.flags),
      rewards: [],
    };
  }

  if (status === 'score_collected') {
    return {
      id: TERRACE_QUEST_ID,
      status,
      progressItems: normalizeProgressItems(value.progressItems, [
        TERRACE_SCORE_ID,
      ]),
      flags: normalizeTerraceFlags(value.flags),
      rewards: [],
    };
  }

  if (status === 'table_routed') {
    return {
      id: TERRACE_QUEST_ID,
      status,
      progressItems: normalizeProgressItems(value.progressItems, [
        TERRACE_SCORE_ID,
        TERRACE_TABLE_TWELVE_STAND_ID,
        TERRACE_UMBRELLA_COVER_ID,
      ]),
      flags: {
        ...normalizeTerraceFlags(value.flags),
        [TERRACE_ROUTE_OPEN_FLAG_ID]: true,
      },
      rewards: [],
    };
  }

  return {
    id: TERRACE_QUEST_ID,
    status,
    progressItems: normalizeProgressItems(value.progressItems, [
      TERRACE_SCORE_ID,
      TERRACE_TABLE_TWELVE_STAND_ID,
      TERRACE_UMBRELLA_COVER_ID,
    ]),
    flags: {
      ...normalizeTerraceFlags(value.flags),
      [TERRACE_ROUTE_OPEN_FLAG_ID]: true,
    },
    rewards: normalizeRewardGrants(value.rewards),
  };
}

function resolveTerraceQuestStatus(
  status: unknown,
  runtimeStatus: unknown,
): TerraceQuestStatus | undefined {
  if (isTerraceQuestStatus(status)) {
    return status;
  }

  return isTerraceQuestStatus(runtimeStatus) ? runtimeStatus : undefined;
}

function normalizeProgressItems(
  value: unknown,
  fallback: readonly TerraceProgressItemId[],
): readonly TerraceProgressItemId[] {
  if (!Array.isArray(value)) {
    return [...fallback];
  }

  const progressItems = value.filter(isTerraceProgressItemId);

  return Array.from(new Set([...fallback, ...progressItems]));
}

function normalizeTerraceFlags(
  value: unknown,
): Readonly<Record<string, boolean>> {
  if (!isRecord(value)) {
    return {};
  }

  const flags: Record<string, boolean> = {};

  for (const [key, flagValue] of Object.entries(value)) {
    if (typeof flagValue === 'boolean') {
      flags[key] = flagValue;
    }
  }

  return flags;
}

function createRewardGrantsFromIds(value: unknown): unknown {
  if (!Array.isArray(value)) {
    return undefined;
  }

  return value.map((id) => ({
    id,
    sourceQuestId: TERRACE_QUEST_ID,
  }));
}

function normalizeRewardGrants(value: unknown): readonly TerraceRewardGrant[] {
  if (!Array.isArray(value)) {
    return [terraceRewardGrant];
  }

  const hasReward = value.some((reward) => {
    if (!isRecord(reward)) {
      return false;
    }

    return (
      reward.id === TERRACE_REWARD_ID &&
      reward.sourceQuestId === TERRACE_QUEST_ID
    );
  });

  return hasReward ? [terraceRewardGrant] : [terraceRewardGrant];
}

function isTerraceQuestStatus(value: unknown): value is TerraceQuestStatus {
  return typeof value === 'string' && terraceStatuses.has(value);
}

function isTerraceProgressItemId(
  value: unknown,
): value is TerraceProgressItemId {
  return typeof value === 'string' && terraceProgressItemIds.has(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
