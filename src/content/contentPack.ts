import type { CrumbCourierQuestStatus } from '../game/questState';
import {
  CRUMB_COURIER_QUEST_ID,
  type CrumbCourierProgressTagId,
  type CrumbCourierQuestId,
  type CrumbCourierRewardId,
} from './firstPlayableIds';

export type FacingDirection = 'north' | 'east' | 'south' | 'west';
export type InteractionKind = 'npc' | 'pickup' | 'flavor';
export type QuestStatusStringMap = Partial<
  Record<CrumbCourierQuestStatus | 'default', string>
>;

export interface WorldPoint {
  readonly x: number;
  readonly y: number;
}

export interface Vector3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface RectSpec {
  readonly id: string;
  readonly label?: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly color: number;
  readonly strokeColor?: number;
  readonly depthY?: number;
}

export interface StreetInteractable {
  readonly id: string;
  readonly kind: InteractionKind;
  readonly name: string;
  readonly position: WorldPoint;
  readonly radius: number;
  readonly promptByStatus?: QuestStatusStringMap;
  readonly dialogueByStatus?: QuestStatusStringMap;
}

export interface DialogueLine {
  readonly speaker: string;
  readonly text: string;
}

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

export interface QuestStoryBeatDefinition {
  readonly id: string;
  readonly status: CrumbCourierQuestStatus;
  readonly title: string;
  readonly summary: string;
  readonly stakeId: string;
  readonly dialogueIds: readonly string[];
}

export interface CrumbCourierQuestDefinition {
  readonly id: CrumbCourierQuestId;
  readonly title: string;
  readonly premise: string;
  readonly storyArcId?: string;
  readonly actors: {
    readonly questGiverId: string;
    readonly pickupId: CrumbCourierProgressTagId;
    readonly flavorPropId: string;
  };
  readonly objectives: readonly QuestObjectiveDefinition[];
  readonly storyBeats?: readonly QuestStoryBeatDefinition[];
  readonly dialogue: {
    readonly offer: QuestDialogueDefinition;
    readonly accepted: QuestDialogueDefinition;
    readonly completed: QuestDialogueDefinition;
  };
  readonly rewards: readonly QuestRewardDefinition[];
}

export interface RecurringJokeDefinition {
  readonly id: string;
  readonly setup: string;
  readonly payoff: string;
  readonly dialogueIds: readonly string[];
}

export interface StoryStakeDefinition {
  readonly id: string;
  readonly status: CrumbCourierQuestStatus;
  readonly title: string;
  readonly summary: string;
  readonly dialogueIds: readonly string[];
}

export interface StoryArcNpcDefinition {
  readonly interactableId: string;
  readonly displayName: string;
  readonly role: string;
  readonly quirk: string;
  readonly recurringJokeIds: readonly string[];
  readonly dialogueIds: readonly string[];
}

export interface StoryArcDefinition {
  readonly id: string;
  readonly title: string;
  readonly logline: string;
  readonly questIds: readonly string[];
  readonly recurringJokes: readonly RecurringJokeDefinition[];
  readonly stakes: readonly StoryStakeDefinition[];
  readonly memorableNpcs: readonly StoryArcNpcDefinition[];
  readonly dialogueBeatIds: readonly string[];
}

export interface ContentPackSpawnPoint {
  readonly id: string;
  readonly position: Vector3;
  readonly facing: FacingDirection;
}

export interface ContentPackZone {
  readonly id: string;
  readonly title: string;
  readonly kind: 'city' | 'metro' | 'restaurant' | 'nature' | 'interior' | 'custom';
  readonly size: {
    readonly width: number;
    readonly height: number;
  };
  readonly spawnPoints: readonly ContentPackSpawnPoint[];
  readonly blockers: readonly RectSpec[];
  readonly decorativeRects: readonly RectSpec[];
}

