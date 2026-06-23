import type { CrumbCourierQuestStatus } from '../game/questState';
import type {
  GenericQuestCondition,
  GenericQuestDefinition,
  GenericQuestEffect,
  GenericQuestObjectiveDefinition as GenericRuntimeQuestObjectiveDefinition,
  GenericQuestValue,
} from '../game/genericQuestRuntime';
import {
  CRUMB_COURIER_QUEST_ID,
  TERRACE_QUEST_ID,
  TERRACE_QUEST_STATUSES,
  TERRACE_REWARD_ID,
  TERRACE_ROUTE_OPEN_FLAG_ID,
  TERRACE_SCORE_ID,
  TERRACE_STRIKE_STEWARD_ID,
  TERRACE_TABLE_TWELVE_STAND_ID,
  TERRACE_UMBRELLA_COVER_ID,
  type CrumbCourierProgressTagId,
  type CrumbCourierQuestId,
  type CrumbCourierRewardId,
  type TerraceQuestStatus,
} from './firstPlayableIds';

export type FacingDirection = 'north' | 'east' | 'south' | 'west';
export type InteractionKind = 'npc' | 'pickup' | 'flavor';
export type QuestStatusStringMap = Readonly<Record<string, string>>;
export const ambientActorAnimationIds = [
    'idle',
    'walk',
    'peck',
    'flutter',
] as const;
export type AmbientActorAnimationId =
    (typeof ambientActorAnimationIds)[number];
export type ZoneKind =
  | 'city'
  | 'metro'
  | 'restaurant'
  | 'nature'
  | 'interior'
  | 'custom';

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
  readonly zoneId: string;
  readonly position: WorldPoint;
  readonly radius: number;
  readonly questId?: string;
  readonly questEventByStatus?: QuestStatusStringMap;
  readonly promptByStatus?: QuestStatusStringMap;
  readonly dialogueByStatus?: QuestStatusStringMap;
}

export interface AmbientActorDefinition {
    readonly id: string;
    readonly zoneId: string;
    readonly position: WorldPoint;
    readonly animationId: AmbientActorAnimationId;
    readonly depthY?: number;
}

export interface DialogueLine {
  readonly speaker: string;
  readonly text: string;
}

export interface QuestObjectiveDefinition {
  readonly status: CrumbCourierQuestStatus;
  readonly text: string;
}

export interface GenericQuestStatusObjectiveDefinition {
  readonly status: string;
  readonly text: string;
}

export type GenericAuthoredQuestObjectiveKind =
  | 'interact'
  | 'collect'
  | 'deliver'
  | 'reach-zone'
  | 'use-item'
  | 'custom';

