import {
  getCrumbCourierQuest,
  loadFirstPlayableContent,
  validateContentPack,
  type ContentPackData,
  type CrumbCourierQuestDefinition,
  type DialogueLine,
  type FacingDirection,
  type FirstPlayableContent,
  type QuestStatusStringMap,
  type RectSpec,
  type StoryArcDefinition,
  type StreetInteractable,
  type WorldPoint,
} from './contentPack';
import { firstPlayablePack } from './packs/firstPlayablePack';

export type {
  ContentPackData,
  CrumbCourierQuestDefinition,
  DialogueLine,
  FacingDirection,
  FirstPlayableContent,
  QuestStatusStringMap,
  RectSpec,
  StoryArcDefinition,
  StreetInteractable,
  WorldPoint,
};

export const firstPlayableContent = loadFirstPlayableContent(firstPlayablePack);
export const crumbCourierQuestContent = getCrumbCourierQuest(firstPlayablePack);

export { firstPlayablePack, loadFirstPlayableContent, validateContentPack };
