import type {
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../content/contentPack';
import { firstPlayableContent } from '../content/firstPlayableContent';
import {
  CRUMB_COURIER_QUEST_ID,
  CRUMB_COURIER_REWARD_ID,
  TERRACE_QUEST_ID,
  TERRACE_REWARD_ID,
} from '../content/firstPlayableIds';
import type { CrumbCourierRuntimeState } from './questState';
import type { TerraceRuntimeState } from './terraceQuestState';
import {
  advanceGenericQuestRuntime,
  createGenericQuestRuntime,
  normalizeGenericQuestRuntime,
  type GenericQuestAppliedEffect,
  type GenericQuestAppliedTransition,
  type GenericQuestDefinition,
  type GenericQuestRewardGrant,
  type GenericQuestRuntimeEvent,
  type GenericQuestRuntimeState,
  type GenericQuestRuntimeUpdate,
  type GenericQuestState,
  type GenericQuestStatusMatcher,
  type GenericQuestTransitionDefinition,
} from './genericQuestRuntime';

export interface QuestBibleDebugQuestState {
  readonly questId: string;
  readonly status: string;
  readonly objective: string;
  readonly objectiveId?: string;
  readonly completed: boolean;
}

export const questBibleQuestDefinitions = firstPlayableContent.genericQuests.filter(
  (quest) => quest.id !== TERRACE_QUEST_ID,
);
export const questBibleQuestIds = questBibleQuestDefinitions.map(
  (quest) => quest.id,
);

const prerequisiteDefinitions = [
  {
    id: CRUMB_COURIER_QUEST_ID,
    initialStatus: 'completed',
    transitions: [],
  },
  {
    id: TERRACE_QUEST_ID,
    initialStatus: 'completed',
    transitions: [],
  },
] as const satisfies readonly GenericQuestDefinition[];

const questBibleRuntimeDefinitions = [
  ...prerequisiteDefinitions,
  ...questBibleQuestDefinitions,
] as const satisfies readonly GenericQuestDefinition[];

export function createInitialQuestBibleRuntimeState(): GenericQuestRuntimeState {
  return createGenericQuestRuntime(questBibleRuntimeDefinitions);
}

export function normalizeQuestBibleRuntimeState(
  value: unknown,
): GenericQuestRuntimeState {
  return normalizeGenericQuestRuntime(questBibleRuntimeDefinitions, value);
}

export function createQuestBibleSeedRewards(
  crumbCourierState: CrumbCourierRuntimeState,
  terraceState: TerraceRuntimeState,
): readonly GenericQuestRewardGrant[] {
  return [
    ...crumbCourierState.rewards
      .filter((reward) => reward.id === CRUMB_COURIER_REWARD_ID)
      .map((reward) => ({
        rewardId: reward.id,
        sourceQuestId: CRUMB_COURIER_QUEST_ID,
        grantedAtStatus: 'completed',
      })),
    ...terraceState.rewards
      .filter((reward) => reward.id === TERRACE_REWARD_ID)
      .map((reward) => ({
        rewardId: reward.id,
        sourceQuestId: TERRACE_QUEST_ID,
        grantedAtStatus: 'completed',
      })),
  ];
}

export function withQuestBiblePrerequisiteRewards(
  state: GenericQuestRuntimeState,
  seedRewards: readonly GenericQuestRewardGrant[],
): GenericQuestRuntimeState {
  const rewardKeys = new Set(
    state.rewards.map(
      (reward) => `${reward.sourceQuestId}:${reward.rewardId}`,
    ),
  );
  const missingRewards = seedRewards.filter(
    (reward) => !rewardKeys.has(`${reward.sourceQuestId}:${reward.rewardId}`),
  );

  return missingRewards.length === 0
    ? state
    : {
        ...state,
        rewards: [...state.rewards, ...missingRewards],
      };
}

export function unlockQuestBibleRuntime(
  state: GenericQuestRuntimeState,
): GenericQuestRuntimeState {
  return unlockQuestBibleRuntimeWithUpdate(state).state;
}

export function unlockQuestBibleRuntimeWithUpdate(
  state: GenericQuestRuntimeState,
): GenericQuestRuntimeUpdate {
  let nextState = state;
  const appliedTransitions: GenericQuestAppliedTransition[] = [];
  const appliedEffects: GenericQuestAppliedEffect[] = [];
  let changed = true;

  while (changed) {
    changed = false;

    for (const definition of questBibleQuestDefinitions) {
      const quest = nextState.quests[definition.id];

      if (!quest || quest.status !== 'locked') {
        continue;
      }

      for (const transition of definition.transitions) {
        if (
          transition.toStatus !== 'available' ||
          !matchesStatus(quest.status, transition.fromStatus)
        ) {
          continue;
        }

        const update = advanceGenericQuestRuntime(
          nextState,
          questBibleRuntimeDefinitions,
          {
            type: transition.eventType,
            questId: definition.id,
          },
        );

        if (update.appliedTransitions.length > 0) {
          nextState = update.state;
          appliedTransitions.push(...update.appliedTransitions);
          appliedEffects.push(...update.appliedEffects);
          changed = true;
          break;
        }
      }
    }
  }

  return {
    state: nextState,
    appliedTransitions,
    appliedEffects,
  };
}

export function advanceQuestBibleRuntime(
  state: GenericQuestRuntimeState,
  event: GenericQuestRuntimeEvent,
): GenericQuestRuntimeState {
  return advanceQuestBibleRuntimeWithUpdate(state, event).state;
}

export function advanceQuestBibleRuntimeWithUpdate(
  state: GenericQuestRuntimeState,
  event: GenericQuestRuntimeEvent,
): GenericQuestRuntimeUpdate {
  const update = advanceGenericQuestRuntime(
    state,
    questBibleRuntimeDefinitions,
    event,
  );

  if (update.appliedTransitions.length === 0) {
    return {
      state,
      appliedTransitions: [],
      appliedEffects: [],
    };
  }

  const unlockUpdate = unlockQuestBibleRuntimeWithUpdate(update.state);

  return {
    state: unlockUpdate.state,
    appliedTransitions: [
      ...update.appliedTransitions,
      ...unlockUpdate.appliedTransitions,
    ],
    appliedEffects: [
      ...update.appliedEffects,
      ...unlockUpdate.appliedEffects,
    ],
  };
}

export function getActiveQuestBibleDefinition(
  state: GenericQuestRuntimeState,
): GenericAuthoredQuestDefinition | undefined {
  return questBibleQuestDefinitions.find((definition) => {
    const quest = state.quests[definition.id];

    return quest && quest.status !== 'completed';
  });
}

export function getQuestBibleObjectiveText(
  state: GenericQuestRuntimeState,
  questId: string,
): string {
  const definition = getQuestBibleDefinition(questId);
  const status = state.quests[questId]?.status;

  return (
    definition?.statusObjectives.find((objective) => objective.status === status)
      ?.text ?? ''
  );
}

export function getActiveQuestBibleObjective(
  state: GenericQuestRuntimeState,
  questId: string,
): GenericAuthoredQuestDefinition['objectives'][number] | undefined {
  const definition = getQuestBibleDefinition(questId);
  const quest = state.quests[questId];

  if (!definition || !quest) {
    return undefined;
  }

  return definition.objectives.find(
    (objective) => quest.objectives[objective.id]?.status === 'active',
  );
}

export function getQuestBibleInteractionEvent(
  state: GenericQuestRuntimeState,
  interactable: StreetInteractable,
): GenericQuestRuntimeEvent | undefined {
  if (interactable.questId) {
    const eventType = getAuthoredInteractableEvent(state, interactable);

    return eventType
      ? { type: eventType, questId: interactable.questId }
      : undefined;
  }

  for (const definition of questBibleQuestDefinitions) {
    const eventType = getObjectiveTargetEvent(state, definition, interactable.id);

    if (eventType) {
      return { type: eventType, questId: definition.id };
    }
  }

  return undefined;
}

export function getQuestBibleZoneEnterEvent(
  state: GenericQuestRuntimeState,
  zoneId: string,
): GenericQuestRuntimeEvent | undefined {
  for (const definition of questBibleQuestDefinitions) {
    const quest = state.quests[definition.id];

    if (!quest || quest.status === 'locked' || quest.status === 'completed') {
      continue;
    }

    const activeObjective = definition.objectives.find(
      (objective) =>
        objective.kind === 'reach-zone' &&
        objective.targetId === zoneId &&
        quest.objectives[objective.id]?.status === 'active',
    );

    if (!activeObjective) {
      continue;
    }

    const eventType = getApplicableObjectiveTransitionEventType(
      state,
      definition,
      activeObjective.id,
    );

    if (eventType) {
      return { type: eventType, questId: definition.id };
    }
  }

  return undefined;
}

export function isQuestBibleInteractable(
  state: GenericQuestRuntimeState,
  interactable: StreetInteractable,
): boolean {
  if (interactable.questId) {
    return state.quests[interactable.questId] !== undefined;
  }

  return questBibleQuestDefinitions.some((definition) =>
    definitionReferencesInteractable(definition, interactable.id),
  );
}

export function getQuestBibleInteractableStatus(
  state: GenericQuestRuntimeState,
  interactable: StreetInteractable,
): string | undefined {
  if (interactable.questId) {
    return state.quests[interactable.questId]?.status;
  }

  const definition = questBibleQuestDefinitions.find((candidate) =>
    definitionReferencesInteractable(candidate, interactable.id),
  );

  return definition ? state.quests[definition.id]?.status : undefined;
}

export function isQuestBibleComplete(state: GenericQuestRuntimeState): boolean {
  return questBibleQuestDefinitions.every(
    (definition) => state.quests[definition.id]?.status === 'completed',
  );
}

export function getQuestBibleDebugStates(
  state: GenericQuestRuntimeState,
): readonly QuestBibleDebugQuestState[] {
  return questBibleQuestDefinitions.map((definition) => {
    const quest = state.quests[definition.id];
    const objective = quest
      ? getActiveQuestBibleObjective(state, definition.id)
      : undefined;

    return {
      questId: definition.id,
      status: quest?.status ?? definition.initialStatus ?? 'not_started',
      objective: getQuestBibleObjectiveText(state, definition.id),
      objectiveId: objective?.id,
      completed: quest?.status === 'completed',
    };
  });
}

function getQuestBibleDefinition(
  questId: string,
): GenericAuthoredQuestDefinition | undefined {
  return questBibleQuestDefinitions.find((definition) => definition.id === questId);
}

function getAuthoredInteractableEvent(
  state: GenericQuestRuntimeState,
  interactable: StreetInteractable,
): string | undefined {
  const quest = state.quests[interactable.questId ?? ''];
  const status = quest?.status;

  if (!status) {
    return undefined;
  }

  return (
    interactable.questEventByStatus?.[status] ??
    interactable.questEventByStatus?.default
  );
}

function getObjectiveTargetEvent(
  state: GenericQuestRuntimeState,
  definition: GenericAuthoredQuestDefinition,
  interactableId: string,
): string | undefined {
  const quest = state.quests[definition.id];

  if (!quest || quest.status === 'locked' || quest.status === 'completed') {
    return undefined;
  }

  const activeObjective = definition.objectives.find(
    (objective) =>
      objective.targetId === interactableId &&
      quest.objectives[objective.id]?.status === 'active',
  );

  if (activeObjective) {
    return getApplicableObjectiveTransitionEventType(
      state,
      definition,
      activeObjective.id,
      interactableId,
      false,
    );
  }

  const activeObjectiveWithTargetedTransition = definition.objectives.find(
    (objective) =>
      quest.objectives[objective.id]?.status === 'active' &&
      getApplicableObjectiveTransitionEventType(
        state,
        definition,
        objective.id,
        interactableId,
        true,
      ) !== undefined,
  );

  if (!activeObjectiveWithTargetedTransition) {
    return undefined;
  }

  return getApplicableObjectiveTransitionEventType(
    state,
    definition,
    activeObjectiveWithTargetedTransition.id,
    interactableId,
    true,
  );
}

function getApplicableObjectiveTransitionEventType(
  state: GenericQuestRuntimeState,
  definition: GenericAuthoredQuestDefinition,
  objectiveId: string,
  interactableId?: string,
  requireInteractableTarget = false,
): string | undefined {
  const quest = state.quests[definition.id];

  if (!quest) {
    return undefined;
  }

  const applicableTransitions = definition.transitions.filter((transition) => {
    if (
      !matchesStatus(quest.status, transition.fromStatus) ||
      !transitionTouchesObjective(transition, objectiveId) ||
      (interactableId !== undefined &&
        !transitionTargetsInteractable(
          quest,
          transition,
          interactableId,
          requireInteractableTarget,
        ))
    ) {
      return false;
    }

    const update = advanceGenericQuestRuntime(
      state,
      questBibleRuntimeDefinitions,
      {
        type: transition.eventType,
        questId: definition.id,
      },
    );

    return update.appliedTransitions.some(
      (appliedTransition) => appliedTransition.transitionId === transition.id,
    );
  });
  const statusChangingTransition = applicableTransitions.find(
    (transition) => transition.toStatus !== undefined,
  );
  const conditionedTransition = applicableTransitions.find(
    (transition) => (transition.conditions ?? []).length > 0,
  );

  return (
    statusChangingTransition ??
    conditionedTransition ??
    applicableTransitions[0]
  )?.eventType;
}

function transitionTargetsInteractable(
  quest: GenericQuestState,
  transition: GenericQuestTransitionDefinition,
  interactableId: string,
  requireInteractableTarget: boolean,
): boolean {
  const flagEffect = (transition.effects ?? []).find(
    (effect) =>
      effect.type === 'set_quest_flag' &&
      effect.flagId === interactableId,
  );
  const targetsOtherInteractable = (transition.effects ?? []).some(
    (effect) =>
      effect.type === 'set_quest_flag' &&
      effect.flagId !== interactableId &&
      isKnownInteractableId(effect.flagId),
  );

  if (flagEffect) {
    return quest.flags[interactableId] !== true;
  }

  if (targetsOtherInteractable) {
    return false;
  }

  if (!requireInteractableTarget) {
    return true;
  }

  return (
    transition.id.includes(interactableId) ||
    transition.eventType.includes(interactableId)
  );
}

function isKnownInteractableId(interactableId: string): boolean {
  return firstPlayableContent.interactables.some(
    (interactable) => interactable.id === interactableId,
  );
}

function definitionReferencesInteractable(
  definition: GenericAuthoredQuestDefinition,
  interactableId: string,
): boolean {
  return (
    definition.objectives.some(
      (objective) => objective.targetId === interactableId,
    ) ||
    definition.transitions.some((transition) =>
      (transition.effects ?? []).some(
        (effect) =>
          effect.type === 'set_quest_flag' &&
          effect.flagId === interactableId,
      ),
    )
  );
}

function transitionTouchesObjective(
  transition: GenericQuestTransitionDefinition,
  objectiveId: string,
): boolean {
  return (transition.effects ?? []).some((effect) => {
    if (
      effect.type === 'set_objective_status' ||
      effect.type === 'advance_objective'
    ) {
      return effect.objectiveId === objectiveId;
    }

    return false;
  });
}

function matchesStatus(
  status: string,
  matcher: GenericQuestStatusMatcher | undefined,
): boolean {
  if (matcher === undefined) {
    return true;
  }

  return typeof matcher === 'string' ? matcher === status : matcher.includes(status);
}
