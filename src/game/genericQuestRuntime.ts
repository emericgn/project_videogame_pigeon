export type GenericQuestObjectiveStatus =
  | 'inactive'
  | 'active'
  | 'completed'
  | 'failed';

export type GenericQuestValue =
  | string
  | number
  | boolean
  | null
  | readonly GenericQuestValue[]
  | { readonly [key: string]: GenericQuestValue };

export type GenericQuestStatusMatcher = string | readonly string[];
export type GenericQuestContentEffectType =
  | 'set-flag'
  | 'add-item'
  | 'remove-item'
  | 'start-quest'
  | 'complete-quest'
  | 'play-cue'
  | 'grant-appearance'
  | 'custom';

export interface GenericQuestContentEffect {
  readonly type: GenericQuestContentEffectType;
  readonly id?: string;
  readonly quantity?: number;
  readonly params?: Readonly<Record<string, GenericQuestValue>>;
}

export interface GenericQuestObjectiveDefinition {
  readonly id: string;
  readonly initialStatus?: GenericQuestObjectiveStatus;
  readonly initialCount?: number;
  readonly targetCount?: number;
}

export interface GenericQuestDefinition {
  readonly id: string;
  readonly initialStatus?: string;
  readonly initialFlags?: Readonly<Record<string, boolean>>;
  readonly objectives?: readonly GenericQuestObjectiveDefinition[];
  readonly transitions: readonly GenericQuestTransitionDefinition[];
}

export interface GenericQuestTransitionDefinition {
  readonly id: string;
  readonly eventType: string;
  readonly fromStatus?: GenericQuestStatusMatcher;
  readonly toStatus?: string;
  readonly conditions?: readonly GenericQuestCondition[];
  readonly effects?: readonly GenericQuestEffect[];
}

export type GenericQuestCondition =
  | {
      readonly type: 'quest_flag';
      readonly questId?: string;
      readonly flagId: string;
      readonly value?: boolean;
    }
  | {
      readonly type: 'runtime_flag';
      readonly flagId: string;
      readonly value?: boolean;
    }
  | {
      readonly type: 'objective_status';
      readonly questId?: string;
      readonly objectiveId: string;
      readonly status:
        | GenericQuestObjectiveStatus
        | readonly GenericQuestObjectiveStatus[];
    }
  | {
      readonly type: 'objective_progress_at_least';
      readonly questId?: string;
      readonly objectiveId: string;
      readonly count: number;
    }
  | {
      readonly type: 'reward_granted';
      readonly questId?: string;
      readonly rewardId: string;
      readonly value?: boolean;
    };

export type GenericQuestEffect =
  | {
      readonly type: 'set_quest_status';
      readonly questId?: string;
      readonly status: string;
    }
  | {
      readonly type: 'set_objective_status';
      readonly questId?: string;
      readonly objectiveId: string;
      readonly status: GenericQuestObjectiveStatus;
    }
  | {
      readonly type: 'advance_objective';
      readonly questId?: string;
      readonly objectiveId: string;
      readonly amount?: number;
      readonly targetCount?: number;
      readonly completeWhenTargetReached?: boolean;
    }
  | {
      readonly type: 'set_quest_flag';
      readonly questId?: string;
      readonly flagId: string;
      readonly value: boolean;
    }
  | {
      readonly type: 'set_runtime_flag';
      readonly flagId: string;
      readonly value: boolean;
    }
  | {
      readonly type: 'grant_reward';
      readonly questId?: string;
      readonly rewardId: string;
      readonly once?: boolean;
      readonly payload?: GenericQuestValue;
    }
  | {
      readonly type: 'emit_content_effect';
      readonly contentEffect: GenericQuestContentEffect;
    };

export interface GenericQuestRuntimeEvent {
  readonly type: string;
  readonly questId?: string;
  readonly payload?: GenericQuestValue;
}

export interface GenericQuestObjectiveState {
  readonly objectiveId: string;
  readonly status: GenericQuestObjectiveStatus;
  readonly currentCount: number;
  readonly targetCount?: number;
}

export interface GenericQuestState {
  readonly questId: string;
  readonly status: string;
  readonly objectives: Readonly<Record<string, GenericQuestObjectiveState>>;
  readonly flags: Readonly<Record<string, boolean>>;
}

export interface GenericQuestRewardGrant {
  readonly rewardId: string;
  readonly sourceQuestId: string;
  readonly sourceTransitionId?: string;
  readonly grantedAtStatus?: string;
  readonly payload?: GenericQuestValue;
}