export interface ContentPackData {
  readonly schemaVersion: '0.1.0';
  readonly kind: 'content-pack';
  readonly id: string;
  readonly version: string;
  readonly title: string;
  readonly defaultLocale: string;
  readonly start: {
    readonly zoneId: string;
    readonly spawnPointId: string;
    readonly questIds: readonly string[];
  };
  readonly zones: readonly ContentPackZone[];
  readonly interactables: readonly StreetInteractable[];
  readonly quests: readonly CrumbCourierQuestDefinition[];
  readonly dialogue: Readonly<Record<string, readonly DialogueLine[]>>;
  readonly storyArcs?: readonly StoryArcDefinition[];
}

export interface FirstPlayableContent {
  readonly packId: string;
  readonly packVersion: string;
  readonly zone: {
    readonly id: string;
    readonly displayName: string;
    readonly width: number;
    readonly height: number;
  };
  readonly playerStart: {
    readonly x: number;
    readonly y: number;
    readonly facing: FacingDirection;
  };
  readonly quest: {
    readonly rewardId: CrumbCourierRewardId;
    readonly rewardName: string;
    readonly completionTitle: string;
    readonly completionLine: string;
  };
  readonly objectives: Readonly<Record<CrumbCourierQuestStatus, string>>;
  readonly blockers: readonly RectSpec[];
  readonly decorativeRects: readonly RectSpec[];
  readonly interactables: readonly StreetInteractable[];
  readonly dialogue: Readonly<Record<string, readonly DialogueLine[]>>;
  readonly storyArcs: readonly StoryArcDefinition[];
}

export interface ContentPackValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

const crumbCourierStatuses: readonly CrumbCourierQuestStatus[] = [
  'not_started',
  'accepted',
  'tag_collected',
  'completed',
];

