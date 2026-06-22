import { crumbCourierQuestContent } from '../content/firstPlayableContent';
import {
  CRUMB_COURIER_QUEST_ID,
  CRUMB_COURIER_REWARD_ID,
  CRUMB_COURIER_TAG_ID,
  type CrumbCourierProgressTagId,
  type CrumbCourierQuestId,
  type CrumbCourierRewardId,
} from '../content/firstPlayableIds';
import {
  advanceGenericQuestRuntime,
  normalizeGenericQuestRuntime,
  type GenericQuestDefinition,
  type GenericQuestRuntimeEvent,
  type GenericQuestRuntimeState,
} from './genericQuestRuntime';

export {
  CRUMB_COURIER_QUEST_ID,
  CRUMB_COURIER_REWARD_ID,
  CRUMB_COURIER_TAG_ID,
};
export type {
  CrumbCourierProgressTagId,
  CrumbCourierQuestId,
  CrumbCourierRewardId,
};

export type CrumbCourierQuestStatus =
  | 'not_started'
  | 'accepted'
  | 'tag_collected'
  | 'completed';

export type CrumbCourierQuestState = CrumbCourierQuestStatus;

export type CrumbCourierQuestAction =
  | 'accept'
  | 'collect_tag'
  | 'return_tag'
  | 'complete'
  | { type: 'accept' }
  | { type: 'collect_tag'; tagId?: CrumbCourierProgressTagId }
  | { type: 'return_tag' }
  | { type: 'complete' };

export interface QuestRewardGrant {
  readonly id: CrumbCourierRewardId;
  readonly sourceQuestId: CrumbCourierQuestId;
  readonly recordedAtStatus: 'completed';
}

export interface CrumbCourierRuntimeState {
  readonly id: CrumbCourierQuestId;
  readonly status: CrumbCourierQuestStatus;
  readonly progressTags: readonly CrumbCourierProgressTagId[];
  readonly rewards: readonly QuestRewardGrant[];
}

export const crumbCourierQuest = crumbCourierQuestContent;

const objectiveTextByStatus = Object.fromEntries(
  crumbCourierQuest.objectives.map((objective) => [
    objective.status,
    objective.text,
  ]),
) as Record<CrumbCourierQuestStatus, string>;

const crumbCourierRewardGrant = {
  id: CRUMB_COURIER_REWARD_ID,
  sourceQuestId: CRUMB_COURIER_QUEST_ID,
  recordedAtStatus: 'completed',
} as const satisfies QuestRewardGrant;

const crumbCourierStatuses: ReadonlySet<string> = new Set([
  'not_started',
  'accepted',
  'tag_collected',
  'completed',
]);

const crumbCourierProgressTags: ReadonlySet<string> = new Set([
  CRUMB_COURIER_TAG_ID,
]);

const crumbCourierRewards: ReadonlySet<string> = new Set([
  CRUMB_COURIER_REWARD_ID,
]);

const crumbCourierObjectiveIds = {
  talkToCafeOwner: 'talk_to_cafe_owner',
  collectChalkTag: 'collect_chalk_tag',
  returnToCafeOwner: 'return_to_cafe_owner',
} as const;

const crumbCourierGenericQuestDefinitions = [
  {
    id: CRUMB_COURIER_QUEST_ID,
    initialStatus: 'not_started',
    objectives: [
      {
        id: crumbCourierObjectiveIds.talkToCafeOwner,
        initialStatus: 'active',
        targetCount: 1,
      },
      {
        id: crumbCourierObjectiveIds.collectChalkTag,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: crumbCourierObjectiveIds.returnToCafeOwner,
        initialStatus: 'inactive',
        targetCount: 1,
      },
    ],
    transitions: [
      {
        id: 'accept_crumb_courier',
        eventType: 'accept',
        fromStatus: 'not_started',
        toStatus: 'accepted',
        effects: [
          {
            type: 'set_objective_status',
            objectiveId: crumbCourierObjectiveIds.talkToCafeOwner,
            status: 'completed',
          },
          {
            type: 'set_objective_status',
            objectiveId: crumbCourierObjectiveIds.collectChalkTag,
            status: 'active',
          },
        ],
      },
      {
        id: 'collect_chalk_tag',
        eventType: 'collect_tag',
        fromStatus: 'accepted',
        toStatus: 'tag_collected',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: crumbCourierObjectiveIds.collectChalkTag,
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: crumbCourierObjectiveIds.returnToCafeOwner,
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: CRUMB_COURIER_TAG_ID,
            value: true,
          },
        ],
      },
      {
        id: 'return_chalk_tag',
        eventType: 'return_tag',
        fromStatus: 'tag_collected',
        toStatus: 'completed',
        effects: [
          {
            type: 'set_objective_status',
            objectiveId: crumbCourierObjectiveIds.returnToCafeOwner,
            status: 'completed',
          },
          {
            type: 'grant_reward',
            rewardId: CRUMB_COURIER_REWARD_ID,
          },
        ],
      },
      {
        id: 'complete_crumb_courier',
        eventType: 'complete',
        fromStatus: 'tag_collected',
        toStatus: 'completed',
        effects: [
          {
            type: 'set_objective_status',
            objectiveId: crumbCourierObjectiveIds.returnToCafeOwner,
            status: 'completed',
          },
          {
            type: 'grant_reward',
            rewardId: CRUMB_COURIER_REWARD_ID,
          },
        ],
      },
    ],
  },
] as const satisfies readonly GenericQuestDefinition[];

