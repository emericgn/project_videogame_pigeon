export const CRUMB_COURIER_QUEST_ID = 'crumb_courier';
export const CRUMB_COURIER_TAG_ID = 'item_chalk_tag';
export const CRUMB_COURIER_REWARD_ID = 'reward_tiny_beret';

export type CrumbCourierQuestId = typeof CRUMB_COURIER_QUEST_ID;
export type CrumbCourierProgressTagId = typeof CRUMB_COURIER_TAG_ID;
export type CrumbCourierRewardId = typeof CRUMB_COURIER_REWARD_ID;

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

export interface QuestObjectiveDefinition {
  readonly status: CrumbCourierQuestStatus;
  readonly text: string;
}

export interface QuestDialogueDefinition {
  readonly speakerId: string;
  readonly lines: readonly string[];
}

export interface QuestRewardDefinition {
  readonly id: CrumbCourierRewardId;
  readonly kind: 'cosmetic';
  readonly name: string;
}

export interface CrumbCourierQuestDefinition {
  readonly id: CrumbCourierQuestId;
  readonly title: string;
  readonly premise: string;
  readonly actors: {
    readonly questGiverId: string;
    readonly pickupId: CrumbCourierProgressTagId;
    readonly flavorPropId: string;
  };
  readonly objectives: readonly QuestObjectiveDefinition[];
  readonly dialogue: {
    readonly offer: QuestDialogueDefinition;
    readonly accepted: QuestDialogueDefinition;
    readonly completed: QuestDialogueDefinition;
  };
  readonly rewards: readonly QuestRewardDefinition[];
}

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

export const crumbCourierQuest = {
  id: CRUMB_COURIER_QUEST_ID,
  title: 'Crumb Courier',
  premise:
    'A cafe owner lost the chalk tag for today\'s special, and only a pigeon can retrieve it before the terrace blames a suspiciously organized flock.',
  actors: {
    questGiverId: 'npc_cafe_owner',
    pickupId: CRUMB_COURIER_TAG_ID,
    flavorPropId: 'prop_fountain',
  },
  objectives: [
    {
      status: 'not_started',
      text: 'Talk to the cafe owner on Rue des Miettes.',
    },
    {
      status: 'accepted',
      text: 'Find the missing chalk tag near the newspaper kiosk.',
    },
    {
      status: 'tag_collected',
      text: 'Return the chalk tag to the cafe owner.',
    },
    {
      status: 'completed',
      text: 'First playable complete.',
    },
  ],
  dialogue: {
    offer: {
      speakerId: 'npc_cafe_owner',
      lines: [
        'Petit pigeon, emergency. The chalk tag has escaped.',
        'Bring it back before the lunch crowd invents a conspiracy.',
      ],
    },
    accepted: {
      speakerId: 'npc_cafe_owner',
      lines: ['Merci. It blew toward the newspaper kiosk, very dramatically.'],
    },
    completed: {
      speakerId: 'npc_cafe_owner',
      lines: [
        'A triumph of feathers and logistics.',
        'Please accept this tiny beret. It is mostly ceremonial.',
      ],
    },
  },
  rewards: [
    {
      id: CRUMB_COURIER_REWARD_ID,
      kind: 'cosmetic',
      name: 'Tiny Beret',
    },
  ],
} as const satisfies CrumbCourierQuestDefinition;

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

  if (state.status === 'not_started' && normalizedAction.type === 'accept') {
    return {
      ...state,
      status: 'accepted',
    };
  }

  if (
    state.status === 'accepted' &&
    normalizedAction.type === 'collect_tag' &&
    normalizedAction.tagId === CRUMB_COURIER_TAG_ID
  ) {
    return {
      ...state,
      status: 'tag_collected',
      progressTags: [CRUMB_COURIER_TAG_ID],
    };
  }

  if (
    state.status === 'tag_collected' &&
    (normalizedAction.type === 'return_tag' ||
      normalizedAction.type === 'complete')
  ) {
    return {
      ...state,
      status: 'completed',
      progressTags: [CRUMB_COURIER_TAG_ID],
      rewards: recordCrumbCourierReward(state.rewards),
    };
  }

  return state;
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

  if (value.id !== CRUMB_COURIER_QUEST_ID) {
    return createInitialQuestState();
  }

  if (!isCrumbCourierQuestStatus(value.status)) {
    return createInitialQuestState();
  }

  return normalizeStateForStatus(value.status, value);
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

function recordCrumbCourierReward(
  rewards: readonly QuestRewardGrant[],
): readonly QuestRewardGrant[] {
  if (rewards.some((reward) => reward.id === CRUMB_COURIER_REWARD_ID)) {
    return rewards;
  }

  return [...rewards, crumbCourierRewardGrant];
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