export interface GenericQuestRuntimeState {
  readonly quests: Readonly<Record<string, GenericQuestState>>;
  readonly flags: Readonly<Record<string, boolean>>;
  readonly rewards: readonly GenericQuestRewardGrant[];
}

export interface GenericQuestAppliedTransition {
  readonly questId: string;
  readonly transitionId: string;
  readonly fromStatus: string;
  readonly toStatus: string;
}

export interface GenericQuestAppliedEffect {
  readonly questId: string;
  readonly transitionId: string;
  readonly effect: GenericQuestEffect;
}

export interface GenericQuestRuntimeUpdate {
  readonly state: GenericQuestRuntimeState;
  readonly appliedTransitions: readonly GenericQuestAppliedTransition[];
  readonly appliedEffects: readonly GenericQuestAppliedEffect[];
}

export function createGenericQuestRuntime(
  definitions: readonly GenericQuestDefinition[],
): GenericQuestRuntimeState {
  return buildGenericQuestRuntime(definitions);
}

export function normalizeGenericQuestRuntime(
  definitions: readonly GenericQuestDefinition[],
  value: unknown,
): GenericQuestRuntimeState {
  return buildGenericQuestRuntime(definitions, value);
}

export function advanceGenericQuestRuntime(
  state: GenericQuestRuntimeState,
  definitions: readonly GenericQuestDefinition[],
  event: GenericQuestRuntimeEvent,
): GenericQuestRuntimeUpdate {
  const definitionIndex = indexQuestDefinitions(definitions);
  const targetDefinitions =
    event.questId === undefined
      ? definitions
      : getTargetDefinition(definitionIndex, event.questId);

  if (targetDefinitions.length === 0) {
    return {
      state,
      appliedTransitions: [],
      appliedEffects: [],
    };
  }

  let nextState = state;
  const appliedTransitions: GenericQuestAppliedTransition[] = [];
  const appliedEffects: GenericQuestAppliedEffect[] = [];

  for (const definition of targetDefinitions) {
    const quest = nextState.quests[definition.id];

    if (!quest) {
      continue;
    }

    const transition = definition.transitions.find((candidate) =>
      transitionMatches(candidate, definition.id, quest, nextState, event),
    );

    if (!transition) {
      continue;
    }

    const fromStatus = quest.status;

    if (transition.toStatus !== undefined) {
      nextState = setGenericQuestStatus(
        nextState,
        definition.id,
        transition.toStatus,
      );
    }

    for (const effect of transition.effects ?? []) {
      nextState = applyGenericQuestEffect(
        nextState,
        definition.id,
        transition.id,
        effect,
      );
      appliedEffects.push({
        questId: getEffectQuestId(effect, definition.id),
        transitionId: transition.id,
        effect,
      });
    }

    appliedTransitions.push({
      questId: definition.id,
      transitionId: transition.id,
      fromStatus,
      toStatus: nextState.quests[definition.id]?.status ?? fromStatus,
    });
  }

  return {
    state: appliedTransitions.length > 0 ? nextState : state,
    appliedTransitions,
    appliedEffects,
  };
}

export function getGenericQuest(
  state: GenericQuestRuntimeState,
  questId: string,
): GenericQuestState | undefined {
  return state.quests[questId];
}

export function getGenericQuestObjective(
  state: GenericQuestRuntimeState,
  questId: string,
  objectiveId: string,
): GenericQuestObjectiveState | undefined {
  return state.quests[questId]?.objectives[objectiveId];
}

export function hasGenericQuestFlag(
  state: GenericQuestRuntimeState,
  questId: string,
  flagId: string,
): boolean {
  return state.quests[questId]?.flags[flagId] === true;
}

export function hasGenericRuntimeFlag(
  state: GenericQuestRuntimeState,
  flagId: string,
): boolean {
  return state.flags[flagId] === true;
}

export function hasGenericQuestReward(
  state: GenericQuestRuntimeState,
  questId: string,
  rewardId: string,
): boolean {
  return state.rewards.some(
    (reward) =>
      reward.sourceQuestId === questId && reward.rewardId === rewardId,
  );
}