export function createInitialQuestState(): CrumbCourierRuntimeState {
  return {
    id: CRUMB_COURIER_QUEST_ID,
    status: 'not_started',
    progressTags: [],
    rewards: [],
  };
}

export function advanceCrumbCourier(
  state: CrumbCourierRuntimeState,
  action: CrumbCourierQuestAction,
): CrumbCourierRuntimeState {
  const normalizedAction = normalizeCrumbCourierAction(action);

  if (
    normalizedAction.type === 'collect_tag' &&
    normalizedAction.tagId !== CRUMB_COURIER_TAG_ID
  ) {
    return state;
  }

  const update = advanceGenericQuestRuntime(
    createCrumbCourierGenericRuntime(state),
    crumbCourierGenericQuestDefinitions,
    createCrumbCourierGenericEvent(normalizedAction),
  );

  if (update.appliedTransitions.length === 0) {
    return state;
  }

  return createCrumbCourierStateFromGenericRuntime(update.state);
}

export function getObjectiveText(
  state: CrumbCourierRuntimeState | CrumbCourierQuestStatus,
): string {
  const status = typeof state === 'string' ? state : state.status;

  return objectiveTextByStatus[status];
}

export function normalizeCrumbCourierQuestState(
  value: unknown,
): CrumbCourierRuntimeState {
  if (isCrumbCourierQuestStatus(value)) {
    return createStateFromStatus(value);
  }

  if (!isRecord(value)) {
    return createInitialQuestState();
  }

  if ((value.id ?? value.questId) !== CRUMB_COURIER_QUEST_ID) {
    return createInitialQuestState();
  }

  const variables = isRecord(value.variables) ? value.variables : {};
  const status = resolveCrumbCourierStatus(value.status, variables.runtime_status);

  if (!status) {
    return createInitialQuestState();
  }

  return normalizeStateForStatus(status, {
    ...value,
    progressTags: value.progressTags ?? variables.progress_tag_ids,
    rewards: value.rewards ?? createRewardGrantsFromIds(variables.reward_ids),
  });
}

function normalizeCrumbCourierAction(
  action: CrumbCourierQuestAction,
): Extract<CrumbCourierQuestAction, { type: string }> {
  if (typeof action !== 'string') {
    return action;
  }

  if (action === 'collect_tag') {
    return { type: 'collect_tag', tagId: CRUMB_COURIER_TAG_ID };
  }

  if (action === 'complete') {
    return { type: 'complete' };
  }

  if (action === 'return_tag') {
    return { type: 'return_tag' };
  }

  return { type: 'accept' };
}

function resolveCrumbCourierStatus(
  status: unknown,
  runtimeStatus: unknown,
): CrumbCourierQuestStatus | undefined {
  if (isCrumbCourierQuestStatus(status)) {
    return status;
  }

  return isCrumbCourierQuestStatus(runtimeStatus) ? runtimeStatus : undefined;
}

function createRewardGrantsFromIds(value: unknown): unknown {
  if (!Array.isArray(value)) {
    return undefined;
  }

  return value.map((id) => ({
    id,
    sourceQuestId: CRUMB_COURIER_QUEST_ID,
  }));
}

function createCrumbCourierGenericRuntime(
  state: CrumbCourierRuntimeState,
): GenericQuestRuntimeState {
  const normalizedState = normalizeCrumbCourierQuestState(state);

  return normalizeGenericQuestRuntime(crumbCourierGenericQuestDefinitions, {
    quests: {
      [CRUMB_COURIER_QUEST_ID]: {
        status: normalizedState.status,
        objectives: createGenericObjectivesFromCrumbCourierStatus(
          normalizedState.status,
        ),
        flags: {
          [CRUMB_COURIER_TAG_ID]: normalizedState.progressTags.includes(
            CRUMB_COURIER_TAG_ID,
          ),
        },
      },
    },
    rewards: normalizedState.rewards.map((reward) => ({
      rewardId: reward.id,
      sourceQuestId: reward.sourceQuestId,
      grantedAtStatus: reward.recordedAtStatus,
    })),
  });
}

