import {
  getCrumbCourierQuest,
  getFirstPlayableSpawn,
  getFirstPlayableZone,
  loadFirstPlayableContent,
  resolveZoneExit,
  validateContentPack,
  type ContentPackZoneExit,
  type ContentPackData,
  type CrumbCourierQuestDefinition,
  type DialogueLine,
  type FacingDirection,
  type FirstPlayableContent,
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
  ContentPackZoneExit,
  CrumbCourierQuestDefinition,
  DialogueLine,
  FacingDirection,
  FirstPlayableContent,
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
  getFirstPlayableSpawn,
  getFirstPlayableZone,
  loadFirstPlayableContent,
  resolveZoneExit,
  validateContentPack,
};
