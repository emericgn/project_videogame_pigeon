import type {
  AmbientActorDefinition,
  ContentPackZone,
  DialogueLine,
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../contentPack';
import { boisDeVincennesFreePartySlice } from './bois_de_vincennes_free_party';
import { cafeMaraisGalleryGazeSlice } from './cafe_marais_gallery_gaze';
import { catacombesBassBelowSlice } from './catacombes_bass_below';
import { ratpControllerCheckpointSlice } from './ratp_controller_checkpoint';
import { republiquePresidentStrikeSlice } from './republique_president_strike';
import { riverQuaisFanfareSignalSlice } from './river_quais_fanfare_signal';
import { stalingradCrumbConstitutionSlice } from './stalingrad_crumb_constitution';

export interface QuestBibleSlice {
  readonly quest: GenericAuthoredQuestDefinition;
  readonly zones: readonly ContentPackZone[];
  readonly interactables: readonly StreetInteractable[];
  readonly ambientActors?: readonly AmbientActorDefinition[];
  readonly dialogue: Readonly<Record<string, readonly DialogueLine[]>>;
}

export const questBibleSlices: readonly QuestBibleSlice[] = [
  boisDeVincennesFreePartySlice,
  catacombesBassBelowSlice,
  cafeMaraisGalleryGazeSlice,
  riverQuaisFanfareSignalSlice,
  stalingradCrumbConstitutionSlice,
  ratpControllerCheckpointSlice,
  republiquePresidentStrikeSlice,
].map((slice) => slice as unknown as QuestBibleSlice);