function buildGenericQuestRuntime(
  definitions: readonly GenericQuestDefinition[],
  value?: unknown,
): GenericQuestRuntimeState {
  const definitionIndex = indexQuestDefinitions(definitions);
  const input = isRecord(value) ? value : {};
  const inputQuests = isRecord(input.quests) ? input.quests : {};
  const quests: Record<string, GenericQuestState> = {};

  for (const definition of definitions) {
    quests[definition.id] = normalizeQuestState(
      definition,
      inputQuests[definition.id],
    );
  }

  return {
    quests,
    flags: normalizeBooleanRecord(input.flags),
    rewards: normalizeRewardGrants(input.rewards, definitionIndex),
  };
}

function normalizeQuestState(
  definition: GenericQuestDefinition,
  value: unknown,
): GenericQuestState {
  const input = isRecord(value) ? value : {};
  const objectiveDefinitions = definition.objectives ?? [];
  const objectiveIds = new Set<string>();
  const inputObjectives = isRecord(input.objectives) ? input.objectives : {};
  const objectives: Record<string, GenericQuestObjectiveState> = {};

  for (const objectiveDefinition of objectiveDefinitions) {
    if (objectiveIds.has(objectiveDefinition.id)) {
      throw new Error(
        `Duplicate objective definition '${definition.id}.${objectiveDefinition.id}'.`,
      );
    }

    objectiveIds.add(objectiveDefinition.id);
    objectives[objectiveDefinition.id] = normalizeObjectiveState(
      objectiveDefinition,
      inputObjectives[objectiveDefinition.id],
    );
  }

  return {
    questId: definition.id,
    status:
      typeof input.status === 'string'
        ? input.status
        : definition.initialStatus ?? 'not_started',
    objectives,
    flags: {
      ...(definition.initialFlags ?? {}),
      ...normalizeBooleanRecord(input.flags),
    },
  };
}

function normalizeObjectiveState(
  definition: GenericQuestObjectiveDefinition,
  value: unknown,
): GenericQuestObjectiveState {
  const input = isRecord(value) ? value : {};
  const targetCount =
    normalizeOptionalPositiveInteger(input.targetCount) ??
    normalizeOptionalPositiveInteger(definition.targetCount);

  return withOptionalTargetCount(
    {
      objectiveId: definition.id,
      status: isGenericQuestObjectiveStatus(input.status)
        ? input.status
        : definition.initialStatus ?? 'inactive',
      currentCount:
        normalizeOptionalNonNegativeInteger(input.currentCount) ??
        normalizeOptionalNonNegativeInteger(definition.initialCount) ??
        0,
    },
    targetCount,
  );
}

function indexQuestDefinitions(
  definitions: readonly GenericQuestDefinition[],
): ReadonlyMap<string, GenericQuestDefinition> {
  const definitionIndex = new Map<string, GenericQuestDefinition>();

  for (const definition of definitions) {
    if (definitionIndex.has(definition.id)) {
      throw new Error(`Duplicate quest definition '${definition.id}'.`);
    }

    definitionIndex.set(definition.id, definition);
  }

  return definitionIndex;
}

function getTargetDefinition(
  definitionIndex: ReadonlyMap<string, GenericQuestDefinition>,
  questId: string,
): readonly GenericQuestDefinition[] {
  const definition = definitionIndex.get(questId);

  return definition ? [definition] : [];
}

function transitionMatches(
  transition: GenericQuestTransitionDefinition,
  sourceQuestId: string,
  quest: GenericQuestState,
  state: GenericQuestRuntimeState,
  event: GenericQuestRuntimeEvent,
): boolean {
  return (
    transition.eventType === event.type &&
    matchesStringMatcher(quest.status, transition.fromStatus) &&
    (transition.conditions ?? []).every((condition) =>
      conditionMatches(condition, sourceQuestId, state),
    )
  );
}

function conditionMatches(
  condition: GenericQuestCondition,
  sourceQuestId: string,
  state: GenericQuestRuntimeState,
): boolean {
  if (condition.type === 'quest_flag') {
    return (
      state.quests[condition.questId ?? sourceQuestId]?.flags[
        condition.flagId
      ] === (condition.value ?? true)
    );
  }

  if (condition.type === 'runtime_flag') {
    return state.flags[condition.flagId] === (condition.value ?? true);
  }

  if (condition.type === 'objective_status') {
    const objective =
      state.quests[condition.questId ?? sourceQuestId]?.objectives[
        condition.objectiveId
      ];

    return (
      objective !== undefined &&
      matchesObjectiveStatusMatcher(objective.status, condition.status)
    );
  }

  if (condition.type === 'objective_progress_at_least') {
    const objective =
      state.quests[condition.questId ?? sourceQuestId]?.objectives[
        condition.objectiveId
      ];

    return objective !== undefined && objective.currentCount >= condition.count;
  }

  return (
    hasGenericQuestReward(
      state,
      condition.questId ?? sourceQuestId,
      condition.rewardId,
    ) === (condition.value ?? true)
  );
}