export function validateContentPack(
  pack: ContentPackData,
): ContentPackValidationResult {
  const errors: string[] = [];
  const zoneIds = new Set(pack.zones.map((zone) => zone.id));
  const questIds = new Set<string>(pack.quests.map((quest) => quest.id));
  const interactableIds = new Set(
    pack.interactables.map((interactable) => interactable.id),
  );
  const dialogueIds = new Set(Object.keys(pack.dialogue));
  const storyArcs = pack.storyArcs ?? [];
  const storyArcIds = new Set(storyArcs.map((storyArc) => storyArc.id));
  const storyStakeIds = new Set(
    storyArcs.flatMap((storyArc) =>
      storyArc.stakes.map((stake) => stake.id),
    ),
  );

  addDuplicateErrors(errors, 'zone', pack.zones.map((zone) => zone.id));
  addDuplicateErrors(errors, 'quest', pack.quests.map((quest) => quest.id));
  addDuplicateErrors(
    errors,
    'story arc',
    storyArcs.map((storyArc) => storyArc.id),
  );
  addDuplicateErrors(
    errors,
    'interactable',
    pack.interactables.map((interactable) => interactable.id),
  );

  if (!zoneIds.has(pack.start.zoneId)) {
    errors.push(`Start zone '${pack.start.zoneId}' does not exist.`);
  }

  const startZone = pack.zones.find((zone) => zone.id === pack.start.zoneId);
  if (
    startZone &&
    !startZone.spawnPoints.some((spawn) => spawn.id === pack.start.spawnPointId)
  ) {
    errors.push(
      `Start spawn '${pack.start.spawnPointId}' does not exist in '${pack.start.zoneId}'.`,
    );
  }

  for (const questId of pack.start.questIds) {
    if (!questIds.has(questId)) {
      errors.push(`Start quest '${questId}' does not exist.`);
    }
  }

  for (const interactable of pack.interactables) {
    validateDialogueMapReferences(
      `Interactable '${interactable.id}'`,
      interactable.dialogueByStatus,
      dialogueIds,
      errors,
    );
  }

  const crumbCourier = pack.quests.find(
    (quest) => quest.id === CRUMB_COURIER_QUEST_ID,
  );

  if (!crumbCourier) {
    errors.push(`Missing required quest '${CRUMB_COURIER_QUEST_ID}'.`);
  } else {
    validateCrumbCourierQuest(
      crumbCourier,
      interactableIds,
      dialogueIds,
      storyArcIds,
      storyStakeIds,
      errors,
    );
  }

  for (const storyArc of storyArcs) {
    validateStoryArc(storyArc, questIds, interactableIds, dialogueIds, errors);
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function loadFirstPlayableContent(
  pack: ContentPackData,
): FirstPlayableContent {
  const validation = validateContentPack(pack);

  if (!validation.ok) {
    throw new Error(
      `Invalid content pack '${pack.id}': ${validation.errors.join(' ')}`,
    );
  }

  const zone = findRequired(
    pack.zones,
    pack.start.zoneId,
    `Missing start zone '${pack.start.zoneId}'.`,
  );
  const spawn = findRequired(
    zone.spawnPoints,
    pack.start.spawnPointId,
    `Missing start spawn '${pack.start.spawnPointId}'.`,
  );
  const quest = getCrumbCourierQuest(pack);
  const completionReward = quest.rewards[0];

  return {
    packId: pack.id,
    packVersion: pack.version,
    zone: {
      id: zone.id,
      displayName: zone.title,
      width: zone.size.width,
      height: zone.size.height,
    },
    playerStart: {
      x: spawn.position.x,
      y: spawn.position.y,
      facing: spawn.facing,
    },
    quest: {
      rewardId: completionReward.id,
      rewardName: completionReward.name,
      completionTitle: 'First playable complete',
      completionLine:
        'The cafe owner salutes you with a crumb and promises a tiny beret.',
    },
    objectives: Object.fromEntries(
      quest.objectives.map((objective) => [objective.status, objective.text]),
    ) as Record<CrumbCourierQuestStatus, string>,
    blockers: zone.blockers,
    decorativeRects: zone.decorativeRects,
    interactables: pack.interactables,
    dialogue: pack.dialogue,
    storyArcs: pack.storyArcs ?? [],
  };
}

export function getCrumbCourierQuest(
  pack: ContentPackData,
): CrumbCourierQuestDefinition {
  return findRequired(
    pack.quests,
    CRUMB_COURIER_QUEST_ID,
    `Missing required quest '${CRUMB_COURIER_QUEST_ID}'.`,
  );
}

function validateCrumbCourierQuest(
  quest: CrumbCourierQuestDefinition,
  interactableIds: ReadonlySet<string>,
  dialogueIds: ReadonlySet<string>,
  storyArcIds: ReadonlySet<string>,
  storyStakeIds: ReadonlySet<string>,
  errors: string[],
): void {
  const objectiveStatuses = new Set(
    quest.objectives.map((objective) => objective.status),
  );

  for (const status of crumbCourierStatuses) {
    if (!objectiveStatuses.has(status)) {
      errors.push(`Quest '${quest.id}' is missing objective '${status}'.`);
    }
  }

  for (const actorId of [
    quest.actors.questGiverId,
    quest.actors.pickupId,
    quest.actors.flavorPropId,
  ]) {
    if (!interactableIds.has(actorId)) {
      errors.push(`Quest '${quest.id}' references missing actor '${actorId}'.`);
    }
  }

  if (quest.rewards.length === 0) {
    errors.push(`Quest '${quest.id}' must define at least one reward.`);
  }

  if (quest.storyArcId && !storyArcIds.has(quest.storyArcId)) {
    errors.push(
      `Quest '${quest.id}' references missing story arc '${quest.storyArcId}'.`,
    );
  }

  for (const beat of quest.storyBeats ?? []) {
    if (!storyStakeIds.has(beat.stakeId)) {
      errors.push(
        `Quest '${quest.id}' story beat '${beat.id}' references missing stake '${beat.stakeId}'.`,
      );
    }

    validateDialogueReferences(
      `Quest '${quest.id}' story beat '${beat.id}'`,
      beat.dialogueIds,
      dialogueIds,
      errors,
    );
  }
}

function validateStoryArc(
  storyArc: StoryArcDefinition,
  questIds: ReadonlySet<string>,
  interactableIds: ReadonlySet<string>,
  dialogueIds: ReadonlySet<string>,
  errors: string[],
): void {
  const jokeIds = new Set(storyArc.recurringJokes.map((joke) => joke.id));

  addDuplicateErrors(
    errors,
    `recurring joke in story arc '${storyArc.id}'`,
    storyArc.recurringJokes.map((joke) => joke.id),
  );
  addDuplicateErrors(
    errors,
    `stake in story arc '${storyArc.id}'`,
    storyArc.stakes.map((stake) => stake.id),
  );
  addDuplicateErrors(
    errors,
    `memorable NPC in story arc '${storyArc.id}'`,
    storyArc.memorableNpcs.map((npc) => npc.interactableId),
  );

  for (const questId of storyArc.questIds) {
    if (!questIds.has(questId)) {
      errors.push(
        `Story arc '${storyArc.id}' references missing quest '${questId}'.`,
      );
    }
  }

  validateDialogueReferences(
    `Story arc '${storyArc.id}'`,
    storyArc.dialogueBeatIds,
    dialogueIds,
    errors,
  );

  for (const joke of storyArc.recurringJokes) {
    validateDialogueReferences(
      `Story arc '${storyArc.id}' recurring joke '${joke.id}'`,
      joke.dialogueIds,
      dialogueIds,
      errors,
    );
  }

  for (const stake of storyArc.stakes) {
    validateDialogueReferences(
      `Story arc '${storyArc.id}' stake '${stake.id}'`,
      stake.dialogueIds,
      dialogueIds,
      errors,
    );
  }

  for (const npc of storyArc.memorableNpcs) {
    if (!interactableIds.has(npc.interactableId)) {
      errors.push(
        `Story arc '${storyArc.id}' references missing NPC '${npc.interactableId}'.`,
      );
    }

    for (const jokeId of npc.recurringJokeIds) {
      if (!jokeIds.has(jokeId)) {
        errors.push(
          `Story arc '${storyArc.id}' NPC '${npc.interactableId}' references missing joke '${jokeId}'.`,
        );
      }
    }

    validateDialogueReferences(
      `Story arc '${storyArc.id}' NPC '${npc.interactableId}'`,
      npc.dialogueIds,
      dialogueIds,
      errors,
    );
  }
}

function validateDialogueMapReferences(
  label: string,
  dialogueByStatus: QuestStatusStringMap | undefined,
  dialogueIds: ReadonlySet<string>,
  errors: string[],
): void {
  if (!dialogueByStatus) {
    return;
  }

  validateDialogueReferences(
    label,
    Object.values(dialogueByStatus).filter(
      (dialogueId): dialogueId is string => Boolean(dialogueId),
    ),
    dialogueIds,
    errors,
  );
}

function validateDialogueReferences(
  label: string,
  referencedDialogueIds: readonly string[],
  dialogueIds: ReadonlySet<string>,
  errors: string[],
): void {
  for (const dialogueId of referencedDialogueIds) {
    if (!dialogueIds.has(dialogueId)) {
      errors.push(`${label} references missing dialogue '${dialogueId}'.`);
    }
  }
}

function addDuplicateErrors(
  errors: string[],
  label: string,
  ids: readonly string[],
): void {
  const seen = new Set<string>();

  for (const id of ids) {
    if (seen.has(id)) {
      errors.push(`Duplicate ${label} id '${id}'.`);
    }

    seen.add(id);
  }
}

function findRequired<T extends { readonly id: string }>(
  values: readonly T[],
  id: string,
  message: string,
): T {
  const value = values.find((candidate) => candidate.id === id);

  if (!value) {
    throw new Error(message);
  }

  return value;
}
