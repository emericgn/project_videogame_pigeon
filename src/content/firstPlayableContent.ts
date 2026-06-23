import {
  getCrumbCourierQuest,
  getFirstPlayableSpawn,
  getFirstPlayableZone,
  getTerraceQuest,
  loadFirstPlayableContent,
  resolveZoneExit,
  validateContentPack,
  type AmbientActorDefinition,
  type ContentPackZoneExit,
  type ContentPackData,
  type CrumbCourierQuestDefinition,
  type DialogueLine,
  type FacingDirection,
  type FirstPlayableContent,
  type FirstPlayableTerraceQuestContent,
  type GenericAuthoredQuestDefinition,
  type QuestStatusStringMap,
  type FirstPlayableZone,
  type RectSpec,
  type StoryArcDefinition,
  type StreetInteractable,
  type WorldPoint,
  type ZoneExitResolution,
  type ZoneKind,
} from './contentPack';
import { firstPlayablePack } from './packs/firstPlayablePack';

export type {
  ContentPackData,
  AmbientActorDefinition,
  ContentPackZoneExit,
  CrumbCourierQuestDefinition,
  DialogueLine,
  FacingDirection,
  FirstPlayableContent,
  FirstPlayableTerraceQuestContent,
  GenericAuthoredQuestDefinition,
  QuestStatusStringMap,
  FirstPlayableZone,
  RectSpec,
  StoryArcDefinition,
  StreetInteractable,
  WorldPoint,
  ZoneExitResolution,
  ZoneKind,
};

export const firstPlayableContent = loadFirstPlayableContent(firstPlayablePack);
export const crumbCourierQuestContent = getCrumbCourierQuest(firstPlayablePack);

export {
  firstPlayablePack,
  getTerraceQuest,
  getFirstPlayableSpawn,
  getFirstPlayableZone,
  loadFirstPlayableContent,
  resolveZoneExit,
  validateContentPack,
};
