import {
  getCrumbCourierQuest,
  loadFirstPlayableContent,
  validateContentPack,
  type ContentPackData,
  type CrumbCourierQuestDefinition,
  type DialogueLine,
  type FacingDirection,
  type FirstPlayableContent,
  type RectSpec,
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
  RectSpec,
  StreetInteractable,
  WorldPoint,
};

export const firstPlayableContent = loadFirstPlayableContent(firstPlayablePack);
export const crumbCourierQuestContent = getCrumbCourierQuest(firstPlayablePack);

export { firstPlayablePack, loadFirstPlayableContent, validateContentPack };