export interface GenericAuthoredQuestObjectiveDefinition
  extends GenericRuntimeQuestObjectiveDefinition {
  readonly kind: GenericAuthoredQuestObjectiveKind;
  readonly text: string;
  readonly targetId?: string;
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

export type GenericQuestRewardKind =
  | 'item'
  | 'equipment'
  | 'appearance-option'
  | 'currency'
  | 'flag'
  | 'route'
  | 'world_state'
  | 'custom';

export interface GenericQuestRewardDefinition {
  readonly id: string;
  readonly kind: GenericQuestRewardKind;
  readonly name: string;
  readonly effectIds?: readonly string[];
  readonly params?: Readonly<Record<string, GenericQuestValue>>;
}

export type AuthoredQuestRewardDefinition =
  | QuestRewardDefinition
  | GenericQuestRewardDefinition;

export interface QuestStoryBeatDefinition {
  readonly id: string;
  readonly status: string;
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

export interface GenericAuthoredQuestDefinition
  extends Omit<GenericQuestDefinition, 'objectives'> {
  readonly kind: 'generic';
  readonly title: string;
  readonly premise: string;
  readonly storyArcId?: string;
  readonly prerequisiteQuestIds?: readonly string[];
  readonly actors: Readonly<Record<string, string>>;
  readonly statusObjectives: readonly GenericQuestStatusObjectiveDefinition[];
  readonly objectives: readonly GenericAuthoredQuestObjectiveDefinition[];
  readonly storyBeats?: readonly QuestStoryBeatDefinition[];
  readonly dialogue: Readonly<Record<string, QuestDialogueDefinition>>;
  readonly rewards: readonly GenericQuestRewardDefinition[];
}

export type AuthoredQuestDefinition =
  | CrumbCourierQuestDefinition
  | GenericAuthoredQuestDefinition;

export interface RecurringJokeDefinition {
  readonly id: string;
  readonly setup: string;
  readonly payoff: string;
  readonly dialogueIds: readonly string[];
}

export interface StoryStakeDefinition {
  readonly id: string;
  readonly status: string;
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

export interface ContentPackZoneExit {
  readonly id: string;
  readonly label: string;
  readonly position: WorldPoint;
  readonly radius: number;
  readonly targetZoneId: string;
  readonly targetSpawnPointId: string;
}

export interface ContentPackZone {
  readonly id: string;
  readonly title: string;
  readonly kind: ZoneKind;
  readonly size: {
    readonly width: number;
    readonly height: number;
  };
  readonly spawnPoints: readonly ContentPackSpawnPoint[];
  readonly exits: readonly ContentPackZoneExit[];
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
  readonly ambientActors?: readonly AmbientActorDefinition[];
  readonly quests: readonly AuthoredQuestDefinition[];
  readonly dialogue: Readonly<Record<string, readonly DialogueLine[]>>;
  readonly storyArcs?: readonly StoryArcDefinition[];
}

export interface FirstPlayableContent {
  readonly packId: string;
  readonly packVersion: string;
  readonly startZoneId: string;
  readonly startSpawnPointId: string;
  readonly zone: FirstPlayableZone;
  readonly zones: readonly FirstPlayableZone[];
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
  readonly terraceQuest: FirstPlayableTerraceQuestContent;
  readonly genericQuests: readonly GenericAuthoredQuestDefinition[];
  readonly objectives: Readonly<Record<CrumbCourierQuestStatus, string>>;
  readonly blockers: readonly RectSpec[];
  readonly decorativeRects: readonly RectSpec[];
  readonly ambientActors: readonly AmbientActorDefinition[];
  readonly interactables: readonly StreetInteractable[];
  readonly dialogue: Readonly<Record<string, readonly DialogueLine[]>>;
  readonly storyArcs: readonly StoryArcDefinition[];
}

export interface FirstPlayableTerraceQuestContent {
  readonly id: typeof TERRACE_QUEST_ID;
  readonly title: string;
  readonly premise: string;
  readonly statuses: readonly TerraceQuestStatus[];
  readonly actors: {
    readonly stampedScore: typeof TERRACE_SCORE_ID;
    readonly tableTwelveStand: typeof TERRACE_TABLE_TWELVE_STAND_ID;
    readonly umbrellaCover: typeof TERRACE_UMBRELLA_COVER_ID;
    readonly strikeSteward: typeof TERRACE_STRIKE_STEWARD_ID;
  };
  readonly reward: {
    readonly id: typeof TERRACE_REWARD_ID;
    readonly name: string;
    readonly worldFlagId: typeof TERRACE_ROUTE_OPEN_FLAG_ID;
  };
  readonly objectives: Readonly<Record<TerraceQuestStatus, string>>;
  readonly definition: GenericAuthoredQuestDefinition;
}

export interface FirstPlayableZone {
  readonly id: string;
  readonly displayName: string;
  readonly kind: ZoneKind;
  readonly width: number;
  readonly height: number;
  readonly spawnPoints: readonly ContentPackSpawnPoint[];
  readonly exits: readonly ContentPackZoneExit[];
  readonly blockers: readonly RectSpec[];
  readonly decorativeRects: readonly RectSpec[];
}

export interface ZoneExitResolution {
  readonly exit: ContentPackZoneExit;
  readonly targetZone: FirstPlayableZone;
  readonly targetSpawn: ContentPackSpawnPoint;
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
  const zoneById = new Map(pack.zones.map((zone) => [zone.id, zone]));
  const questIds = new Set<string>(pack.quests.map((quest) => quest.id));
  const interactableIds = new Set(
    pack.interactables.map((interactable) => interactable.id),
  );
  const ambientActors = pack.ambientActors ?? [];
  const questObjectiveIds = new Map(
    pack.quests.map((quest) => [
      quest.id,
      new Set(quest.objectives.map(getQuestObjectiveId)),
    ]),
  );
  const questRewardIds = new Map(
    pack.quests.map((quest) => [
      quest.id,
      new Set(quest.rewards.map((reward) => reward.id)),
    ]),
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
  addDuplicateErrors(
    errors,
    'ambient actor',
    ambientActors.map((actor) => actor.id),
  );

  for (const zone of pack.zones) {
    validateZone(zone, pack.zones, zoneIds, errors);
  }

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
    if (!zoneIds.has(interactable.zoneId)) {
      errors.push(
        `Interactable '${interactable.id}' references missing zone '${interactable.zoneId}'.`,
      );
    }

    if (interactable.radius <= 0) {
      errors.push(`Interactable '${interactable.id}' must have a positive radius.`);
    }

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
  const terraceQuest = pack.quests.find((quest) => quest.id === TERRACE_QUEST_ID);

  if (!crumbCourier) {
    errors.push(`Missing required quest '${CRUMB_COURIER_QUEST_ID}'.`);
  } else if (isCrumbCourierQuestDefinition(crumbCourier)) {
    validateCrumbCourierQuest(
      crumbCourier,
      interactableIds,
      dialogueIds,
      storyArcIds,
      storyStakeIds,
      errors,
    );
  } else {
    errors.push(`Quest '${CRUMB_COURIER_QUEST_ID}' must use the Crumb Courier quest shape.`);
  }

  if (!terraceQuest) {
    errors.push(`Missing required quest '${TERRACE_QUEST_ID}'.`);
  } else if (!isGenericAuthoredQuestDefinition(terraceQuest)) {
    errors.push(
      `Quest '${TERRACE_QUEST_ID}' must use the generic authored quest shape.`,
    );
  }

  for (const quest of pack.quests) {
    if (isGenericAuthoredQuestDefinition(quest)) {
      validateGenericAuthoredQuest(
        quest,
        questIds,
        questObjectiveIds,
        questRewardIds,
        zoneIds,
        interactableIds,
        dialogueIds,
        storyArcIds,
        storyStakeIds,
        errors,
      );
    }
  }

  validateAmbientActors(ambientActors, zoneById, interactableIds, errors);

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
  const terraceQuest = getTerraceQuest(pack);
  const genericQuests = pack.quests.filter(isGenericAuthoredQuestDefinition);
  const completionReward = quest.rewards[0];
  const terraceReward = getRequiredTerraceReward(terraceQuest);

  const zones = pack.zones.map(toFirstPlayableZone);

  return {
    packId: pack.id,
    packVersion: pack.version,
    startZoneId: pack.start.zoneId,
    startSpawnPointId: pack.start.spawnPointId,
    zone: toFirstPlayableZone(zone),
    zones,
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
    terraceQuest: {
      id: TERRACE_QUEST_ID,
      title: terraceQuest.title,
      premise: terraceQuest.premise,
      statuses: TERRACE_QUEST_STATUSES,
      actors: {
        stampedScore: TERRACE_SCORE_ID,
        tableTwelveStand: TERRACE_TABLE_TWELVE_STAND_ID,
        umbrellaCover: TERRACE_UMBRELLA_COVER_ID,
        strikeSteward: TERRACE_STRIKE_STEWARD_ID,
      },
      reward: {
        id: TERRACE_REWARD_ID,
        name: terraceReward.name,
        worldFlagId: TERRACE_ROUTE_OPEN_FLAG_ID,
      },
      objectives: Object.fromEntries(
        terraceQuest.statusObjectives.map((objective) => [
          objective.status,
          objective.text,
        ]),
      ) as Record<TerraceQuestStatus, string>,
      definition: terraceQuest,
    },
    genericQuests,
    objectives: Object.fromEntries(
      quest.objectives.map((objective) => [objective.status, objective.text]),
    ) as Record<CrumbCourierQuestStatus, string>,
    blockers: zone.blockers,
    decorativeRects: zone.decorativeRects,
    ambientActors: pack.ambientActors ?? [],
    interactables: pack.interactables,
    dialogue: pack.dialogue,
    storyArcs: pack.storyArcs ?? [],
  };
}

export function getFirstPlayableZone(
  content: FirstPlayableContent,
  zoneId: string,
): FirstPlayableZone {
  return findRequired(
    content.zones,
    zoneId,
    `Missing first playable zone '${zoneId}'.`,
  );
}

export function getFirstPlayableSpawn(
  zone: FirstPlayableZone,
  spawnPointId: string,
): ContentPackSpawnPoint {
  return findRequired(
    zone.spawnPoints,
    spawnPointId,
    `Missing spawn '${spawnPointId}' in '${zone.id}'.`,
  );
}

export function resolveZoneExit(
  content: FirstPlayableContent,
  zoneId: string,
  exitId: string,
): ZoneExitResolution {
  const zone = getFirstPlayableZone(content, zoneId);
  const exit = findRequired(
    zone.exits,
    exitId,
    `Missing exit '${exitId}' in '${zoneId}'.`,
  );
  const targetZone = getFirstPlayableZone(content, exit.targetZoneId);
  const targetSpawn = getFirstPlayableSpawn(
    targetZone,
    exit.targetSpawnPointId,
  );

  return {
    exit,
    targetZone,
    targetSpawn,
  };
}

export function getCrumbCourierQuest(
  pack: ContentPackData,
): CrumbCourierQuestDefinition {
  const quest = findRequired(
    pack.quests,
    CRUMB_COURIER_QUEST_ID,
    `Missing required quest '${CRUMB_COURIER_QUEST_ID}'.`,
  );

  if (!isCrumbCourierQuestDefinition(quest)) {
    throw new Error(
      `Quest '${CRUMB_COURIER_QUEST_ID}' must use the Crumb Courier quest shape.`,
    );
  }

  return quest;
}

export function getTerraceQuest(
  pack: ContentPackData,
): GenericAuthoredQuestDefinition {
  const quest = findRequired(
    pack.quests,
    TERRACE_QUEST_ID,
    `Missing required quest '${TERRACE_QUEST_ID}'.`,
  );

  if (!isGenericAuthoredQuestDefinition(quest)) {
    throw new Error(
      `Quest '${TERRACE_QUEST_ID}' must use the generic authored quest shape.`,
    );
  }

  return quest;
}

function validateZone(
  zone: ContentPackZone,
  zones: readonly ContentPackZone[],
  zoneIds: ReadonlySet<string>,
  errors: string[],
): void {
  if (zone.size.width <= 0 || zone.size.height <= 0) {
    errors.push(`Zone '${zone.id}' must have a positive size.`);
  }

  addDuplicateErrors(
    errors,
    `spawn id in zone '${zone.id}'`,
    zone.spawnPoints.map((spawn) => spawn.id),
  );
  addDuplicateErrors(
    errors,
    `exit id in zone '${zone.id}'`,
    zone.exits.map((exit) => exit.id),
  );

  for (const exit of zone.exits) {
    if (exit.radius <= 0) {
      errors.push(`Exit '${zone.id}.${exit.id}' must have a positive radius.`);
    }

    if (!zoneIds.has(exit.targetZoneId)) {
      errors.push(
        `Exit '${zone.id}.${exit.id}' references missing zone '${exit.targetZoneId}'.`,
      );
      continue;
    }

    const targetZone = zones.find(
      (candidate) => candidate.id === exit.targetZoneId,
    );
    if (
      targetZone &&
      !targetZone.spawnPoints.some(
        (spawn) => spawn.id === exit.targetSpawnPointId,
      )
    ) {
      errors.push(
        `Exit '${zone.id}.${exit.id}' references missing spawn '${exit.targetSpawnPointId}' in '${exit.targetZoneId}'.`,
      );
    }
  }

  validateRects(zone.id, 'blocker', zone.blockers, errors);
  validateRects(zone.id, 'decorative rect', zone.decorativeRects, errors);
}

const ambientActorAnimationIdSet = new Set<string>(ambientActorAnimationIds);
const contentIdPattern = /^[a-z][a-z0-9_]*$/;

function validateAmbientActors(
    ambientActors: readonly AmbientActorDefinition[],
    zoneById: ReadonlyMap<string, ContentPackZone>,
    interactableIds: ReadonlySet<string>,
    errors: string[],
): void {
    for (const actor of ambientActors) {
        if (!contentIdPattern.test(actor.id)) {
            errors.push(
                `Ambient actor id '${actor.id}' must use lower snake case.`,
            );
        }

        if (interactableIds.has(actor.id)) {
            errors.push(
                `Ambient actor '${actor.id}' conflicts with an interactable id.`,
            );
        }

        const zone = zoneById.get(actor.zoneId);
        if (!zone) {
            errors.push(
                `Ambient actor '${actor.id}' references missing zone '${actor.zoneId}'.`,
            );
        }

        if (!ambientActorAnimationIdSet.has(actor.animationId)) {
            errors.push(
                `Ambient actor '${actor.id}' uses unknown animation '${actor.animationId}'.`,
            );
        }

        const x = actor.position?.x;
        const y = actor.position?.y;
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
            errors.push(
                `Ambient actor '${actor.id}' must have a finite position.`,
            );
        } else if (zone && !isPointInsideZone(actor.position, zone)) {
            errors.push(
                `Ambient actor '${actor.id}' position (${x}, ${y}) must be inside zone '${zone.id}'.`,
            );
        }

        if (
            actor.depthY !== undefined &&
            !Number.isFinite(actor.depthY)
        ) {
            errors.push(
                `Ambient actor '${actor.id}' must have a finite depthY.`,
            );
        }
    }
}

function isPointInsideZone(
    point: WorldPoint,
    zone: ContentPackZone,
): boolean {
    return (
        point.x >= 0 &&
        point.x <= zone.size.width &&
        point.y >= 0 &&
        point.y <= zone.size.height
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

function validateGenericAuthoredQuest(
  quest: GenericAuthoredQuestDefinition,
  questIds: ReadonlySet<string>,
  questObjectiveIds: ReadonlyMap<string, ReadonlySet<string>>,
  questRewardIds: ReadonlyMap<string, ReadonlySet<string>>,
  zoneIds: ReadonlySet<string>,
  interactableIds: ReadonlySet<string>,
  dialogueIds: ReadonlySet<string>,
  storyArcIds: ReadonlySet<string>,
  storyStakeIds: ReadonlySet<string>,
  errors: string[],
): void {
  addDuplicateErrors(
    errors,
    `objective in quest '${quest.id}'`,
    quest.objectives.map((objective) => objective.id),
  );
  addDuplicateErrors(
    errors,
    `transition in quest '${quest.id}'`,
    quest.transitions.map((transition) => transition.id),
  );
  addDuplicateErrors(
    errors,
    `reward in quest '${quest.id}'`,
    quest.rewards.map((reward) => reward.id),
  );
  addDuplicateErrors(
    errors,
    `status objective in quest '${quest.id}'`,
    quest.statusObjectives.map((objective) => objective.status),
  );

  if (quest.rewards.length === 0) {
    errors.push(`Quest '${quest.id}' must define at least one reward.`);
  }

  validateGenericQuestStatusObjectives(quest, errors);

  if (quest.storyArcId && !storyArcIds.has(quest.storyArcId)) {
    errors.push(
      `Quest '${quest.id}' references missing story arc '${quest.storyArcId}'.`,
    );
  }

  for (const prerequisiteQuestId of quest.prerequisiteQuestIds ?? []) {
    if (!questIds.has(prerequisiteQuestId)) {
      errors.push(
        `Quest '${quest.id}' references missing prerequisite quest '${prerequisiteQuestId}'.`,
      );
    }
  }

  for (const [actorRole, actorId] of Object.entries(quest.actors)) {
    if (!interactableIds.has(actorId)) {
      errors.push(
        `Quest '${quest.id}' actor '${actorRole}' references missing interactable '${actorId}'.`,
      );
    }
  }

  for (const objective of quest.objectives) {
    validateGenericQuestObjective(
      quest.id,
      objective,
      zoneIds,
      interactableIds,
      errors,
    );
  }

  for (const [dialogueId, dialogue] of Object.entries(quest.dialogue)) {
    if (!interactableIds.has(dialogue.speakerId)) {
      errors.push(
        `Quest '${quest.id}' dialogue '${dialogueId}' references missing speaker '${dialogue.speakerId}'.`,
      );
    }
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

  for (const transition of quest.transitions) {
    for (const condition of transition.conditions ?? []) {
      validateGenericQuestCondition(
        quest.id,
        transition.id,
        condition,
        questIds,
        questObjectiveIds,
        questRewardIds,
        errors,
      );
    }

    for (const effect of transition.effects ?? []) {
      validateGenericQuestEffect(
        quest.id,
        transition.id,
        effect,
        questIds,
        questObjectiveIds,
        questRewardIds,
        errors,
      );
    }
  }

  if (quest.id === TERRACE_QUEST_ID) {
    validateTerraceQuestContract(quest, errors);
  }
}

function validateGenericQuestStatusObjectives(
  quest: GenericAuthoredQuestDefinition,
  errors: string[],
): void {
  const statusObjectiveIds = new Set(
    quest.statusObjectives.map((objective) => objective.status),
  );
  const referencedStatuses = new Set<string>();

  if (quest.initialStatus) {
    referencedStatuses.add(quest.initialStatus);
  }

  for (const transition of quest.transitions) {
    for (const status of getStatusMatcherValues(transition.fromStatus)) {
      referencedStatuses.add(status);
    }

    if (transition.toStatus) {
      referencedStatuses.add(transition.toStatus);
    }
  }

  for (const status of referencedStatuses) {
    if (!statusObjectiveIds.has(status)) {
      errors.push(`Quest '${quest.id}' is missing status objective '${status}'.`);
    }
  }
}

function validateTerraceQuestContract(
  quest: GenericAuthoredQuestDefinition,
  errors: string[],
): void {
  const statusObjectiveIds = new Set(
    quest.statusObjectives.map((objective) => objective.status),
  );

  for (const status of TERRACE_QUEST_STATUSES) {
    if (!statusObjectiveIds.has(status)) {
      errors.push(
        `Quest '${quest.id}' is missing terrace status objective '${status}'.`,
      );
    }
  }

  if (quest.initialStatus !== 'locked') {
    errors.push(`Quest '${quest.id}' must start with status 'locked'.`);
  }

  validateTerraceActor(
    quest,
    'stampedScore',
    TERRACE_SCORE_ID,
    errors,
  );
  validateTerraceActor(
    quest,
    'tableTwelveStand',
    TERRACE_TABLE_TWELVE_STAND_ID,
    errors,
  );
  validateTerraceActor(
    quest,
    'umbrellaCover',
    TERRACE_UMBRELLA_COVER_ID,
    errors,
  );
  validateTerraceActor(
    quest,
    'strikeSteward',
    TERRACE_STRIKE_STEWARD_ID,
    errors,
  );

  const terraceReward = quest.rewards.find(
    (reward) => reward.id === TERRACE_REWARD_ID,
  );
  if (!terraceReward) {
    errors.push(`Quest '${quest.id}' is missing reward '${TERRACE_REWARD_ID}'.`);
  } else if (
    !terraceReward.effectIds?.includes(TERRACE_ROUTE_OPEN_FLAG_ID) &&
    terraceReward.params?.worldFlagId !== TERRACE_ROUTE_OPEN_FLAG_ID
  ) {
    errors.push(
      `Quest '${quest.id}' reward '${TERRACE_REWARD_ID}' must reference world flag '${TERRACE_ROUTE_OPEN_FLAG_ID}'.`,
    );
  }

  const effects = quest.transitions.flatMap(
    (transition) => transition.effects ?? [],
  );
  const opensTerraceRoute = effects.some(
    (effect) =>
      (effect.type === 'set_runtime_flag' &&
        effect.flagId === TERRACE_ROUTE_OPEN_FLAG_ID &&
        effect.value) ||
      (effect.type === 'emit_content_effect' &&
        effect.contentEffect.type === 'set-flag' &&
        effect.contentEffect.id === TERRACE_ROUTE_OPEN_FLAG_ID),
  );

  if (!opensTerraceRoute) {
    errors.push(
      `Quest '${quest.id}' must set world flag '${TERRACE_ROUTE_OPEN_FLAG_ID}'.`,
    );
  }
}

function validateTerraceActor(
  quest: GenericAuthoredQuestDefinition,
  actorRole: string,
  expectedActorId: string,
  errors: string[],
): void {
  if (quest.actors[actorRole] !== expectedActorId) {
    errors.push(
      `Quest '${quest.id}' actor '${actorRole}' must reference '${expectedActorId}'.`,
    );
  }
}

function validateGenericQuestObjective(
  questId: string,
  objective: GenericAuthoredQuestObjectiveDefinition,
  zoneIds: ReadonlySet<string>,
  interactableIds: ReadonlySet<string>,
  errors: string[],
): void {
  if (objective.targetCount !== undefined && objective.targetCount <= 0) {
    errors.push(
      `Quest '${questId}' objective '${objective.id}' must have a positive target count.`,
    );
  }

  if (!objective.targetId) {
    return;
  }

  if (objective.kind === 'reach-zone') {
    if (!zoneIds.has(objective.targetId)) {
      errors.push(
        `Quest '${questId}' objective '${objective.id}' references missing zone '${objective.targetId}'.`,
      );
    }

    return;
  }

  if (!interactableIds.has(objective.targetId)) {
    errors.push(
      `Quest '${questId}' objective '${objective.id}' references missing interactable '${objective.targetId}'.`,
    );
  }
}

function validateGenericQuestCondition(
  currentQuestId: string,
  transitionId: string,
  condition: GenericQuestCondition,
  questIds: ReadonlySet<string>,
  questObjectiveIds: ReadonlyMap<string, ReadonlySet<string>>,
  questRewardIds: ReadonlyMap<string, ReadonlySet<string>>,
  errors: string[],
): void {
  const explicitQuestId =
    'questId' in condition ? condition.questId : undefined;
  const targetQuestId = explicitQuestId ?? currentQuestId;

  if (explicitQuestId && !questIds.has(explicitQuestId)) {
    errors.push(
      `Quest '${currentQuestId}' transition '${transitionId}' condition references missing quest '${explicitQuestId}'.`,
    );
    return;
  }

  if (
    condition.type === 'objective_status' ||
    condition.type === 'objective_progress_at_least'
  ) {
    validateQuestObjectiveReference(
      currentQuestId,
      transitionId,
      targetQuestId,
      condition.objectiveId,
      questObjectiveIds,
      'condition references missing objective',
      errors,
    );
    return;
  }

  if (condition.type === 'reward_granted') {
    validateQuestRewardReference(
      currentQuestId,
      transitionId,
      targetQuestId,
      condition.rewardId,
      questRewardIds,
      'condition references missing reward',
      errors,
    );
  }
}

function validateGenericQuestEffect(
  currentQuestId: string,
  transitionId: string,
  effect: GenericQuestEffect,
  questIds: ReadonlySet<string>,
  questObjectiveIds: ReadonlyMap<string, ReadonlySet<string>>,
  questRewardIds: ReadonlyMap<string, ReadonlySet<string>>,
  errors: string[],
): void {
  const explicitQuestId = 'questId' in effect ? effect.questId : undefined;
  const targetQuestId = explicitQuestId ?? currentQuestId;

  if (explicitQuestId && !questIds.has(explicitQuestId)) {
    errors.push(
      `Quest '${currentQuestId}' transition '${transitionId}' effect references missing quest '${explicitQuestId}'.`,
    );
    return;
  }

  if (
    effect.type === 'set_objective_status' ||
    effect.type === 'advance_objective'
  ) {
    validateQuestObjectiveReference(
      currentQuestId,
      transitionId,
      targetQuestId,
      effect.objectiveId,
      questObjectiveIds,
      'effect references missing objective',
      errors,
    );
    return;
  }

  if (effect.type === 'grant_reward') {
    validateQuestRewardReference(
      currentQuestId,
      transitionId,
      targetQuestId,
      effect.rewardId,
      questRewardIds,
      'grants missing reward',
      errors,
    );
    return;
  }

  if (effect.type === 'emit_content_effect') {
    validateGenericContentEffect(
      currentQuestId,
      transitionId,
      effect.contentEffect.type,
      effect.contentEffect.id,
      questIds,
      errors,
    );
  }
}

function validateGenericContentEffect(
  questId: string,
  transitionId: string,
  effectType: string,
  effectId: string | undefined,
  questIds: ReadonlySet<string>,
  errors: string[],
): void {
  if (!effectId) {
    errors.push(
      `Quest '${questId}' transition '${transitionId}' emits '${effectType}' effect without an id.`,
    );
    return;
  }

  if (
    (effectType === 'start-quest' || effectType === 'complete-quest') &&
    !questIds.has(effectId)
  ) {
    errors.push(
      `Quest '${questId}' transition '${transitionId}' emits '${effectType}' effect for missing quest '${effectId}'.`,
    );
  }
}

function validateQuestObjectiveReference(
  currentQuestId: string,
  transitionId: string,
  targetQuestId: string,
  objectiveId: string,
  questObjectiveIds: ReadonlyMap<string, ReadonlySet<string>>,
  message: string,
  errors: string[],
): void {
  if (!questObjectiveIds.get(targetQuestId)?.has(objectiveId)) {
    errors.push(
      `Quest '${currentQuestId}' transition '${transitionId}' ${message} '${objectiveId}' for quest '${targetQuestId}'.`,
    );
  }
}

function validateQuestRewardReference(
  currentQuestId: string,
  transitionId: string,
  targetQuestId: string,
  rewardId: string,
  questRewardIds: ReadonlyMap<string, ReadonlySet<string>>,
  message: string,
  errors: string[],
): void {
  if (!questRewardIds.get(targetQuestId)?.has(rewardId)) {
    errors.push(
      `Quest '${currentQuestId}' transition '${transitionId}' ${message} '${rewardId}' for quest '${targetQuestId}'.`,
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

function validateRects(
  zoneId: string,
  label: string,
  rects: readonly RectSpec[],
  errors: string[],
): void {
  addDuplicateErrors(
    errors,
    `${label} id in zone '${zoneId}'`,
    rects.map((rect) => rect.id),
  );

  for (const rect of rects) {
    if (rect.width <= 0 || rect.height <= 0) {
      errors.push(`Zone '${zoneId}' ${label} '${rect.id}' must have a positive size.`);
    }
  }
}

function toFirstPlayableZone(zone: ContentPackZone): FirstPlayableZone {
  return {
    id: zone.id,
    displayName: zone.title,
    kind: zone.kind,
    width: zone.size.width,
    height: zone.size.height,
    spawnPoints: zone.spawnPoints,
    exits: zone.exits,
    blockers: zone.blockers,
    decorativeRects: zone.decorativeRects,
  };
}

function getRequiredTerraceReward(
  quest: GenericAuthoredQuestDefinition,
): GenericQuestRewardDefinition {
  return findRequired(
    quest.rewards,
    TERRACE_REWARD_ID,
    `Missing required reward '${TERRACE_REWARD_ID}' in '${TERRACE_QUEST_ID}'.`,
  );
}

function getQuestObjectiveId(
  objective: QuestObjectiveDefinition | GenericAuthoredQuestObjectiveDefinition,
): string {
  return 'id' in objective ? objective.id : objective.status;
}

function getStatusMatcherValues(
  matcher: string | readonly string[] | undefined,
): readonly string[] {
  if (!matcher) {
    return [];
  }

  return typeof matcher === 'string' ? [matcher] : matcher;
}

function isCrumbCourierQuestDefinition(
  quest: AuthoredQuestDefinition,
): quest is CrumbCourierQuestDefinition {
  return quest.id === CRUMB_COURIER_QUEST_ID && !('kind' in quest);
}

function isGenericAuthoredQuestDefinition(
  quest: AuthoredQuestDefinition,
): quest is GenericAuthoredQuestDefinition {
  return 'kind' in quest && quest.kind === 'generic';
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