function applyGenericQuestEffect(
  state: GenericQuestRuntimeState,
  sourceQuestId: string,
  sourceTransitionId: string,
  effect: GenericQuestEffect,
): GenericQuestRuntimeState {
  if (effect.type === 'set_quest_status') {
    return setGenericQuestStatus(
      state,
      effect.questId ?? sourceQuestId,
      effect.status,
    );
  }

  if (effect.type === 'set_objective_status') {
    return setGenericQuestObjectiveStatus(
      state,
      effect.questId ?? sourceQuestId,
      effect.objectiveId,
      effect.status,
    );
  }

  if (effect.type === 'advance_objective') {
    return advanceGenericQuestObjective(
      state,
      effect.questId ?? sourceQuestId,
      effect.objectiveId,
      effect,
    );
  }

  if (effect.type === 'set_quest_flag') {
    return setGenericQuestFlag(
      state,
      effect.questId ?? sourceQuestId,
      effect.flagId,
      effect.value,
    );
  }

  if (effect.type === 'set_runtime_flag') {
    return setGenericRuntimeFlag(state, effect.flagId, effect.value);
  }

  if (effect.type === 'grant_reward') {
    return grantGenericQuestReward(
      state,
      effect.questId ?? sourceQuestId,
      sourceTransitionId,
      effect,
    );
  }

  return state;
}

function setGenericQuestStatus(
  state: GenericQuestRuntimeState,
  questId: string,
  status: string,
): GenericQuestRuntimeState {
  const quest = state.quests[questId];

  if (!quest || quest.status === status) {
    return state;
  }

  return replaceQuest(state, {
    ...quest,
    status,
  });
}

function setGenericQuestObjectiveStatus(
  state: GenericQuestRuntimeState,
  questId: string,
  objectiveId: string,
  status: GenericQuestObjectiveStatus,
): GenericQuestRuntimeState {
  const quest = state.quests[questId];
  const objective = quest?.objectives[objectiveId];

  if (!quest || !objective || objective.status === status) {
    return state;
  }

  return replaceQuest(state, {
    ...quest,
    objectives: {
      ...quest.objectives,
      [objectiveId]: {
        ...objective,
        status,
      },
    },
  });
}

function advanceGenericQuestObjective(
  state: GenericQuestRuntimeState,
  questId: string,
  objectiveId: string,
  effect: Extract<GenericQuestEffect, { type: 'advance_objective' }>,
): GenericQuestRuntimeState {
  const quest = state.quests[questId];
  const objective = quest?.objectives[objectiveId];

  if (!quest || !objective) {
    return state;
  }

  const targetCount =
    normalizeOptionalPositiveInteger(effect.targetCount) ??
    objective.targetCount;
  const currentCount =
    objective.currentCount + normalizePositiveInteger(effect.amount);
  const shouldComplete =
    targetCount !== undefined &&
    currentCount >= targetCount &&
    effect.completeWhenTargetReached !== false;
  const nextObjective = withOptionalTargetCount(
    {
      ...objective,
      currentCount,
      status: shouldComplete ? 'completed' : objective.status,
    },
    targetCount,
  );

  return replaceQuest(state, {
    ...quest,
    objectives: {
      ...quest.objectives,
      [objectiveId]: nextObjective,
    },
  });
}

function setGenericQuestFlag(
  state: GenericQuestRuntimeState,
  questId: string,
  flagId: string,
  value: boolean,
): GenericQuestRuntimeState {
  const quest = state.quests[questId];

  if (!quest || quest.flags[flagId] === value) {
    return state;
  }

  return replaceQuest(state, {
    ...quest,
    flags: {
      ...quest.flags,
      [flagId]: value,
    },
  });
}

function setGenericRuntimeFlag(
  state: GenericQuestRuntimeState,
  flagId: string,
  value: boolean,
): GenericQuestRuntimeState {
  if (state.flags[flagId] === value) {
    return state;
  }

  return {
    ...state,
    flags: {
      ...state.flags,
      [flagId]: value,
    },
  };
}