function createCrumbCourierGenericEvent(
  action: Extract<CrumbCourierQuestAction, { type: string }>,
): GenericQuestRuntimeEvent {
  return {
    type: action.type,
    questId: CRUMB_COURIER_QUEST_ID,
  };
}

function createGenericObjectivesFromCrumbCourierStatus(
  status: CrumbCourierQuestStatus,
): Record<string, Record<string, number | string>> {
  return {
    [crumbCourierObjectiveIds.talkToCafeOwner]: {
      status: status === 'not_started' ? 'active' : 'completed',
      currentCount: status === 'not_started' ? 0 : 1,
    },
    [crumbCourierObjectiveIds.collectChalkTag]: {
      status:
        status === 'not_started'
          ? 'inactive'
          : status === 'accepted'
            ? 'active'
            : 'completed',
      currentCount:
        status === 'tag_collected' || status === 'completed' ? 1 : 0,
    },
    [crumbCourierObjectiveIds.returnToCafeOwner]: {
      status:
        status === 'completed'
          ? 'completed'
          : status === 'tag_collected'
            ? 'active'
            : 'inactive',
      currentCount: status === 'completed' ? 1 : 0,
    },
  };
}

function createCrumbCourierStateFromGenericRuntime(
  runtime: GenericQuestRuntimeState,
): CrumbCourierRuntimeState {
  const quest = runtime.quests[CRUMB_COURIER_QUEST_ID];
  const status = resolveCrumbCourierStatus(quest?.status, undefined);

  if (!quest || !status) {
    return createInitialQuestState();
  }

  return normalizeStateForStatus(status, {
    id: CRUMB_COURIER_QUEST_ID,
    status,
    progressTags:
      quest.flags[CRUMB_COURIER_TAG_ID] === true
        ? [CRUMB_COURIER_TAG_ID]
        : [],
    rewards: runtime.rewards.map((reward) => ({
      id: reward.rewardId,
      sourceQuestId: reward.sourceQuestId,
    })),
  });
}

function createStateFromStatus(
  status: CrumbCourierQuestStatus,
): CrumbCourierRuntimeState {
  return normalizeStateForStatus(status, {
    id: CRUMB_COURIER_QUEST_ID,
    status,
    progressTags: [],
    rewards: [],
  });
}

function normalizeStateForStatus(
  status: CrumbCourierQuestStatus,
  value: Record<string, unknown>,
): CrumbCourierRuntimeState {
  if (status === 'not_started') {
    return createInitialQuestState();
  }

  if (status === 'accepted') {
    return {
      id: CRUMB_COURIER_QUEST_ID,
      status,
      progressTags: [],
      rewards: [],
    };
  }

  if (status === 'tag_collected') {
    return {
      id: CRUMB_COURIER_QUEST_ID,
      status,
      progressTags: normalizeProgressTags(value.progressTags),
      rewards: [],
    };
  }

  return {
    id: CRUMB_COURIER_QUEST_ID,
    status,
    progressTags: normalizeProgressTags(value.progressTags),
    rewards: normalizeRewardGrants(value.rewards),
  };
}

function normalizeProgressTags(
  value: unknown,
): readonly CrumbCourierProgressTagId[] {
  if (!Array.isArray(value)) {
    return [CRUMB_COURIER_TAG_ID];
  }

  const progressTags = value.filter(isCrumbCourierProgressTag);

  return progressTags.includes(CRUMB_COURIER_TAG_ID)
    ? [CRUMB_COURIER_TAG_ID]
    : [CRUMB_COURIER_TAG_ID];
}

function normalizeRewardGrants(value: unknown): readonly QuestRewardGrant[] {
  if (!Array.isArray(value)) {
    return [crumbCourierRewardGrant];
  }

  const hasReward = value.some((reward) => {
    if (!isRecord(reward)) {
      return false;
    }

    return (
      isCrumbCourierRewardId(reward.id) &&
      reward.sourceQuestId === CRUMB_COURIER_QUEST_ID
    );
  });

  return hasReward ? [crumbCourierRewardGrant] : [crumbCourierRewardGrant];
}

function isCrumbCourierQuestStatus(
  value: unknown,
): value is CrumbCourierQuestStatus {
  return typeof value === 'string' && crumbCourierStatuses.has(value);
}

function isCrumbCourierProgressTag(
  value: unknown,
): value is CrumbCourierProgressTagId {
  return typeof value === 'string' && crumbCourierProgressTags.has(value);
}

function isCrumbCourierRewardId(
  value: unknown,
): value is CrumbCourierRewardId {
  return typeof value === 'string' && crumbCourierRewards.has(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
