import type { CrumbCourierQuestStatus } from '../game/questState';
import type { ZoneKind } from '../content/firstPlayableContent';

export interface DebugPosition {
  x: number;
  y: number;
}

export interface DebugInteractable extends DebugPosition {
  id: string;
  enabled?: boolean;
  interactionRadius?: number;
  prompt?: string;
}

export interface DebugZoneExit extends DebugPosition {
  id: string;
  interactionRadius?: number;
  prompt?: string;
  targetZoneId: string;
}

export interface DebugFrameRateSample {
  averageFps: number;
  minimumFps: number;
  sampledFrames: number;
  windowMs: number;
}

export interface DebugQuestState {
  questId: string;
  status?: string;
  objective?: string;
  objectiveId?: string;
  completed?: boolean;
}

export interface DebugAudioEvent {
  eventId: string;
  cueIds: readonly string[];
  captions: readonly string[];
  audible: boolean;
}

export interface DebugVisualAsset {
  assetId: string;
  sourcePath: string;
  textureKey?: string;
  atlasFrameKey?: string;
  atlasId?: string;
  atlasImagePath?: string;
  atlasMetadataPath?: string;
  packId?: string;
  budgetGroup?: string;
  loadPhase?: string;
  fallbackReason?: string;
  loadSource?: 'atlas' | 'direct-png' | 'missing';
  loaded: boolean;
  approvedForProjectUse?: boolean;
  approvedForCommercialUse?: boolean;
}

export interface DebugVisualAtlas {
  atlasId: string;
  groupId: string;
  imagePath: string;
  metadataPath: string;
  packId?: string;
  budgetGroup?: string;
  loadPhase?: string;
  fallbackReason?: string;
  loaded: boolean;
  textureKey?: string;
}

export interface DebugVisualPack {
  packId: string;
  budgetGroup: string;
  loadPhase: string;
  spriteIds: readonly string[];
  atlasIds: readonly string[];
  zoneIds?: readonly string[];
  zoneKinds?: readonly string[];
  optional: boolean;
  loaded: boolean;
  loading: boolean;
  failedReason?: string;
}

export interface DebugWorldVisualAnimation {
  frames: readonly string[];
  frameRate: number;
  reducedMotionFrame?: string;
  phaseOffsetMs: number;
  currentFrame: string;
  currentFrameIndex: number;
  reducedMotionActive: boolean;
}

export interface DebugWorldVisual {
  id: string;
  assetId: string;
  targetId: string;
  targetKind: 'zone' | 'interactable' | 'ambientActor';
  sourcePath: string;
  textureKey: string;
  atlasFrameKey?: string;
  atlasId?: string;
  frame?: string;
  animation?: DebugWorldVisualAnimation;
  packId?: string;
  budgetGroup?: string;
  loadPhase?: string;
  fallbackReason?: string;
  loadSource?: 'atlas' | 'direct-png' | 'missing';
  approvedForProjectUse?: boolean;
  approvedForCommercialUse?: boolean;
}

export interface ParisPigeonDebugState {
  scene: string;
  zoneId?: string;
  zoneKind?: ZoneKind;
  questId?: string;
  questState?: CrumbCourierQuestStatus;
  objective?: string;
  quests?: readonly DebugQuestState[];
  uiPanel?: 'questLog' | 'inventory' | 'map' | 'pause' | null;
  playerPosition?: DebugPosition;
  playerVisual?: {
    renderer: 'primitive' | 'sprite';
    assetId?: string;
    sourcePath?: string;
    textureKey?: string;
    approvedForProjectUse?: boolean;
    approvedForCommercialUse?: boolean;
  };
  visualAssets?: readonly DebugVisualAsset[];
  visualAtlases?: readonly DebugVisualAtlas[];
  visualPacks?: readonly DebugVisualPack[];
  worldVisuals?: readonly DebugWorldVisual[];
  activePrompt?: {
    targetId: string;
    text: string;
  } | null;
  interactables?: DebugInteractable[];
  zoneExits?: DebugZoneExit[];
  completed?: boolean;
  settings?: {
    language: string;
    masterVolume: number;
    muted: boolean;
    reducedMotion: boolean;
    subtitles: boolean;
  };
  performance?: {
    frameRate?: DebugFrameRateSample;
  };
  recentAudioEvent?: DebugAudioEvent;
  updatedAt: number;
}

export type ParisPigeonDebugStateUpdate = Omit<
  Partial<ParisPigeonDebugState>,
  'updatedAt'
> & {
  scene: string;
};

declare global {
  interface Window {
    __PARIS_PIGEON_DEBUG__?: ParisPigeonDebugState;
  }
}

export function isDebugStateEnabled(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }

  const searchParams = new URLSearchParams(window.location.search);

  return searchParams.has('debug') || searchParams.has('e2e');
}

export function publishDebugState(update: ParisPigeonDebugStateUpdate): void {
  if (!isDebugStateEnabled()) {
    return;
  }

  window.__PARIS_PIGEON_DEBUG__ = {
    ...window.__PARIS_PIGEON_DEBUG__,
    ...update,
    updatedAt: performance.now(),
  };
}