function grantGenericQuestReward(
  state: GenericQuestRuntimeState,
  questId: string,
  sourceTransitionId: string,
  effect: Extract<GenericQuestEffect, { type: 'grant_reward' }>,
): GenericQuestRuntimeState {
  const quest = state.quests[questId];

  if (!quest) {
    return state;
  }

  if (
    effect.once !== false &&
    hasGenericQuestReward(state, questId, effect.rewardId)
  ) {
    return state;
  }

  const grant = withOptionalPayload(
    {
      rewardId: effect.rewardId,
      sourceQuestId: questId,
      sourceTransitionId,
      grantedAtStatus: quest.status,
    },
    effect.payload,
  );

  return {
    ...state,
    rewards: [...state.rewards, grant],
  };
}

function replaceQuest(
  state: GenericQuestRuntimeState,
  quest: GenericQuestState,
): GenericQuestRuntimeState {
  return {
    ...state,
    quests: {
      ...state.quests,
      [quest.questId]: quest,
    },
  };
}

function normalizeRewardGrants(
  value: unknown,
  definitionIndex: ReadonlyMap<string, GenericQuestDefinition>,
): readonly GenericQuestRewardGrant[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((reward): GenericQuestRewardGrant | undefined => {
      if (
        !isRecord(reward) ||
        typeof reward.rewardId !== 'string' ||
        typeof reward.sourceQuestId !== 'string' ||
        !definitionIndex.has(reward.sourceQuestId)
      ) {
        return undefined;
      }

      return withOptionalPayload(
        {
          rewardId: reward.rewardId,
          sourceQuestId: reward.sourceQuestId,
          sourceTransitionId:
            typeof reward.sourceTransitionId === 'string'
              ? reward.sourceTransitionId
              : undefined,
          grantedAtStatus:
            typeof reward.grantedAtStatus === 'string'
              ? reward.grantedAtStatus
              : undefined,
        },
        reward.payload,
      );
    })
    .filter((reward): reward is GenericQuestRewardGrant => reward !== undefined);
}

function normalizeBooleanRecord(
  value: unknown,
): Readonly<Record<string, boolean>> {
  if (!isRecord(value)) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value).filter(
      (entry): entry is [string, boolean] => typeof entry[1] === 'boolean',
    ),
  );
}

function matchesStringMatcher(
  value: string,
  matcher: GenericQuestStatusMatcher | undefined,
): boolean {
  if (matcher === undefined) {
    return true;
  }

  return typeof matcher === 'string' ? value === matcher : matcher.includes(value);
}

function matchesObjectiveStatusMatcher(
  value: GenericQuestObjectiveStatus,
  matcher: GenericQuestObjectiveStatus | readonly GenericQuestObjectiveStatus[],
): boolean {
  return typeof matcher === 'string' ? value === matcher : matcher.includes(value);
}

function getEffectQuestId(
  effect: GenericQuestEffect,
  sourceQuestId: string,
): string {
  return 'questId' in effect && effect.questId ? effect.questId : sourceQuestId;
}

function withOptionalTargetCount(
  objective: Omit<GenericQuestObjectiveState, 'targetCount'>,
  targetCount: number | undefined,
): GenericQuestObjectiveState {
  return targetCount === undefined ? objective : { ...objective, targetCount };
}

function withOptionalPayload<T extends object>(
  value: T,
  payload: unknown,
): T & { readonly payload?: GenericQuestValue } {
  return isGenericQuestValue(payload) ? { ...value, payload } : value;
}

function normalizeOptionalNonNegativeInteger(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0
    ? value
    : undefined;
}

function normalizeOptionalPositiveInteger(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
    ? value
    : undefined;
}

function normalizePositiveInteger(value: unknown): number {
  return normalizeOptionalPositiveInteger(value) ?? 1;
}

function isGenericQuestObjectiveStatus(
  value: unknown,
): value is GenericQuestObjectiveStatus {
  return (
    value === 'inactive' ||
    value === 'active' ||
    value === 'completed' ||
    value === 'failed'
  );
}

function isGenericQuestValue(value: unknown): value is GenericQuestValue {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return true;
  }

  if (Array.isArray(value)) {
    return value.every(isGenericQuestValue);
  }

  if (!isRecord(value)) {
    return false;
  }

  return Object.values(value).every(isGenericQuestValue);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
