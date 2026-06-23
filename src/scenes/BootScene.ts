import Phaser from 'phaser';
import {
  audioEventIds,
  defaultAudioTheme,
} from '../audio/defaultAudioTheme';
import {
  createAudioThemeRuntime,
  type ResolvedAudioEvent,
} from '../audio/audioTheme';
import {
  defaultAppearanceCatalog,
  appearanceOptionIds,
} from '../player/defaultAppearanceCatalog';
import { defaultEquipmentCatalog } from '../player/defaultEquipmentCatalog';
import {
  normalizeAppearanceForCatalog,
  resolveAppearanceRenderStyle,
  type AppearanceRenderStyle,
} from '../player/appearance';
import {
  equipInventoryItem,
  grantInventoryItem,
  normalizeEquipmentLoadout,
  normalizeInventoryForCatalog,
  type ItemDefinition,
} from '../player/equipment';
import {
  CRUMB_COURIER_REWARD_ID,
  advanceCrumbCourier,
  crumbCourierQuest,
  type CrumbCourierQuestStatus,
  type CrumbCourierRuntimeState,
} from '../game/questState';
import {
  TERRACE_QUEST_ID,
  TERRACE_SCORE_ID,
  TERRACE_STRIKE_STEWARD_ID,
  TERRACE_TABLE_TWELVE_STAND_ID,
  TERRACE_UMBRELLA_COVER_ID,
  advanceTerraceQuest,
  advanceTerraceQuestWithUpdate,
  getTerraceActiveObjectiveId,
  getTerraceObjectiveText,
  isTerraceCompleted,
  terraceQuest,
  type TerraceQuestStatus,
  type TerraceRuntimeState,
} from '../game/terraceQuestState';
import {
  advanceQuestBibleRuntimeWithUpdate,
  createQuestBibleSeedRewards,
  getActiveQuestBibleDefinition,
  getActiveQuestBibleObjective,
  getQuestBibleDebugStates,
  getQuestBibleInteractableStatus,
  getQuestBibleInteractionEvent,
  getQuestBibleObjectiveText,
  getQuestBibleZoneEnterEvent,
  isQuestBibleComplete,
  isQuestBibleInteractable,
  questBibleQuestDefinitions,
  unlockQuestBibleRuntimeWithUpdate,
  withQuestBiblePrerequisiteRewards,
} from '../game/questBibleRuntime';
import type {
  GenericQuestAppliedEffect,
  GenericQuestRuntimeState,
} from '../game/genericQuestRuntime';
import {
  firstPlayableContent,
  getFirstPlayableSpawn,
  getFirstPlayableZone,
  resolveZoneExit,
  type AmbientActorDefinition,
  type ContentPackZoneExit,
  type DialogueLine,
  type FirstPlayableZone,
  type QuestStatusStringMap,
  type RectSpec,
  type StreetInteractable,
} from '../content/firstPlayableContent';
import {
  isDebugStateEnabled,
  publishDebugState,
  type DebugAudioEvent,
  type DebugWorldVisual,
  type DebugFrameRateSample,
  type DebugQuestState,
} from '../runtime/debugState';
import {
  publishUiTextState,
  type UiTextPanelId,
} from '../runtime/uiTextState';
import {
  clearFirstPlayableSnapshot,
  loadFirstPlayableSnapshot,
  saveFirstPlayableSnapshot,
  type FirstPlayableSnapshot,
} from '../runtime/firstPlayableSave';
import {
  getKeyboardCodes,
  playerInputActions,
  type PlayerInputAction,
} from '../runtime/inputMapping';
import {
  calculateCameraLookahead,
  calculateDepthFactor,
  calculateMovementCueState,
  calculatePlayerDepthScale,
  defaultMovementPolishTuning,
  resolveMovementFrame,
  type MovementVector,
} from '../runtime/movementPolish';
import {
  adjustSettingsVolume,
  cycleSettingsLanguage,
  getEffectiveAudioVolume,
  loadGameSettings,
  saveGameSettings,
  toggleSettingsMuted,
  toggleSettingsReducedMotion,
  toggleSettingsSubtitles,
  type GameSettings,
} from '../runtime/settingsState';
import {
  firstPlayableMessageIds,
  localizeFirstPlayableMessage,
} from '../localization/firstPlayableLocalization';
import type { MessageId, MessageVariables } from '../localization/localization';
import type {
  AppearanceState,
  EquipmentLoadoutState,
  FacingDirection,
  InventoryState,
  Vector3State,
} from '../runtime/saveState';
import {
  defaultVisualTheme,
  defaultVisualThemeAssetPackLoaders,
} from '../themes/defaultVisualTheme';
import {
  resolveVisualWorldSpriteAnimationFrame,
  type VisualThemeAssetPackLoaderMap,
  type VisualThemeAssetPackManifest,
  type VisualWorldSpriteAnimationManifest,
  type VisualWorldSpriteFrame,
  type VisualThemeAtlasManifest,
  type VisualZoneKind,
  type VisualSpriteManifest,
  type VisualWorldSpriteManifest,
} from '../themes/visualTheme';

type ActionKeys = Record<PlayerInputAction, Phaser.Input.Keyboard.Key[]>;
interface MovementCollisionResult {
  readonly moved: boolean;
  readonly blockedX: boolean;
  readonly blockedY: boolean;
}

type ActiveInteraction =
  | {
      readonly kind: 'interactable';
      readonly interactable: StreetInteractable;
    }
  | {
      readonly kind: 'exit';
      readonly exit: ContentPackZoneExit;
    };
type PlayerVisualState = 'idle' | 'walk' | 'fly-hop';
type UiPanelId = 'questLog' | 'inventory' | 'map';
type UiLayoutMode = 'standard' | 'portrait';

interface UiLayoutProfile {
  readonly browserHeight: number;
  readonly browserWidth: number;
  readonly mode: UiLayoutMode;
}

interface QuestLogEntry {
  readonly questId: string;
  readonly title: string;
  readonly status: string;
  readonly statusLabel: string;
  readonly objective: string;
  readonly completed: boolean;
}

interface InventoryDisplayEntry {
  readonly item: ItemDefinition;
  readonly quantity: number;
  readonly source: 'inventory' | 'quest';
  readonly equippedSlotNames: readonly string[];
}
interface CurrentDialogueLineState {
  readonly dialogueId: string;
  readonly lineIndex: number;
  readonly speaker: string;
  readonly text: string;
}
type VisualThemeAssetLoadSource = 'atlas' | 'direct-png';
interface VisualThemeTextureResolution {
  readonly textureKey: string;
  readonly frame?: number | string;
  readonly atlas?: VisualThemeAtlasManifest;
  readonly atlasFrameKey?: string;
  readonly fallbackReason?: string;
  readonly loadSource: VisualThemeAssetLoadSource | 'missing';
}
interface VisualThemeAtlasDebugState {
  readonly atlasId: string;
  readonly groupId: string;
  readonly imagePath: string;
  readonly metadataPath: string;
  readonly loaded: boolean;
  readonly textureKey?: string;
}
interface VisualThemeWorldSpriteAnimationRuntime {
  readonly animation: VisualWorldSpriteAnimationManifest;
  readonly debugVisual: DebugWorldVisual;
  readonly sprite: Phaser.GameObjects.Image;
  readonly visualSprite: VisualSpriteManifest;
  currentFrame?: VisualWorldSpriteFrame;
}

const HOP_FLAP_DURATION_MS = 260;
const MOVEMENT_TUNING = defaultMovementPolishTuning;
const PLAYER_CAMERA_OFFSET_Y = 80;
const BLOCKED_FEEDBACK_MS = 140;
const VIEWPORT_WIDTH = 960;
const VIEWPORT_HEIGHT = 540;
const PORTRAIT_UI_BREAKPOINT = 520;
const UI_DEPTH = 10_000;
const PLAYER_FOOTPRINT = {
  width: 34,
  height: 24,
} as const;
const CAMERA_LOOKAHEAD = {
  maxSpeed: MOVEMENT_TUNING.hopSpeed,
  maxX: 54,
  maxY: 30,
} as const;
const CAMERA_FOLLOW_LERP = 0.12;
const POSITION_SAVE_INTERVAL_MS = 500;
const SETTINGS_VOLUME_STEP = 0.1;
const FRAME_RATE_SAMPLE_SIZE = 120;
const MISSING_VISUAL_TEXTURE_ID = 'missing-visual-placeholder';
const PLAYER_IDLE_SPRITE_ID = 'player-polished-pigeon-idle-256x256';
const PLAYER_RUN_SPRITE_ID = 'player-polished-pigeon-run-256x256-sheet';
const PLAYER_RUN_FRAME_COUNT = 5;
const PLAYER_SPRITE_SCALE = 0.38;
const PLAYER_PART_BASE_Y = {
  beak: -14,
  beret: -31,
  body: 0,
  eye: -19,
  head: -14,
  shadow: 24,
  wing: 6,
} as const;
const uiPanelMessageIds = {
  questLog: firstPlayableMessageIds.ui.panelQuestLog,
  inventory: firstPlayableMessageIds.ui.panelInventory,
  map: firstPlayableMessageIds.ui.panelMap,
} as const satisfies Record<UiPanelId, MessageId>;
const uiStampSetIds = {
  completion: 'completion',
  dialogue: 'dialogue',
  hud: 'hud',
  inventory: 'inventory',
  map: 'map',
  pause: 'pause',
  questLog: 'quest-log',
} as const;

export class BootScene extends Phaser.Scene {
  private readonly visualTheme = defaultVisualTheme;
  private readonly visualThemeAssetPackLoaders: VisualThemeAssetPackLoaderMap =
    defaultVisualThemeAssetPackLoaders;
  private readonly audioThemeRuntime = createAudioThemeRuntime(defaultAudioTheme);
  private actionKeys!: ActionKeys;
  private player!: Phaser.GameObjects.Container;
  private playerSprite: Phaser.GameObjects.Sprite | undefined;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private playerBody!: Phaser.GameObjects.Ellipse;
  private playerHead!: Phaser.GameObjects.Ellipse;
  private playerWing!: Phaser.GameObjects.Ellipse;
  private playerBeak!: Phaser.GameObjects.Triangle;
  private playerEye!: Phaser.GameObjects.Arc;
  private playerBeret!: Phaser.GameObjects.Ellipse;
  private playerTail!: Phaser.GameObjects.Triangle;
  private playerBodyHighlight!: Phaser.GameObjects.Rectangle;
  private playerHeadHighlight!: Phaser.GameObjects.Rectangle;
  private playerWingHighlight!: Phaser.GameObjects.Rectangle;
  private playerBeretHighlight!: Phaser.GameObjects.Rectangle;
  private cameraTarget!: Phaser.GameObjects.Zone;
  private chalkTag: Phaser.GameObjects.Container | undefined;
  private terraceScore: Phaser.GameObjects.Container | undefined;
  private dialogueTimer?: Phaser.Time.TimerEvent;
  private objectiveText!: Phaser.GameObjects.Text;
  private hudZoneText: Phaser.GameObjects.Text | undefined;
  private hudQuestStatusText!: Phaser.GameObjects.Text;
  private hudInventoryText!: Phaser.GameObjects.Text;
  private hudKitTitleText!: Phaser.GameObjects.Text;
  private hudPanelNavTexts!: Record<UiPanelId, Phaser.GameObjects.Text>;
  private promptText!: Phaser.GameObjects.Text;
  private dialoguePanel!: Phaser.GameObjects.Container;
  private dialogueSpeaker!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private settingsText!: Phaser.GameObjects.Text;
  private questLogPanel!: Phaser.GameObjects.Container;
  private questLogSummaryText!: Phaser.GameObjects.Text;
  private questLogEntryTexts: Phaser.GameObjects.Text[] = [];
  private questLogFooterText!: Phaser.GameObjects.Text;
  private inventoryPanel!: Phaser.GameObjects.Container;
  private inventoryItemTexts: Phaser.GameObjects.Text[] = [];
  private equipmentText!: Phaser.GameObjects.Text;
  private mapPanel!: Phaser.GameObjects.Container;
  private mapPlayerMarker!: Phaser.GameObjects.Ellipse;
  private mapObjectiveMarker!: Phaser.GameObjects.Ellipse;
  private mapObjectiveText!: Phaser.GameObjects.Text;
  private completionOverlay!: Phaser.GameObjects.Container;
  private pauseOverlay!: Phaser.GameObjects.Container;
  private appearanceStyle!: AppearanceRenderStyle;
  private blockers: Phaser.Geom.Rectangle[] = [];
  private worldObjects: Phaser.GameObjects.GameObject[] = [];
  private activeInteraction: ActiveInteraction | undefined;
  private currentZone: FirstPlayableZone = firstPlayableContent.zone;
  private themedWorldVisuals: DebugWorldVisual[] = [];
  private animatedWorldSprites: VisualThemeWorldSpriteAnimationRuntime[] = [];
  private appearance!: AppearanceState;
  private inventory!: InventoryState;
  private equipment!: EquipmentLoadoutState;
  private facing: FacingDirection = firstPlayableContent.playerStart.facing;
  private hopFlapUntil = 0;
  private lastSavedAt = 0;
  private blockedFeedbackUntil = 0;
  private activePanel: UiPanelId | undefined;
  private mapScale = 1;
  private mapOriginX = 0;
  private mapOriginY = 0;
  private paused = false;
  private settings!: GameSettings;
  private movementVelocity: MovementVector = { x: 0, y: 0 };
  private movementSpeedRatio = 0;
  private readonly frameDeltaSamples: number[] = [];
  private readonly pendingTapActions = new Set<PlayerInputAction>();
  private currentDialogueLine: CurrentDialogueLineState | null = null;
  private recentAudioEvent: DebugAudioEvent | undefined;
  private questState!: CrumbCourierRuntimeState;
  private terraceQuestState!: TerraceRuntimeState;
  private genericQuestRuntimeState!: GenericQuestRuntimeState;
  private visualState: PlayerVisualState = 'idle';
  private readonly failedVisualPackReasons = new Map<string, string>();
  private readonly loadedVisualPackIds = new Set<string>();
  private readonly visualPackLoadPromises = new Map<string, Promise<void>>();
  private readonly loadingVisualPackIds = new Set<string>();
  private sceneReady = false;
  private zoneTransitionInProgress = false;

  constructor() {
    super('boot');
  }

  preload(): void {}

  create(): void {
    void this.createScene();
  }

  private async createScene(): Promise<void> {
    this.settings = loadGameSettings();
    const snapshot = loadFirstPlayableSnapshot();

    this.questState = snapshot.questState;
    this.terraceQuestState = this.unlockTerraceQuest(snapshot.terraceQuestState);
    this.genericQuestRuntimeState = this.syncQuestBibleRuntime(
      snapshot.genericQuestRuntimeState,
    ).state;
    this.inventory = normalizeInventoryForCatalog(
      defaultEquipmentCatalog,
      snapshot.inventory,
    );
    this.equipment = normalizeEquipmentLoadout(
      defaultEquipmentCatalog,
      this.inventory,
      snapshot.equipment,
    );
    this.appearance = this.normalizeSceneAppearance(
      snapshot.appearance,
      this.equipment,
    );
    this.appearanceStyle = this.resolveAppearanceStyle();
    this.currentZone = this.resolveSavedZone(snapshot.zoneId);
    this.facing = firstPlayableContent.playerStart.facing;

    this.actionKeys = this.createActionKeys();
    this.cameras.main.setBackgroundColor(
      this.getZoneBackgroundColor(this.currentZone),
    );
    this.cameras.main.setBounds(
      0,
      0,
      this.currentZone.width,
      this.currentZone.height,
    );

    const playerStart = this.getInitialPlayerPosition(snapshot);
    this.ensureMissingVisualTexture();
    await this.ensureVisualPacksForZone(this.currentZone, true);
    this.renderZone(this.currentZone);
    this.applyPixelTextureFiltering();
    this.createPlayer(playerStart);
    void this.loadVisualThemePacks(['player-motion-deferred']);
    this.createCameraTarget(playerStart);
    this.createHud();
    this.applySettings();
    this.dispatchZoneEnter(this.currentZone);
    this.updateQuestUi();
    this.updateChalkVisibility();
    this.updateTerraceScoreVisibility();
    this.updateBeretVisibility();
    this.publishSceneDebugState();

    const cameraFollowLerp = this.getCameraFollowLerp();
    this.updateCameraFocus();
    this.cameras.main.roundPixels = true;
    this.cameras.main.startFollow(
      this.cameraTarget,
      false,
      cameraFollowLerp,
      cameraFollowLerp,
      0,
      PLAYER_CAMERA_OFFSET_Y,
    );
    this.cameras.main.setDeadzone(150, 112);
    this.cameras.main.fadeIn(280, 21, 32, 51);
    this.sceneReady = true;
  }

  update(_time: number, delta: number): void {
    this.recordFrameRateSample(delta);

    if (!this.sceneReady) {
      return;
    }

    if (this.wasActionJustDown('restart')) {
      this.restartFirstPlayable();
      return;
    }

    this.handleUiInput();
    const uiBlocking = this.isUiBlocking() || this.zoneTransitionInProgress;

    if (uiBlocking) {
      this.pendingTapActions.delete('interact');
    }

    if (!uiBlocking && !this.isAdventureComplete()) {
      this.updateMovement(delta);
    } else {
      this.settleMovement(delta);
    }

    this.updateInteractionPrompt();

    if (!uiBlocking && this.wasActionJustDown('interact')) {
      this.useActiveInteraction();
    }

    this.updateCameraFocus();
    this.updateMapPanel();
    this.updatePlayerDepth();
    this.updatePlayerVisuals();
    this.updateVisualThemeWorldSpriteAnimations();
    this.persistPositionPeriodically();
    this.publishSceneDebugState();
  }

  private renderZone(zone: FirstPlayableZone): void {
    this.currentZone = zone;
    this.activeInteraction = undefined;
    this.clearWorldObjects();
    this.themedWorldVisuals = [];
    this.animatedWorldSprites = [];
    this.blockers = zone.blockers.map(
      (blocker) =>
        new Phaser.Geom.Rectangle(
          blocker.x,
          blocker.y,
          blocker.width,
          blocker.height,
        ),
    );

    this.cameras.main.setBackgroundColor(this.getZoneBackgroundColor(zone));
    this.cameras.main.setBounds(0, 0, zone.width, zone.height);
    const groundColor = this.getZoneGroundColor(zone);
    this.addWorldObject(
      this.add
        .rectangle(
          zone.width / 2,
          zone.height / 2,
          zone.width,
          zone.height,
          groundColor,
        )
        .setDepth(0),
    );
    this.createGroundPixelPattern(zone, groundColor);
    this.createParallaxDepthCues(zone);
    this.createVisualThemeZoneSprites(zone);
    this.createVisualThemeAmbientActorSprites(zone);

    zone.decorativeRects.forEach((rect) => {
      this.addWorldRect(rect, false);
    });
    zone.blockers.forEach((rect) => {
      this.addWorldRect(rect, true);
    });
    this.createExitMarkers(zone);
    this.createInteractables(zone);
  }

  private createGroundPixelPattern(
    zone: FirstPlayableZone,
    groundColor: number,
  ): void {
    const pattern = this.addWorldObject(this.add.graphics()).setDepth(0.25);
    const lightColor = this.shadeColor(groundColor, 0.16);
    const darkColor = this.shadeColor(groundColor, -0.18);
    const inkColor = this.themeColorNumber('ink', 0x1d2732);

    if (zone.kind === 'restaurant') {
      for (let y = 70; y < zone.height - 60; y += 56) {
        for (let x = 56; x < zone.width - 56; x += 56) {
          const isLightTile = (Math.floor(x / 56) + Math.floor(y / 56)) % 2 === 0;

          pattern
            .fillStyle(isLightTile ? lightColor : darkColor, 0.14)
            .fillRect(x, y, 52, 52);
        }
      }

      pattern.fillStyle(inkColor, 0.1);
      for (let y = 70; y < zone.height - 60; y += 56) {
        pattern.fillRect(56, y, zone.width - 112, 3);
      }
      for (let x = 56; x < zone.width - 56; x += 56) {
        pattern.fillRect(x, 70, 3, zone.height - 130);
      }
      return;
    }

    if (zone.kind === 'metro') {
      pattern.fillStyle(this.shadeColor(groundColor, 0.1), 0.2);
      for (let y = 96; y < zone.height - 96; y += 44) {
        pattern.fillRect(72, y, zone.width - 144, 3);
      }
      pattern.fillStyle(inkColor, 0.14);
      for (let x = 88; x < zone.width - 88; x += 72) {
        pattern.fillRect(x, 112, 3, zone.height - 224);
      }
      pattern.fillStyle(this.themeColorNumber('gold', 0xf0cf72), 0.16);
      for (let x = 120; x < zone.width - 140; x += 168) {
        pattern.fillRect(x, 456, 92, 5);
      }
      return;
    }

    if (zone.kind === 'nature') {
      pattern.fillStyle(lightColor, 0.18);
      for (let y = 96; y < zone.height - 88; y += 52) {
        for (let x = 92; x < zone.width - 92; x += 76) {
          const offset = ((x * 13 + y * 7) % 24) - 12;
          pattern.fillRect(x + offset, y, 5, 16);
          pattern.fillRect(x + offset + 8, y + 8, 5, 12);
        }
      }
      pattern.fillStyle(darkColor, 0.16);
      for (let y = 128; y < zone.height - 96; y += 92) {
        for (let x = 130; x < zone.width - 130; x += 148) {
          pattern.fillRect(x, y, 28, 8);
          pattern.fillRect(x + 34, y + 12, 16, 6);
        }
      }
      return;
    }

    pattern.fillStyle(lightColor, 0.14);
    for (let y = 96; y < zone.height - 96; y += 48) {
      const rowOffset = Math.floor(y / 48) % 2 === 0 ? 0 : 28;
      for (let x = 84 + rowOffset; x < zone.width - 92; x += 112) {
        pattern.fillRect(x, y, 42, 4);
        pattern.fillRect(x + 10, y + 18, 22, 4);
      }
    }

    pattern.fillStyle(darkColor, 0.12);
    for (let y = 128; y < zone.height - 120; y += 88) {
      for (let x = 118; x < zone.width - 118; x += 156) {
        pattern.fillRect(x, y, 12, 8);
        pattern.fillRect(x + 46, y + 24, 20, 6);
      }
    }
  }

  private createParallaxDepthCues(zone: FirstPlayableZone): void {
    if (zone.kind === 'metro') {
      this.createMetroDepthCues(zone);
    } else if (zone.kind === 'restaurant') {
      this.createRestaurantDepthCues(zone);
    } else if (zone.kind === 'nature') {
      this.createNatureDepthCues(zone);
    } else {
      this.createCityDepthCues(zone);
    }

    this.createForegroundDepthBands(zone);
  }

  private createCityDepthCues(zone: FirstPlayableZone): void {
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const panelColor = this.themeColorNumber('panel', 0x1d2732);
    const creamColor = this.themeColorNumber('cream', 0xfff8e8);
    const accentColor = this.themeColorNumber('accent', 0xf0cf72);
    const skyline = this.addWorldObject(this.add.graphics())
      .setDepth(1)
      .setScrollFactor(0.44, 0.72);
    const distantBlocks = [
      { x: zone.width * 0.06, y: 132, width: 176, height: 104 },
      { x: zone.width * 0.22, y: 104, width: 236, height: 132 },
      { x: zone.width * 0.42, y: 142, width: 164, height: 94 },
      { x: zone.width * 0.58, y: 116, width: 230, height: 120 },
      { x: zone.width * 0.78, y: 136, width: 190, height: 100 },
    ] as const;

    skyline.fillStyle(inkColor, 0.1).fillRect(0, 208, zone.width, 78);

    distantBlocks.forEach((block, index) => {
      const windowOffset = index % 2 === 0 ? 0 : 12;
      skyline
        .fillStyle(panelColor, 0.14)
        .fillRect(block.x, block.y, block.width, block.height)
        .fillStyle(creamColor, 0.1)
        .fillRect(block.x + 14, block.y + 18, block.width - 28, 8)
        .fillStyle(inkColor, 0.08)
        .fillRect(block.x, block.y + block.height - 10, block.width, 10);

      for (let x = block.x + 22 + windowOffset; x < block.x + block.width - 22; x += 38) {
        skyline.fillStyle(accentColor, 0.12).fillRect(x, block.y + 42, 10, 18);
        skyline.fillStyle(creamColor, 0.08).fillRect(x + 6, block.y + 72, 16, 8);
      }
    });

    const streetDepth = this.addWorldObject(this.add.graphics()).setDepth(3.2);
    streetDepth
      .fillStyle(creamColor, 0.14)
      .fillRect(0, 500, zone.width, 8)
      .fillStyle(accentColor, 0.1)
      .fillRect(0, zone.height - 186, zone.width, 8)
      .fillStyle(inkColor, 0.08)
      .fillRect(0, 650, zone.width, 12);
  }

  private createMetroDepthCues(zone: FirstPlayableZone): void {
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const creamColor = this.themeColorNumber('cream', 0xfff8e8);
    const accentColor = this.themeColorNumber('accent', 0xf0cf72);
    const wallColor = this.shadeColor(this.getZoneGroundColor(zone), -0.22);
    const wall = this.addWorldObject(this.add.graphics()).setDepth(1);

    wall
      .fillStyle(wallColor, 0.86)
      .fillRect(56, 72, zone.width - 112, 150)
      .fillStyle(inkColor, 0.28)
      .fillRect(56, 206, zone.width - 112, 18);

    for (let x = 96; x < zone.width - 120; x += 176) {
      wall
        .fillStyle(creamColor, 0.1)
        .fillRect(x, 104, 116, 42)
        .fillStyle(accentColor, 0.18)
        .fillRect(x + 12, 154, 92, 6)
        .fillStyle(inkColor, 0.22)
        .fillRect(x + 8, 112, 14, 84)
        .fillRect(x + 94, 112, 14, 84);
    }

    const light = this.addWorldObject(this.add.graphics()).setDepth(3.6);
    for (let x = 178; x < zone.width - 160; x += 280) {
      light
        .fillStyle(accentColor, 0.22)
        .fillRect(x, 236, 132, 10)
        .fillStyle(creamColor, 0.08)
        .fillRect(x + 22, 248, 88, 210);
    }
  }

  private createRestaurantDepthCues(zone: FirstPlayableZone): void {
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const creamColor = this.themeColorNumber('cream', 0xfff8e8);
    const accentColor = this.themeColorNumber('accent', 0xf0cf72);
    const wallColor = this.shadeColor(this.getZoneGroundColor(zone), -0.34);
    const wall = this.addWorldObject(this.add.graphics()).setDepth(1);

    wall
      .fillStyle(wallColor, 0.74)
      .fillRect(56, 70, zone.width - 112, 128)
      .fillStyle(inkColor, 0.16)
      .fillRect(56, 190, zone.width - 112, 10);

    for (let x = 112; x < zone.width - 160; x += 190) {
      wall
        .fillStyle(creamColor, 0.18)
        .fillRect(x, 94, 90, 48)
        .fillStyle(accentColor, 0.18)
        .fillRect(x + 10, 150, 70, 8)
        .fillStyle(inkColor, 0.16)
        .fillRect(x + 42, 94, 4, 48);
    }

    const warmth = this.addWorldObject(this.add.graphics()).setDepth(3.1);
    warmth
      .fillStyle(accentColor, 0.16)
      .fillRect(118, 508, zone.width - 236, 10)
      .fillStyle(creamColor, 0.1)
      .fillRect(180, 254, 540, 8);
  }

  private createNatureDepthCues(zone: FirstPlayableZone): void {
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const parkGreen = this.themeColorNumber('parkGreen', 0x8ab48f);
    const darkGreen = this.shadeColor(parkGreen, -0.26);
    const lightGreen = this.shadeColor(parkGreen, 0.18);
    const treeLine = this.addWorldObject(this.add.graphics())
      .setDepth(1)
      .setScrollFactor(0.48, 0.74);

    treeLine.fillStyle(darkGreen, 0.28).fillRect(0, 92, zone.width, 108);

    for (let x = 70; x < zone.width - 80; x += 150) {
      treeLine
        .fillStyle(inkColor, 0.12)
        .fillRect(x + 32, 142, 18, 76)
        .fillStyle(darkGreen, 0.54)
        .fillRect(x, 112, 84, 34)
        .fillRect(x + 18, 84, 92, 38)
        .fillStyle(lightGreen, 0.24)
        .fillRect(x + 12, 98, 36, 10)
        .fillRect(x + 56, 118, 28, 8);
    }

    const dapples = this.addWorldObject(this.add.graphics()).setDepth(3.4);
    dapples.fillStyle(inkColor, 0.08);
    for (let y = 262; y < zone.height - 140; y += 118) {
      for (let x = 120; x < zone.width - 160; x += 210) {
        dapples.fillRect(x, y, 64, 12);
        dapples.fillRect(x + 82, y + 18, 34, 8);
      }
    }
  }

  private createForegroundDepthBands(zone: FirstPlayableZone): void {
    const shadowColor = this.visualTheme.player.shadowColor;
    const highlightColor = this.themeColorNumber('overlayPanel', 0xfff8e8);
    const foreground = this.addWorldObject(this.add.graphics())
      .setDepth(7)
      .setScrollFactor(1.04, 1);

    foreground
      .fillStyle(shadowColor, zone.kind === 'metro' ? 0.16 : 0.09)
      .fillRect(0, zone.height - 72, zone.width, 48)
      .fillStyle(highlightColor, zone.kind === 'nature' ? 0.09 : 0.13)
      .fillRect(0, zone.height - 150, zone.width, 5);
  }

  private addWorldRect(rect: RectSpec, hasStroke: boolean): void {
    const depth = rect.depthY ?? rect.y + rect.height;
    this.addWorldRectShadow(rect, depth, hasStroke);
    const outlineColor = rect.strokeColor ?? this.themeColorNumber('ink', 0x1d2732);

    const rectangle = this.addWorldObject(
      this.add
        .rectangle(rect.x, rect.y, rect.width, rect.height, rect.color)
        .setOrigin(0)
        .setDepth(depth),
    );

    if (hasStroke || rect.strokeColor) {
      rectangle.setStrokeStyle(hasStroke ? 4 : 3, outlineColor, 0.9);
    }

    this.addWorldRectPixelDetails(rect, depth, hasStroke);

    if (rect.label) {
      this.addWorldObject(
        this.add
          .text(rect.x + rect.width / 2, rect.y + 18, this.getRectLabel(rect), {
            color: this.themeColorString('ink', '#1d2732'),
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize: '16px',
            fontStyle: 'bold',
          })
          .setOrigin(0.5)
          .setDepth(depth + 1),
      );
    }
  }

  private addWorldRectPixelDetails(
    rect: RectSpec,
    depth: number,
    hasStroke: boolean,
  ): void {
    if (rect.width < 12 || rect.height < 12) {
      return;
    }

    const detail = this.addWorldObject(this.add.graphics()).setDepth(depth + 0.2);
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const creamColor = this.themeColorNumber('cream', 0xfff8e8);
    const accentColor = this.themeColorNumber('accent', 0xf0cf72);
    const highlightColor = this.shadeColor(rect.color, 0.24);
    const shadowColor = this.shadeColor(rect.color, -0.24);

    if (hasStroke || rect.strokeColor) {
      detail
        .fillStyle(highlightColor, 0.34)
        .fillRect(rect.x + 6, rect.y + 6, Math.max(8, rect.width - 12), 5)
        .fillRect(rect.x + 6, rect.y + 12, 5, Math.max(8, rect.height - 22))
        .fillStyle(shadowColor, 0.3)
        .fillRect(rect.x + 8, rect.y + rect.height - 10, Math.max(8, rect.width - 18), 5)
        .fillRect(rect.x + rect.width - 10, rect.y + 12, 5, Math.max(8, rect.height - 24));
    }

    if (rect.id.includes('street_lane')) {
      detail.fillStyle(inkColor, 0.12);
      for (let x = rect.x + 72; x < rect.x + rect.width - 80; x += 178) {
        detail.fillRect(x, rect.y + 48, 62, 5);
        detail.fillRect(x + 82, rect.y + 148, 36, 5);
      }
      detail.fillStyle(creamColor, 0.12);
      for (let x = rect.x + 122; x < rect.x + rect.width - 160; x += 280) {
        detail.fillRect(x, rect.y + rect.height / 2 - 4, 116, 8);
      }
      return;
    }

    if (rect.id.includes('street_edge') || rect.id.includes('platform_edge')) {
      detail.fillStyle(accentColor, 0.28);
      for (let x = rect.x + 8; x < rect.x + rect.width - 12; x += 44) {
        detail.fillRect(x, rect.y + 4, 22, Math.max(4, rect.height - 8));
      }
      return;
    }

    if (rect.id.includes('crossing')) {
      detail
        .fillStyle(creamColor, 0.4)
        .fillRect(rect.x + 8, rect.y + 8, Math.max(8, rect.width - 16), 8)
        .fillStyle(inkColor, 0.08)
        .fillRect(rect.x + 4, rect.y + rect.height - 10, Math.max(8, rect.width - 8), 5);
      return;
    }

    if (rect.id.includes('tile_floor') || rect.id.includes('platform_floor')) {
      detail.fillStyle(inkColor, rect.id.includes('platform') ? 0.16 : 0.1);
      for (let x = rect.x + 48; x < rect.x + rect.width; x += 56) {
        detail.fillRect(x, rect.y, 3, rect.height);
      }
      for (let y = rect.y + 42; y < rect.y + rect.height; y += 42) {
        detail.fillRect(rect.x, y, rect.width, 3);
      }
      return;
    }

    if (rect.id.includes('floor_runner') || rect.id.includes('picnic_blanket')) {
      detail.fillStyle(creamColor, 0.18);
      for (let x = rect.x + 14; x < rect.x + rect.width - 12; x += 34) {
        detail.fillRect(x, rect.y + 8, 12, Math.max(8, rect.height - 16));
      }
      detail.fillStyle(inkColor, 0.1).fillRect(rect.x, rect.y + rect.height / 2 - 2, rect.width, 4);
      return;
    }

    if (rect.id.includes('pond') || rect.id.includes('fountain')) {
      detail.fillStyle(creamColor, 0.24);
      for (let x = rect.x + 28; x < rect.x + rect.width - 50; x += 74) {
        detail.fillRect(x, rect.y + 28, 42, 6);
        detail.fillRect(x + 16, rect.y + 58, 52, 5);
      }
      detail.fillStyle(inkColor, 0.12).fillRect(rect.x + 12, rect.y + rect.height - 18, rect.width - 24, 8);
      return;
    }

    if (rect.id.includes('grass') || rect.id.includes('park') || rect.id.includes('hedge')) {
      detail.fillStyle(this.shadeColor(rect.color, 0.22), 0.26);
      for (let x = rect.x + 18; x < rect.x + rect.width - 18; x += 58) {
        const y = rect.y + 12 + ((x * 7) % Math.max(18, rect.height - 24));
        detail.fillRect(x, y, 5, 16);
        detail.fillRect(x + 8, y + 6, 5, 12);
      }
      detail.fillStyle(this.shadeColor(rect.color, -0.2), 0.18);
      for (let x = rect.x + 40; x < rect.x + rect.width - 36; x += 110) {
        detail.fillRect(x, rect.y + rect.height - 18, 44, 7);
      }
      return;
    }

    if (rect.id.includes('awning') || rect.id.includes('canopy')) {
      detail.fillStyle(creamColor, 0.2);
      for (let x = rect.x + 10; x < rect.x + rect.width - 10; x += 42) {
        detail.fillRect(x, rect.y + 5, 20, rect.height - 10);
      }
      return;
    }

    if (rect.id.includes('rail')) {
      detail.fillStyle(creamColor, 0.22).fillRect(rect.x, rect.y + 2, rect.width, 3);
      return;
    }

    if (rect.id.includes('trench') || rect.id.includes('stairs') || rect.id.includes('stripes')) {
      detail.fillStyle(inkColor, 0.26);
      for (let x = rect.x + 10; x < rect.x + rect.width - 10; x += 34) {
        detail.fillRect(x, rect.y + 8, 8, rect.height - 16);
      }
      detail.fillStyle(accentColor, 0.22).fillRect(rect.x + 8, rect.y + 8, rect.width - 16, 5);
      return;
    }

    if (rect.id.includes('counter') || rect.id.includes('table') || rect.id.includes('stand')) {
      detail
        .fillStyle(creamColor, 0.14)
        .fillRect(rect.x + 12, rect.y + 10, Math.max(8, rect.width - 24), 6)
        .fillStyle(inkColor, 0.16)
        .fillRect(rect.x + 12, rect.y + rect.height - 16, Math.max(8, rect.width - 24), 7);
      return;
    }

    if (rect.id.includes('kiosk') || rect.id.includes('poster') || rect.id.includes('building')) {
      detail.fillStyle(creamColor, 0.16);
      for (let x = rect.x + 22; x < rect.x + rect.width - 28; x += 46) {
        detail.fillRect(x, rect.y + 40, 20, 28);
      }
      detail.fillStyle(inkColor, 0.12).fillRect(rect.x + 12, rect.y + rect.height - 24, rect.width - 24, 8);
      return;
    }

    if (rect.id.includes('crumb')) {
      detail.fillStyle(creamColor, 0.32);
      for (let x = rect.x + 10; x < rect.x + rect.width - 10; x += 34) {
        detail.fillRect(x, rect.y + 7 + ((x * 5) % 8), 9, 6);
      }
    }
  }

  private addWorldRectShadow(
    rect: RectSpec,
    depth: number,
    hasStroke: boolean,
  ): void {
    const shouldDrawShadow =
      hasStroke &&
      rect.width <= 520 &&
      rect.height <= 260 &&
      rect.y > 70 &&
      rect.y + rect.height < this.currentZone.height - 70;

    if (!shouldDrawShadow) {
      return;
    }

    const shadow = this.addWorldObject(this.add.graphics()).setDepth(depth - 1);
    const shadowWidth = Math.min(rect.width * 0.86, 300);
    const shadowHeight = Math.max(Math.min(rect.height * 0.18, 42), 14);
    const shadowX = rect.x + rect.width / 2 - shadowWidth / 2;
    const shadowY = rect.y + rect.height + 6;

    shadow
      .fillStyle(this.visualTheme.player.shadowColor, 0.14)
      .fillRect(shadowX + 16, shadowY, shadowWidth - 32, shadowHeight)
      .fillRect(shadowX, shadowY + 6, shadowWidth, Math.max(6, shadowHeight - 12))
      .fillStyle(this.visualTheme.player.shadowColor, 0.08)
      .fillRect(shadowX + 34, shadowY + shadowHeight, shadowWidth - 68, 8);
  }

  private createExitMarkers(zone: FirstPlayableZone): void {
    zone.exits.forEach((exit) => {
      const markerColor = this.visualTheme.scene.interactionRingColor;
      this.createPixelInteractionMarker(
        exit.position,
        exit.radius,
        exit.position.y - 2,
        markerColor,
        0.18,
      );
      this.createExitPixelSign(exit);
      this.addWorldObject(
        this.add
          .text(
            exit.position.x,
            exit.position.y - exit.radius - 16,
            this.getZoneExitLabel(zone.id, exit),
            {
              align: 'center',
              backgroundColor: this.themeColorString('promptPanel', '#fff8e8'),
              color: this.themeColorString('promptText', '#1d2732'),
              fontFamily: 'Arial, Helvetica, sans-serif',
              fontSize: '15px',
              fontStyle: 'bold',
              padding: { x: 8, y: 4 },
            },
          )
          .setOrigin(0.5)
          .setDepth(exit.position.y + 1),
      );
    });
  }

  private createPixelInteractionMarker(
    position: { readonly x: number; readonly y: number },
    radius: number,
    depth: number,
    color: number,
    alpha: number,
  ): void {
    const marker = this.addWorldObject(this.add.graphics()).setDepth(depth);
    const arm = Math.max(24, Math.round(radius * 0.54 / 4) * 4);
    const tick = Math.max(10, Math.round(radius * 0.18 / 2) * 2);
    const thickness = 4;

    marker
      .fillStyle(color, alpha)
      .fillRect(position.x - arm, position.y - thickness / 2, tick, thickness)
      .fillRect(position.x + arm - tick, position.y - thickness / 2, tick, thickness)
      .fillRect(position.x - thickness / 2, position.y - arm, thickness, tick)
      .fillRect(position.x - thickness / 2, position.y + arm - tick, thickness, tick)
      .fillStyle(color, alpha * 0.72)
      .fillRect(position.x - arm, position.y - arm, tick, thickness)
      .fillRect(position.x - arm, position.y - arm, thickness, tick)
      .fillRect(position.x + arm - tick, position.y - arm, tick, thickness)
      .fillRect(position.x + arm - thickness, position.y - arm, thickness, tick)
      .fillRect(position.x - arm, position.y + arm - thickness, tick, thickness)
      .fillRect(position.x - arm, position.y + arm - tick, thickness, tick)
      .fillRect(position.x + arm - tick, position.y + arm - thickness, tick, thickness)
      .fillRect(position.x + arm - thickness, position.y + arm - tick, thickness, tick);
  }

  private createExitPixelSign(exit: ContentPackZoneExit): void {
    const sign = this.addWorldObject(this.add.graphics()).setDepth(exit.position.y + 0.5);
    const accentColor = this.themeColorNumber('accent', 0xf0cf72);
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const x = exit.position.x;
    const y = exit.position.y;

    sign
      .fillStyle(inkColor, 0.2)
      .fillRect(x - 26, y + 20, 52, 8)
      .fillStyle(accentColor, 0.4)
      .fillRect(x - 18, y + 8, 36, 7)
      .fillRect(x - 10, y, 20, 7)
      .fillRect(x - 4, y - 8, 8, 8)
      .fillStyle(this.themeColorNumber('cream', 0xfff8e8), 0.22)
      .fillRect(x - 14, y + 10, 28, 3);
  }

  private createInteractables(zone: FirstPlayableZone): void {
    this.chalkTag = undefined;
    this.terraceScore = undefined;
    const cafeOwner = this.findInteractable('npc_cafe_owner');
    if (cafeOwner.zoneId === zone.id) {
      this.createCafeOwnerMarker(cafeOwner);
    }

    const chalk = this.findInteractable('item_chalk_tag');
    if (chalk.zoneId === zone.id) {
      this.chalkTag = this.addWorldObject(
        this.add
          .container(chalk.position.x, chalk.position.y)
          .setDepth(chalk.position.y),
      );
      this.chalkTag.add([
        this.add.rectangle(0, 8, 58, 38, 0x1d2732, 0.24),
        this.add.rectangle(0, 0, 58, 34, 0x3b3a34),
        this.add.rectangle(0, -2, 50, 26, 0xf4efe0),
        this.add.rectangle(-17, -12, 12, 4, 0xffffff, 0.4),
        this.add.rectangle(18, 8, 14, 4, 0x6f7480, 0.28),
        this.add.text(0, -1, 'SOUP', {
          color: '#354148',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
        }).setOrigin(0.5),
      ]);
      this.updateChalkVisibility();
    }

    this.getZoneInteractables(zone).forEach((interactable) => {
      if (interactable.kind === 'npc' && interactable.id !== 'npc_cafe_owner') {
        this.createNpcMarker(interactable);
        return;
      }

      if (interactable.kind === 'pickup' && interactable.id !== 'item_chalk_tag') {
        const marker = this.createPickupMarker(interactable);
        if (interactable.id === TERRACE_SCORE_ID) {
          this.terraceScore = marker;
          this.updateTerraceScoreVisibility();
        }
        return;
      }

      if (interactable.kind === 'flavor') {
        this.createFlavorPropMarker(interactable);
      }
    });

    this.getZoneInteractables(zone).forEach((interactable) => {
      this.createPixelInteractionMarker(
        interactable.position,
        interactable.radius,
        interactable.position.y - 1,
        this.visualTheme.scene.interactionRingColor,
        0.1,
      );
    });
  }

  private createCafeOwnerMarker(interactable: StreetInteractable): void {
    const owner = this.addWorldObject(
      this.add
        .container(interactable.position.x, interactable.position.y)
        .setDepth(interactable.position.y),
    );
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const creamColor = this.themeColorNumber('cream', 0xfff8e8);

    owner.add([
      this.add.rectangle(0, 24, 46, 10, inkColor, 0.22),
      this.add.rectangle(0, 9, 42, 48, inkColor),
      this.add.rectangle(0, 7, 34, 38, 0x46342f),
      this.add.rectangle(0, -18, 30, 28, inkColor),
      this.add.rectangle(0, -18, 24, 22, 0xe6b181),
      this.add.rectangle(0, -31, 34, 8, 0x4f2d25),
      this.add.rectangle(0, 4, 40, 9, creamColor).setAngle(-8),
      this.add.rectangle(-7, -20, 4, 4, inkColor),
      this.add.rectangle(8, -20, 4, 4, inkColor),
      this.add.rectangle(0, -8, 14, 3, 0xb84d45),
      this.add.text(0, 52, '!', {
        color: this.themeColorString('cream', '#fff8e8'),
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '28px',
        fontStyle: 'bold',
      }).setOrigin(0.5),
    ]);
  }

  private createFlavorPropMarker(interactable: StreetInteractable): void {
    const prop = this.addWorldObject(
      this.add
        .container(interactable.position.x, interactable.position.y)
        .setDepth(interactable.position.y + 1),
    );
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const accentColor = this.themeColorNumber('accent', 0xf0cf72);
    const creamColor = this.themeColorNumber('cream', 0xfff8e8);

    prop.add([
      this.add.rectangle(0, 18, 48, 8, inkColor, 0.18),
      this.add.rectangle(-18, -16, 8, 8, accentColor, 0.72),
      this.add.rectangle(16, -24, 10, 10, creamColor, 0.52),
      this.add.rectangle(24, -6, 6, 6, accentColor, 0.5),
      this.add.rectangle(0, 0, 24, 6, creamColor, 0.26),
      this.add.rectangle(8, 9, 34, 5, creamColor, 0.18),
    ]);
    this.decorateInteractableWithVisualThemeSprite(interactable, prop);
  }

  private createPickupMarker(
    interactable: StreetInteractable,
  ): Phaser.GameObjects.Container {
    const prop = this.addWorldObject(
      this.add
        .container(interactable.position.x, interactable.position.y)
        .setDepth(interactable.position.y + 1),
    );
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const accentColor = this.themeColorNumber('accent', 0xf0cf72);
    const creamColor = this.themeColorNumber('cream', 0xfff8e8);

    prop.add([
      this.add.rectangle(0, 18, 50, 8, inkColor, 0.18),
      this.add.rectangle(0, 0, 42, 28, inkColor),
      this.add.rectangle(0, -2, 34, 20, creamColor),
      this.add.rectangle(-11, -7, 16, 3, accentColor, 0.78),
      this.add.rectangle(10, 2, 14, 3, accentColor, 0.48),
      this.add.rectangle(14, 9, 8, 3, inkColor, 0.28),
    ]);
    this.decorateInteractableWithVisualThemeSprite(interactable, prop);

    return prop;
  }

  private createNpcMarker(interactable: StreetInteractable): void {
    const markerColor = this.getNpcMarkerColor(interactable.id);
    const inkColor = this.themeColorNumber('ink', 0x1d2732);
    const faceColor = 0xf1c391;
    const highlightColor = this.shadeColor(markerColor, 0.22);
    const shadowColor = this.shadeColor(markerColor, -0.2);
    const marker = this.addWorldObject(
      this.add
        .container(interactable.position.x, interactable.position.y)
        .setDepth(interactable.position.y),
    );
    const hatColor = interactable.id.includes('poet')
      ? this.themeColorNumber('gold', 0xf0cf72)
      : interactable.id.includes('elder')
        ? 0x596879
        : this.themeColorNumber('terraceRed', 0xb84d45);

    marker.add([
      this.add.rectangle(0, 22, 42, 8, inkColor, 0.2),
      this.add.rectangle(0, 8, 36, 44, inkColor),
      this.add.rectangle(0, 7, 28, 34, markerColor),
      this.add.rectangle(-9, -1, 7, 30, shadowColor, 0.64),
      this.add.rectangle(8, -4, 8, 18, highlightColor, 0.62),
      this.add.rectangle(0, -18, 28, 26, inkColor),
      this.add.rectangle(0, -18, 22, 20, faceColor),
      this.add.rectangle(0, -32, 34, 8, hatColor),
      this.add.rectangle(8, -37, 18, 8, hatColor),
      this.add.rectangle(-6, -20, 4, 4, inkColor),
      this.add.rectangle(7, -20, 4, 4, inkColor),
      this.add.rectangle(0, -10, 12, 3, inkColor, 0.68),
      this.add.text(0, 13, this.getInteractableInitial(interactable), {
        align: 'center',
        color: this.themeColorString('cream', '#fff8e8'),
        fixedWidth: 24,
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
      }).setOrigin(0.5),
      this.add.rectangle(-10, 31, 8, 12, inkColor),
      this.add.rectangle(10, 31, 8, 12, inkColor),
    ]);
  }

  private getNpcMarkerColor(interactableId: string): number {
    const palette = [0x5f6f99, 0x7f6a52, 0x4f7f72, 0x9a5d6c] as const;
    const charTotal = [...interactableId].reduce(
      (total, char) => total + char.charCodeAt(0),
      0,
    );

    return palette[charTotal % palette.length];
  }

  private getInteractableInitial(interactable: StreetInteractable): string {
    return this.getInteractableDisplayName(interactable).trim().slice(0, 1).toUpperCase() || '?';
  }

  private createVisualThemeZoneSprites(zone: FirstPlayableZone): void {
    for (const placement of this.visualTheme.worldSprites) {
      if (
        placement.target.kind !== 'zone' ||
        placement.target.id !== zone.id
      ) {
        continue;
      }

      const sprite = this.addVisualThemeWorldSprite({
        placement,
        targetX: placement.position.x,
        targetY: placement.position.y,
      });

      if (sprite) {
        this.addWorldObject(sprite);
      }
    }
  }

  private createVisualThemeAmbientActorSprites(zone: FirstPlayableZone): void {
    for (const actor of this.getZoneAmbientActors(zone)) {
      for (const placement of this.visualTheme.worldSprites) {
        if (
          placement.target.kind !== 'ambientActor' ||
          placement.target.id !== actor.id
        ) {
          continue;
        }

        const sprite = this.addVisualThemeWorldSprite({
          depthY: actor.depthY ?? actor.position.y,
          placement,
          targetX: actor.position.x + placement.position.x,
          targetY: actor.position.y + placement.position.y,
        });

        if (sprite) {
          this.addWorldObject(sprite);
        }
      }
    }
  }

  private decorateInteractableWithVisualThemeSprite(
    interactable: StreetInteractable,
    container: Phaser.GameObjects.Container,
  ): void {
    for (const placement of this.visualTheme.worldSprites) {
      if (
        placement.target.kind !== 'interactable' ||
        placement.target.id !== interactable.id
      ) {
        continue;
      }

      const sprite = this.addVisualThemeWorldSprite({
        parent: container,
        placement,
        targetX: placement.position.x,
        targetY: placement.position.y,
      });

      if (sprite) {
        container.add(sprite);
      }
    }
  }

  private addVisualThemeWorldSprite({
    depthY,
    parent,
    placement,
    targetX,
    targetY,
  }: {
    depthY?: number;
    parent?: Phaser.GameObjects.Container;
    placement: VisualWorldSpriteManifest;
    targetX: number;
    targetY: number;
  }): Phaser.GameObjects.Image | undefined {
    const visualSprite = this.getVisualThemeSprite(placement.assetId);

    if (!visualSprite) {
      return undefined;
    }

    const initialFrame =
      this.resolveInitialVisualThemeWorldSpriteFrame(placement);
    const texture = this.resolveVisualThemeTexture(visualSprite, initialFrame);

    if (!texture) {
      return undefined;
    }

    const sprite = this.add.image(
      targetX,
      targetY,
      texture.textureKey,
      texture.frame,
    );
    const pack = this.getVisualThemeAssetPackForSprite(visualSprite.id);
    const origin = placement.origin ?? { x: 0.5, y: 0.5 };
    sprite
      .setOrigin(origin.x, origin.y)
      .setScale(placement.scale ?? 1)
      .setAlpha(placement.alpha ?? 1);

    if (!parent) {
      sprite.setDepth((depthY ?? targetY) + (placement.depthOffset ?? 0));
    }

    const debugVisual: DebugWorldVisual = {
      id: placement.id,
      assetId: placement.assetId,
      approvedForCommercialUse:
        visualSprite.approval?.approvedForCommercialUse,
      approvedForProjectUse: visualSprite.approval?.approvedForProjectUse,
      atlasFrameKey: texture.atlasFrameKey,
      atlasId: texture.atlas?.id,
      budgetGroup: pack?.budgetGroup,
      fallbackReason: texture.fallbackReason,
      frame: initialFrame === undefined ? undefined : String(initialFrame),
      loadSource: texture.loadSource,
      loadPhase: pack?.loadPhase,
      packId: pack?.id,
      sourcePath: `${this.visualTheme.assetRoot}/${visualSprite.source.path}`,
      targetId: placement.target.id,
      targetKind: placement.target.kind,
      textureKey: sprite.texture.key,
    };

    this.themedWorldVisuals.push(debugVisual);
    this.registerVisualThemeWorldSpriteAnimation({
      animation: placement.animation,
      debugVisual,
      sprite,
      visualSprite,
    });

    return sprite;
  }

  private resolveInitialVisualThemeWorldSpriteFrame(
    placement: VisualWorldSpriteManifest,
  ): VisualWorldSpriteFrame | undefined {
    if (!placement.animation) {
      return placement.frame;
    }

    return resolveVisualWorldSpriteAnimationFrame(
      placement.animation,
      this.time.now,
      this.settings.reducedMotion,
    ).frame;
  }

  private registerVisualThemeWorldSpriteAnimation({
    animation,
    debugVisual,
    sprite,
    visualSprite,
  }: {
    animation: VisualWorldSpriteAnimationManifest | undefined;
    debugVisual: DebugWorldVisual;
    sprite: Phaser.GameObjects.Image;
    visualSprite: VisualSpriteManifest;
  }): void {
    if (!animation) {
      return;
    }

    const frameState = resolveVisualWorldSpriteAnimationFrame(
      animation,
      this.time.now,
      this.settings.reducedMotion,
    );

    debugVisual.animation = this.getWorldSpriteAnimationDebugState(
      animation,
      frameState,
    );

    this.animatedWorldSprites.push({
      animation,
      currentFrame: frameState.frame,
      debugVisual,
      sprite,
      visualSprite,
    });
  }

  private updateVisualThemeWorldSpriteAnimations(): void {
    for (const runtime of this.animatedWorldSprites) {
      const frameState = resolveVisualWorldSpriteAnimationFrame(
        runtime.animation,
        this.time.now,
        this.settings.reducedMotion,
      );

      if (runtime.currentFrame !== frameState.frame) {
        const texture = this.resolveVisualThemeTexture(
          runtime.visualSprite,
          frameState.frame,
        );

        if (texture) {
          runtime.sprite.setTexture(texture.textureKey, texture.frame);
          runtime.currentFrame = frameState.frame;
          runtime.debugVisual.atlasFrameKey = texture.atlasFrameKey;
          runtime.debugVisual.atlasId = texture.atlas?.id;
          runtime.debugVisual.fallbackReason = texture.fallbackReason;
          runtime.debugVisual.loadSource = texture.loadSource;
          runtime.debugVisual.textureKey = runtime.sprite.texture.key;
        }
      }

      runtime.debugVisual.frame = String(frameState.frame);
      runtime.debugVisual.animation = this.getWorldSpriteAnimationDebugState(
        runtime.animation,
        frameState,
      );
    }
  }

  private getWorldSpriteAnimationDebugState(
    animation: VisualWorldSpriteAnimationManifest,
    frameState: ReturnType<typeof resolveVisualWorldSpriteAnimationFrame>,
  ): DebugWorldVisual['animation'] {
    return {
      currentFrame: String(frameState.frame),
      currentFrameIndex: frameState.frameIndex,
      frameRate: animation.frameRate,
      frames: animation.frames.map((frame) => String(frame)),
      phaseOffsetMs: animation.phaseOffsetMs ?? 0,
      reducedMotionActive: frameState.reducedMotion,
      reducedMotionFrame:
        animation.reducedMotionFrame === undefined
          ? undefined
          : String(animation.reducedMotionFrame),
    };
  }

  private async ensureVisualPacksForZone(
    zone: FirstPlayableZone,
    includeStartup: boolean,
  ): Promise<void> {
    const packIds = this.visualTheme.assetPacks
      .filter((pack) =>
        includeStartup
          ? pack.loadPhase === 'startup' || this.visualPackTargetsZone(pack, zone)
          : this.visualPackTargetsZone(pack, zone),
      )
      .map((pack) => pack.id);

    await this.loadVisualThemePacks(packIds);
  }

  private visualPackTargetsZone(
    pack: VisualThemeAssetPackManifest,
    zone: FirstPlayableZone,
  ): boolean {
    if (pack.loadPhase === 'startup') {
      return false;
    }

    const visualZoneKind = this.getVisualZoneKind(zone);

    return (
      pack.zoneIds?.includes(zone.id) === true ||
      (visualZoneKind !== undefined &&
        pack.zoneKinds?.includes(visualZoneKind) === true)
    );
  }

  private getVisualZoneKind(zone: FirstPlayableZone): VisualZoneKind | undefined {
    if (
      zone.kind === 'city' ||
      zone.kind === 'metro' ||
      zone.kind === 'restaurant' ||
      zone.kind === 'nature'
    ) {
      return zone.kind;
    }

    return undefined;
  }

  private async loadVisualThemePacks(packIds: readonly string[]): Promise<void> {
    const requestedPackIds = [...new Set(packIds)];
    const inFlightLoads = requestedPackIds
      .map((packId) => this.visualPackLoadPromises.get(packId))
      .filter((promise): promise is Promise<void> => promise !== undefined);
    const uniquePackIds = requestedPackIds.filter(
      (packId) =>
        !this.loadedVisualPackIds.has(packId) &&
        !this.visualPackLoadPromises.has(packId),
    );
    const currentBatchLoads = [...new Set(this.visualPackLoadPromises.values())];

    if (uniquePackIds.length === 0) {
      await Promise.all(inFlightLoads);
      return;
    }

    if (currentBatchLoads.length > 0) {
      await Promise.all(currentBatchLoads);
      await this.loadVisualThemePacks(packIds);
      return;
    }

    const loadPromise = this.loadVisualThemePackBatch(uniquePackIds);
    uniquePackIds.forEach((packId) => {
      this.visualPackLoadPromises.set(packId, loadPromise);
    });

    try {
      await Promise.all([...inFlightLoads, loadPromise]);
    } finally {
      uniquePackIds.forEach((packId) => {
        if (this.visualPackLoadPromises.get(packId) === loadPromise) {
          this.visualPackLoadPromises.delete(packId);
        }
      });
    }
  }

  private async loadVisualThemePackBatch(
    uniquePackIds: readonly string[],
  ): Promise<void> {
    if (uniquePackIds.length === 0) {
      return;
    }

    let queuedAssetCount = 0;

    for (const packId of uniquePackIds) {
      const pack = this.getVisualThemeAssetPack(packId);
      const loader = this.visualThemeAssetPackLoaders[packId];

      if (!pack || !loader) {
        this.failedVisualPackReasons.set(
          packId,
          'Missing visual asset pack loader.',
        );
        this.loadedVisualPackIds.add(packId);
        continue;
      }

      this.loadingVisualPackIds.add(packId);

      try {
        const runtimePack = await loader();
        queuedAssetCount += this.queueVisualThemeRuntimePack(pack, runtimePack);
        this.loadedVisualPackIds.add(packId);
      } catch (error) {
        this.failedVisualPackReasons.set(
          packId,
          error instanceof Error ? error.message : String(error),
        );
        this.loadedVisualPackIds.add(packId);
      } finally {
        this.loadingVisualPackIds.delete(packId);
      }
    }

    if (queuedAssetCount > 0) {
      await this.startQueuedVisualThemeLoad();
      this.applyPixelTextureFiltering();
    }
  }

  private queueVisualThemeRuntimePack(
    pack: VisualThemeAssetPackManifest,
    runtimePack: {
      readonly id: string;
      readonly sprites?: Readonly<Record<string, string>>;
      readonly atlases?: Readonly<
        Record<
          string,
          {
            readonly imageRuntimeUrl: string;
            readonly metadataRuntimeUrl: string;
          }
        >
      >;
    },
  ): number {
    let queuedAssetCount = 0;
    const missingRuntimeEntries: string[] = [];

    if (runtimePack.id !== pack.id) {
      this.failedVisualPackReasons.set(
        pack.id,
        `Runtime pack id '${runtimePack.id}' does not match manifest pack id '${pack.id}'.`,
      );
      return 0;
    }

    for (const atlasId of pack.atlasIds ?? []) {
      if (this.textures.exists(atlasId)) {
        continue;
      }

      const atlasRuntime = runtimePack.atlases?.[atlasId];
      if (!atlasRuntime) {
        missingRuntimeEntries.push(`atlas:${atlasId}`);
        continue;
      }

      this.load.atlas(
        atlasId,
        atlasRuntime.imageRuntimeUrl,
        atlasRuntime.metadataRuntimeUrl,
      );
      queuedAssetCount += 1;
    }

    for (const spriteId of pack.spriteIds ?? []) {
      const sprite = this.getVisualThemeSprite(spriteId);

      if (!sprite || sprite.atlas || this.textures.exists(sprite.id)) {
        continue;
      }

      const runtimeUrl = runtimePack.sprites?.[sprite.id];
      if (!runtimeUrl) {
        missingRuntimeEntries.push(`sprite:${sprite.id}`);
        continue;
      }

      const frameSize = this.getSpriteSheetFrameSize(sprite);

      if (frameSize) {
        this.load.spritesheet(sprite.id, runtimeUrl, frameSize);
      } else {
        this.load.image(sprite.id, runtimeUrl);
      }
      queuedAssetCount += 1;
    }

    if (missingRuntimeEntries.length > 0) {
      this.failedVisualPackReasons.set(
        pack.id,
        `Missing runtime URL entries: ${missingRuntimeEntries.join(', ')}.`,
      );
    }

    return queuedAssetCount;
  }

  private startQueuedVisualThemeLoad(): Promise<void> {
    return new Promise((resolve) => {
      this.load.once(Phaser.Loader.Events.COMPLETE, () => {
        resolve();
      });
      this.load.start();
    });
  }

  private ensureMissingVisualTexture(): void {
    if (this.textures.exists(MISSING_VISUAL_TEXTURE_ID)) {
      return;
    }

    const graphics = this.add.graphics().setVisible(false);
    graphics.fillStyle(0xff4fd8, 1);
    graphics.fillRect(0, 0, 32, 32);
    graphics.fillStyle(0x151515, 1);
    graphics.fillRect(4, 4, 24, 24);
    graphics.lineStyle(3, 0x7df9ff, 1);
    graphics.lineBetween(5, 5, 27, 27);
    graphics.lineBetween(27, 5, 5, 27);
    graphics.generateTexture(MISSING_VISUAL_TEXTURE_ID, 32, 32);
    graphics.destroy();
    this.textures
      .get(MISSING_VISUAL_TEXTURE_ID)
      .setFilter(Phaser.Textures.FilterMode.NEAREST);
  }

  private applyPixelTextureFiltering(): void {
    for (const atlas of this.visualTheme.atlases) {
      if (!this.textures.exists(atlas.id)) {
        continue;
      }

      this.textures.get(atlas.id).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }

    for (const sprite of this.visualTheme.sprites) {
      if (!this.textures.exists(sprite.id)) {
        continue;
      }

      this.textures.get(sprite.id).setFilter(Phaser.Textures.FilterMode.NEAREST);
    }
  }

  private getSpriteSheetFrameSize(
    sprite: VisualSpriteManifest,
  ): { frameHeight: number; frameWidth: number } | undefined {
    if (sprite.frameSize) {
      return {
        frameHeight: sprite.frameSize.height,
        frameWidth: sprite.frameSize.width,
      };
    }

    const match = sprite.id.match(/-(\d+)x(\d+)-sheet$/);

    if (!match) {
      return undefined;
    }

    return {
      frameHeight: Number(match[2]),
      frameWidth: Number(match[1]),
    };
  }

  private getVisualThemeSprite(
    assetId: string,
  ): VisualSpriteManifest | undefined {
    return this.visualTheme.sprites.find((sprite) => sprite.id === assetId);
  }

  private resolveVisualThemeTexture(
    sprite: VisualSpriteManifest,
    frame?: number | string,
    options: { readonly allowFallback: boolean } = { allowFallback: true },
  ): VisualThemeTextureResolution | undefined {
    if (sprite.atlas) {
      const atlas = this.getVisualThemeAtlas(sprite.atlas.atlasId);
      const atlasFrameKey = this.resolveVisualThemeAtlasFrameKey(sprite, frame);

      if (
        atlas &&
        this.textures.exists(atlas.id) &&
        this.textures.get(atlas.id).has(atlasFrameKey)
      ) {
        return {
          atlas,
          atlasFrameKey,
          frame: atlasFrameKey,
          loadSource: 'atlas',
          textureKey: atlas.id,
        };
      }
    }

    if (!this.textures.exists(sprite.id)) {
      if (!options.allowFallback) {
        return undefined;
      }

      const pack = this.getVisualThemeAssetPackForSprite(sprite.id);
      if (pack?.fallback?.kind === 'skip') {
        return undefined;
      }

      const fallbackReason =
        pack?.fallback?.reason ??
        this.failedVisualPackReasons.get(pack?.id ?? '') ??
        'Visual asset texture missing; rendering placeholder.';

      this.ensureMissingVisualTexture();

      return {
        fallbackReason,
        frame: undefined,
        loadSource: 'missing',
        textureKey: MISSING_VISUAL_TEXTURE_ID,
      };
    }

    return {
      frame,
      loadSource: 'direct-png',
      textureKey: sprite.id,
    };
  }

  private resolveVisualThemeAtlasFrameKey(
    sprite: VisualSpriteManifest,
    frame?: number | string,
  ): string {
    if (!sprite.atlas || frame === undefined) {
      return sprite.atlas?.frameKey ?? String(frame);
    }

    if (typeof frame === 'number') {
      return `${sprite.atlas.frameKey}/frame-${frame
        .toString()
        .padStart(4, '0')}`;
    }

    return frame;
  }

  private getVisualThemeAtlas(
    atlasId: string,
  ): VisualThemeAtlasManifest | undefined {
    return this.visualTheme.atlases.find((atlas) => atlas.id === atlasId);
  }

  private getVisualThemeAssetPack(
    packId: string,
  ): VisualThemeAssetPackManifest | undefined {
    return this.visualTheme.assetPacks.find((pack) => pack.id === packId);
  }

  private getVisualThemeAssetPackForSprite(
    spriteId: string,
  ): VisualThemeAssetPackManifest | undefined {
    return this.visualTheme.assetPacks.find((pack) =>
      pack.spriteIds?.includes(spriteId),
    );
  }

  private getVisualThemeAssetPackForAtlas(
    atlasId: string,
  ): VisualThemeAssetPackManifest | undefined {
    return this.visualTheme.assetPacks.find((pack) =>
      pack.atlasIds?.includes(atlasId),
    );
  }

  private createPlayer(position: Vector3State): void {
    const player = this.appearanceStyle;
    const { player: visualPlayer } = this.visualTheme;
    const inkColor = this.themeColorNumber('ink', 0x1d2732);

    this.player = this.add.container(position.x, position.y);
    this.playerShadow = this.add.ellipse(
      0,
      24,
      58,
      18,
      visualPlayer.shadowColor,
      0.28,
    );
    const useApprovedPlayerSprite = this.textures.exists(PLAYER_IDLE_SPRITE_ID);
    this.playerSprite = useApprovedPlayerSprite
      ? this.add
          .sprite(0, -6, PLAYER_IDLE_SPRITE_ID)
          .setOrigin(0.5, 0.76)
          .setScale(PLAYER_SPRITE_SCALE)
      : undefined;
    this.playerTail = this.add
      .triangle(-30, 4, 0, 0, 20, 10, 0, 20, player.wingColor)
      .setStrokeStyle(3, inkColor, 0.88);
    this.playerBody = this.add
      .ellipse(0, 0, 56, 38, player.bodyColor)
      .setStrokeStyle(3, inkColor, 0.9);
    this.playerBodyHighlight = this.add.rectangle(
      -12,
      -10,
      24,
      6,
      this.shadeColor(player.bodyColor, 0.24),
      0.72,
    );
    this.playerHead = this.add
      .ellipse(27, -14, 34, 28, player.headColor)
      .setStrokeStyle(3, inkColor, 0.9);
    this.playerHeadHighlight = this.add.rectangle(
      22,
      -23,
      16,
      5,
      this.shadeColor(player.headColor, 0.22),
      0.72,
    );
    this.playerBeak = this.add.triangle(
      48,
      -14,
      0,
      0,
      22,
      8,
      0,
      16,
      visualPlayer.beakColor,
    ).setStrokeStyle(2, inkColor, 0.72);
    this.playerEye = this.add
      .circle(34, -19, 3, visualPlayer.eyeColor)
      .setStrokeStyle(1, this.themeColorNumber('cream', 0xfff8e8), 0.7);
    this.playerWing = this.add
      .ellipse(-6, 6, 34, 18, player.wingColor, 0.88)
      .setStrokeStyle(2, inkColor, 0.72);
    this.playerWingHighlight = this.add.rectangle(
      -8,
      1,
      16,
      4,
      this.shadeColor(player.wingColor, 0.2),
      0.62,
    );
    const leftLeg = this.add
      .line(-13, 26, 0, 0, -8, 18, visualPlayer.legColor)
      .setLineWidth(3);
    const rightLeg = this.add
      .line(11, 26, 0, 0, 8, 18, visualPlayer.legColor)
      .setLineWidth(3);
    this.playerBeret = this.add
      .ellipse(29, -31, 32, 12, player.beretColor)
      .setStrokeStyle(2, inkColor, 0.82);
    this.playerBeretHighlight = this.add.rectangle(
      21,
      -34,
      14,
      3,
      this.shadeColor(player.beretColor, 0.22),
      0.64,
    );
    const proceduralPlayerParts = [
      this.playerTail,
      this.playerBody,
      this.playerBodyHighlight,
      this.playerWing,
      this.playerWingHighlight,
      this.playerHead,
      this.playerHeadHighlight,
      this.playerBeak,
      this.playerEye,
      leftLeg,
      rightLeg,
    ];

    if (useApprovedPlayerSprite) {
      proceduralPlayerParts.forEach((part) => part.setVisible(false));
    }

    this.player.add([
      this.playerShadow,
      ...(this.playerSprite ? [this.playerSprite] : []),
      this.playerTail,
      this.playerBody,
      this.playerBodyHighlight,
      this.playerWing,
      this.playerWingHighlight,
      this.playerHead,
      this.playerHeadHighlight,
      this.playerBeak,
      this.playerEye,
      leftLeg,
      rightLeg,
      this.playerBeret,
      this.playerBeretHighlight,
    ]);
    this.updatePlayerDepth();
  }

  private createCameraTarget(position: Vector3State): void {
    this.cameraTarget = this.add.zone(position.x, position.y, 1, 1);
  }

  private getUiLayoutProfile(): UiLayoutProfile {
    const browserWidth =
      typeof window === 'undefined' ? VIEWPORT_WIDTH : window.innerWidth;
    const browserHeight =
      typeof window === 'undefined' ? VIEWPORT_HEIGHT : window.innerHeight;
    const mode =
      browserWidth <= PORTRAIT_UI_BREAKPOINT && browserHeight > browserWidth
        ? 'portrait'
        : 'standard';

    return {
      browserHeight,
      browserWidth,
      mode,
    };
  }

  private isPortraitUiLayout(): boolean {
    return this.getUiLayoutProfile().mode === 'portrait';
  }

  private createHud(): void {
    const layout = this.getUiLayoutProfile();
    const portrait = layout.mode === 'portrait';
    const accentColor = this.uiColor('accent', 'panelText', '#f0cf72');
    const bodyFont = this.uiFont('body');
    const dialogueFont = this.uiFont('dialogue', 'body');
    const headingFont = this.uiFont('heading');
    const panelTextColor = this.uiColor('panelText', 'promptPanel', '#fff8e8');
    const promptPanelColor = this.uiColor('promptPanel', 'overlayPanel', '#fff8e8');
    const promptTextColor = this.uiColor('promptText', 'panel', '#1d2732');
    const viewportWidth = portrait
      ? VIEWPORT_WIDTH
      : (
          typeof window === 'undefined'
            ? this.scale.width
            : Math.min(this.scale.width, window.innerWidth || this.scale.width)
        );
    const hudPanelWidth = portrait
      ? 920
      : Math.min(430, Math.max(300, viewportWidth - 40));
    const hudContentWidth = Math.max(260, hudPanelWidth - 38);
    const compactHud = !portrait && hudPanelWidth < 390;
    const hudPanelHeight = portrait ? 176 : compactHud ? 144 : 128;
    const hudHeadingFontSize = portrait ? '32px' : compactHud ? '16px' : '18px';
    const hudStatusFontSize = portrait ? '22px' : '14px';
    const hudObjectiveFontSize = portrait ? '27px' : compactHud ? '15px' : '17px';
    const hudInventoryFontSize = portrait ? '21px' : '13px';
    const hudInventoryY = portrait ? 138 : compactHud ? 120 : 104;
    const hudStampSize = portrait ? 30 : compactHud ? 20 : 22;
    const hudStampGap = portrait ? 6 : 4;
    const hudStampAssetIds = this.getThemedUiStampAssetIds(uiStampSetIds.hud);
    const hudStampStripWidth = this.getThemedUiStampStripWidth(
      hudStampAssetIds.length,
      hudStampSize,
      hudStampGap,
    );
    const hudTitleWidth = Math.max(112, hudContentWidth - hudStampStripWidth - 20);

    const hudPanel = this.add
      .container(20, 18)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH);
    hudPanel.add(
      this.createPanelBackground(
        hudPanelWidth,
        hudPanelHeight,
        'panel',
        'panelBorder',
        0.94,
      ),
    );
    hudPanel.add([
      this.createPixelDivider(18, 39, hudContentWidth, 'accent', 0.34),
      this.createPixelDivider(
        18,
        hudInventoryY - 6,
        hudContentWidth,
        'panelHighlight',
        0.2,
      ),
      this.createThemedUiStampStrip(
        hudPanelWidth - hudStampStripWidth - 16,
        12,
        hudStampSize,
        hudStampAssetIds,
        0.96,
        hudStampGap,
      ),
    ]);
    this.hudZoneText = this.add.text(18, 14, this.getZoneDisplayName(this.currentZone), {
      color: accentColor,
      fixedWidth: hudTitleWidth,
      fontFamily: headingFont,
      fontSize: hudHeadingFontSize,
      fontStyle: 'bold',
    });
    hudPanel.add(this.hudZoneText);
    this.hudQuestStatusText = this.add.text(18, 42, '', {
      color: panelTextColor,
      fontFamily: bodyFont,
      fontSize: hudStatusFontSize,
    });
    this.objectiveText = this.add.text(18, portrait ? 76 : 66, '', {
      color: panelTextColor,
      fixedWidth: hudContentWidth,
      fontFamily: bodyFont,
      fontSize: hudObjectiveFontSize,
      wordWrap: { width: hudContentWidth },
    });
    this.hudInventoryText = this.add.text(18, hudInventoryY, '', {
      color: panelTextColor,
      fixedWidth: hudContentWidth,
      fontFamily: bodyFont,
      fontSize: hudInventoryFontSize,
    });
    hudPanel.add([
      this.hudQuestStatusText,
      this.objectiveText,
      this.hudInventoryText,
    ]);

    const navPanelX = portrait ? 20 : 690;
    const navPanelY = portrait ? 210 : 18;
    const navPanelWidth = portrait ? 920 : 250;
    const navPanelHeight = portrait ? 88 : 128;
    const navPanel = this.add
      .container(navPanelX, navPanelY)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH);
    navPanel.add(this.createPanelBackground(navPanelWidth, navPanelHeight, 'panel', 'panelBorder', 0.94));
    const navRows = portrait
      ? [
          { x: 18, y: 48, width: 254 },
          { x: 326, y: 48, width: 254 },
          { x: 634, y: 48, width: 254 },
        ]
      : [
          { x: 16, y: 42, width: 218 },
          { x: 16, y: 70, width: 218 },
          { x: 16, y: 98, width: 218 },
        ];
    navPanel.add([
      this.createPixelDivider(18, 37, navPanelWidth - 36, 'accent', 0.34),
      ...navRows.map((row) =>
        this.add
          .rectangle(
            row.x,
            row.y - 2,
            row.width,
            portrait ? 30 : 22,
            this.uiHexColor('panelInset', 'slotFill', '#111820'),
            0.18,
          )
          .setOrigin(0),
      ),
    ]);
    this.hudKitTitleText = this.add.text(
      18,
      14,
      this.t(firstPlayableMessageIds.ui.kitTitle, 'Pigeon Kit'),
      {
        color: accentColor,
        fontFamily: headingFont,
        fontSize: portrait ? '26px' : '16px',
        fontStyle: 'bold',
      },
    );
    navPanel.add(this.hudKitTitleText);
    this.hudPanelNavTexts = {
      questLog: this.createHudNavText(
        portrait ? 24 : 18,
        portrait ? 48 : 44,
        'J',
        uiPanelMessageIds.questLog,
        'Quest',
        portrait ? '24px' : '15px',
        portrait ? 244 : 210,
      ),
      inventory: this.createHudNavText(
        portrait ? 332 : 18,
        portrait ? 48 : 72,
        'I',
        uiPanelMessageIds.inventory,
        'Bag',
        portrait ? '24px' : '15px',
        portrait ? 244 : 210,
      ),
      map: this.createHudNavText(
        portrait ? 640 : 18,
        portrait ? 48 : 100,
        'M',
        uiPanelMessageIds.map,
        'Map',
        portrait ? '24px' : '15px',
        portrait ? 244 : 210,
      ),
    };
    navPanel.add(Object.values(this.hudPanelNavTexts));

    this.promptText = this.add
      .text(480, portrait ? 502 : 500, '', {
        align: 'center',
        backgroundColor: promptPanelColor,
        color: promptTextColor,
        fixedWidth: portrait ? 880 : 520,
        fontFamily: bodyFont,
        fontSize: portrait ? '32px' : '18px',
        fontStyle: 'bold',
        padding: portrait ? { x: 18, y: 12 } : { x: 14, y: 10 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 1)
      .setShadow(
        4,
        4,
        this.uiColor('promptShadow', 'overlayBackdrop', '#111820'),
        0,
        true,
        true,
      )
      .setVisible(false);

    this.dialoguePanel = this.add
      .container(480, portrait ? 414 : 430)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 2)
      .setVisible(false);
    const dialoguePanelWidth = portrait ? 900 : 820;
    const dialoguePanelHeight = portrait ? 174 : 138;
    const dialoguePanelLeft = -dialoguePanelWidth / 2;
    const dialoguePanelTop = -dialoguePanelHeight / 2;
    const dialogueSpeakerX = portrait ? -326 : -292;
    const dialogueTextWidth = portrait ? 760 : 650;
    const dialogueStampSize = portrait ? 15 : 14;
    const dialogueStampGap = 2;
    const dialogueStampAssetIds = this.getThemedUiStampAssetIds(
      uiStampSetIds.dialogue,
    );
    this.dialoguePanel.add([
      this.createPanelBackground(dialoguePanelWidth, dialoguePanelHeight, 'panel', 'panelBorder', 0.97).setPosition(dialoguePanelLeft, dialoguePanelTop),
      this.add
        .rectangle(dialoguePanelLeft + 18, dialoguePanelTop + 17, 86, dialoguePanelHeight - 42, this.uiHexColor('promptPanel', 'overlayPanel', '#fff8e8'), 0.96)
        .setOrigin(0)
        .setStrokeStyle(3, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.82),
      this.add
        .rectangle(dialoguePanelLeft + 28, dialoguePanelTop + 27, 12, 12, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.78)
        .setOrigin(0),
      this.add
        .rectangle(dialoguePanelLeft + 82, dialoguePanelTop + dialoguePanelHeight - 47, 12, 12, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.58)
        .setOrigin(0),
      this.add
        .rectangle(dialogueSpeakerX - 8, dialoguePanelTop + 17, 3, dialoguePanelHeight - 42, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.62)
        .setOrigin(0),
      this.createThemedUiStampStrip(
        dialoguePanelLeft + 20,
        dialoguePanelTop + (portrait ? 118 : 96),
        dialogueStampSize,
        dialogueStampAssetIds,
        0.94,
        dialogueStampGap,
      ),
      this.add.text(
        dialoguePanelLeft + 60,
        dialoguePanelTop + 33,
        this.t(firstPlayableMessageIds.ui.brandParis, 'PARIS'),
        {
          align: 'center',
          color: promptTextColor,
          fixedWidth: 76,
          fontFamily: headingFont,
          fontSize: '12px',
          fontStyle: 'bold',
        },
      ).setOrigin(0.5),
      this.add.text(
        dialoguePanelLeft + 60,
        dialoguePanelTop + 65,
        this.t(firstPlayableMessageIds.ui.brandPigeon, 'PIGEON'),
        {
          align: 'center',
          color: promptTextColor,
          fixedWidth: 76,
          fontFamily: headingFont,
          fontSize: '12px',
          fontStyle: 'bold',
        },
      ).setOrigin(0.5),
    ]);
    this.dialogueSpeaker = this.add.text(dialogueSpeakerX, dialoguePanelTop + 18, '', {
      color: accentColor,
      fontFamily: dialogueFont,
      fontSize: portrait ? '27px' : '18px',
      fontStyle: 'bold',
    });
    this.dialogueText = this.add.text(dialogueSpeakerX, dialoguePanelTop + (portrait ? 58 : 47), '', {
      color: panelTextColor,
      fontFamily: dialogueFont,
      fontSize: portrait ? '28px' : '18px',
      lineSpacing: portrait ? 8 : 5,
      wordWrap: { width: dialogueTextWidth },
    });
    this.dialoguePanel.add([this.dialogueSpeaker, this.dialogueText]);

    this.questLogPanel = this.createQuestLogPanel().setVisible(false);
    this.inventoryPanel = this.createInventoryPanel().setVisible(false);
    this.mapPanel = this.createMapPanel().setVisible(false);

    this.completionOverlay = this.createOverlay(
      this.t(firstPlayableMessageIds.ui.completionTitle, 'First playable complete'),
      this.t(
        firstPlayableMessageIds.ui.completionBody,
        'Madame Brioche declares you an accredited crumb courier. Press R to restart.',
      ),
    ).setVisible(this.isAdventureComplete());

    this.pauseOverlay = this.createPauseOverlay().setVisible(false);
  }

  private createPanelBackground(
    width: number,
    height: number,
    fillColorId: string,
    strokeColorId: string,
    alpha: number,
  ): Phaser.GameObjects.Container {
    const borderColor = this.uiHexColor(strokeColorId, 'accent', '#f0cf72');
    const fillColor = this.uiHexColor(fillColorId, 'panel', '#1d2732');
    const highlightColor = this.uiHexColor('panelHighlight', 'promptPanel', '#fff8e8');
    const shadowColor = this.uiHexColor('panelShadow', 'overlayBackdrop', '#111820');
    const panel = this.add.container(0, 0);
    const innerWidth = Math.max(0, width - 8);
    const innerHeight = Math.max(0, height - 8);
    const accentBlockSize = Math.min(12, Math.max(4, Math.floor(height / 8)));

    panel.add([
      this.add.rectangle(5, 5, width, height, shadowColor, 0.32).setOrigin(0),
      this.add.rectangle(0, 0, width, height, borderColor, alpha).setOrigin(0),
      this.add.rectangle(4, 4, innerWidth, innerHeight, fillColor, alpha).setOrigin(0),
      this.add.rectangle(8, 8, Math.max(0, width - 16), 2, highlightColor, 0.18).setOrigin(0),
      this.add.rectangle(8, height - 10, Math.max(0, width - 16), 2, shadowColor, 0.34).setOrigin(0),
      this.add.rectangle(8, 8, accentBlockSize, accentBlockSize, borderColor, 0.82).setOrigin(0),
      this.add
        .rectangle(
          width - 8 - accentBlockSize,
          height - 8 - accentBlockSize,
          accentBlockSize,
          accentBlockSize,
          borderColor,
          0.46,
        )
        .setOrigin(0),
    ]);

    return panel;
  }

  private createPixelDivider(
    x: number,
    y: number,
    width: number,
    colorId: string,
    alpha: number,
  ): Phaser.GameObjects.Rectangle {
    return this.add
      .rectangle(x, y, width, 2, this.uiHexColor(colorId, 'accent', '#f0cf72'), alpha)
      .setOrigin(0);
  }

  private createThemedUiStamp(
    x: number,
    y: number,
    size: number,
    assetId: string,
    alpha: number,
  ): Phaser.GameObjects.Container {
    const stamp = this.add.container(x, y).setAlpha(alpha);
    const borderColor = this.uiHexColor('accent', 'accent', '#f0cf72');
    const fillColor = this.uiHexColor('promptPanel', 'overlayPanel', '#fff8e8');
    const shadowColor = this.uiHexColor('panelShadow', 'overlayBackdrop', '#111820');
    const inset = Math.max(4, Math.round(size * 0.12));
    const iconSize = Math.max(12, size - inset * 2);

    stamp.add([
      this.add.rectangle(3, 3, size, size, shadowColor, 0.26).setOrigin(0),
      this.add.rectangle(0, 0, size, size, borderColor, 0.9).setOrigin(0),
      this.add
        .rectangle(inset, inset, size - inset * 2, size - inset * 2, fillColor, 0.96)
        .setOrigin(0),
      this.add
        .rectangle(size - inset - 3, inset, 3, size - inset * 2, borderColor, 0.32)
        .setOrigin(0),
    ]);

    const sprite = this.getVisualThemeSprite(assetId);
    const texture = sprite
      ? this.resolveVisualThemeTexture(sprite, undefined, { allowFallback: false })
      : undefined;

    if (texture) {
      stamp.add(
        this.add
          .image(size / 2, size / 2, texture.textureKey, texture.frame)
          .setDisplaySize(iconSize, iconSize)
          .setOrigin(0.5),
      );
    } else {
      stamp.add(
        this.add
          .rectangle(size / 2, size / 2, iconSize, iconSize, borderColor, 0.38)
          .setOrigin(0.5),
      );
    }

    return stamp;
  }

  private createThemedUiStampStrip(
    x: number,
    y: number,
    size: number,
    assetIds: readonly string[],
    alpha: number,
    gap: number,
  ): Phaser.GameObjects.Container {
    const strip = this.add.container(x, y);

    assetIds.forEach((assetId, index) => {
      strip.add(
        this.createThemedUiStamp(
          index * (size + gap),
          0,
          size,
          assetId,
          alpha,
        ),
      );
    });

    return strip;
  }

  private getThemedUiStampAssetIds(setId: string): readonly string[] {
    return this.visualTheme.uiAssetSets.find((assetSet) => assetSet.id === setId)
      ?.spriteIds ?? [];
  }

  private getThemedUiStampStripWidth(
    assetCount: number,
    size: number,
    gap: number,
  ): number {
    return assetCount * size + Math.max(0, assetCount - 1) * gap;
  }

  private createHudNavText(
    x: number,
    y: number,
    key: string,
    labelId: MessageId,
    labelFallback: string,
    fontSize = '15px',
    fixedWidth = 210,
  ): Phaser.GameObjects.Text {
    return this.add.text(x, y, `${key}  ${this.t(labelId, labelFallback)}`, {
      color: this.uiColor('panelText', 'promptPanel', '#fff8e8'),
      fixedWidth,
      fontFamily: this.uiFont('body'),
      fontSize,
      fontStyle: 'bold',
      padding: { x: 4, y: 2 },
    });
  }

  private createQuestLogPanel(): Phaser.GameObjects.Container {
    const portrait = this.isPortraitUiLayout();
    const accentColor = this.uiColor('accent', 'panelText', '#f0cf72');
    const bodyFont = this.uiFont('body');
    const headingFont = this.uiFont('heading');
    const panelTextColor = this.uiColor('panelText', 'promptPanel', '#fff8e8');
    const panelX = portrait ? 24 : 92;
    const panelY = portrait ? 34 : 82;
    const panelWidth = portrait ? 912 : 776;
    const panelHeight = portrait ? 472 : 360;
    const innerWidth = portrait ? 856 : 720;
    const summaryWidth = portrait ? 848 : 712;
    const entryWidth = portrait ? 812 : 672;
    const entryY = portrait ? 134 : 124;
    const entryStep = portrait ? 58 : 36;
    const entryHeight = portrait ? 46 : 28;
    const headerStampSize = portrait ? 28 : 20;
    const headerStampGap = portrait ? 5 : 4;
    const questLogStampAssetIds = this.getThemedUiStampAssetIds(
      uiStampSetIds.questLog,
    );
    const headerStampStripWidth = this.getThemedUiStampStripWidth(
      questLogStampAssetIds.length,
      headerStampSize,
      headerStampGap,
    );
    const headerTitleWidth = innerWidth - headerStampStripWidth - 20;
    const panel = this.add
      .container(panelX, panelY)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 5);

    panel.add(this.createPanelBackground(panelWidth, panelHeight, 'panel', 'panelBorder', 1));
    panel.add([
      this.createPixelDivider(28, portrait ? 70 : 56, innerWidth, 'accent', 0.38),
      this.createPixelDivider(28, panelHeight - 56, innerWidth, 'panelHighlight', 0.18),
      this.createThemedUiStampStrip(
        panelWidth - headerStampStripWidth - 28,
        18,
        headerStampSize,
        questLogStampAssetIds,
        0.96,
        headerStampGap,
      ),
    ]);
    panel.add(
      Array.from({ length: 5 }, (_, index) =>
        this.add
          .rectangle(
            36,
            (portrait ? 126 : 118) + index * entryStep,
            portrait ? 844 : 704,
            entryHeight,
            this.uiHexColor('panelInset', 'slotFill', '#111820'),
            0.18,
          )
          .setOrigin(0)
          .setStrokeStyle(1, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.16),
      ),
    );
    panel.add(
      this.add.text(
        28,
        24,
        this.t(firstPlayableMessageIds.ui.pauseMenuQuestLog, 'Quest log', {
          keys: this.formatActionControls('questLog'),
        }),
        {
          color: accentColor,
          fixedWidth: headerTitleWidth,
          fontFamily: headingFont,
          fontSize: portrait ? '34px' : '24px',
          fontStyle: 'bold',
        },
      ),
    );
    panel.add(
      this.questLogSummaryText = this.add.text(28, portrait ? 78 : 62, '', {
        color: panelTextColor,
        fixedWidth: summaryWidth,
        fontFamily: bodyFont,
        fontSize: portrait ? '22px' : '15px',
        wordWrap: { width: summaryWidth },
      }),
    );

    this.questLogEntryTexts = Array.from({ length: 5 }, (_, index) => {
      return this.add.text(52, entryY + index * entryStep, '', {
        color: panelTextColor,
        fixedWidth: entryWidth,
        fontFamily: bodyFont,
        fontSize: portrait ? '20px' : '14px',
        fontStyle: 'bold',
        wordWrap: { width: entryWidth },
      });
    });
    panel.add(this.questLogEntryTexts);
    this.questLogFooterText = this.add.text(28, panelHeight - 42, '', {
      color: panelTextColor,
      fixedWidth: innerWidth,
      fontFamily: bodyFont,
      fontSize: portrait ? '22px' : '15px',
    });
    panel.add(this.questLogFooterText);

    return panel;
  }

  private createInventoryPanel(): Phaser.GameObjects.Container {
    const portrait = this.isPortraitUiLayout();
    const accentColor = this.uiColor('accent', 'panelText', '#f0cf72');
    const bodyFont = this.uiFont('body');
    const headingFont = this.uiFont('heading');
    const panelTextColor = this.uiColor('panelText', 'promptPanel', '#fff8e8');
    const panelX = portrait ? 24 : 112;
    const panelY = portrait ? 34 : 76;
    const panelWidth = portrait ? 912 : 736;
    const panelHeight = portrait ? 472 : 372;
    const innerWidth = portrait ? 856 : 680;
    const itemWidth = portrait ? 808 : 640;
    const itemY = portrait ? 124 : 112;
    const itemStep = portrait ? 60 : 42;
    const itemHeight = portrait ? 48 : 34;
    const headerStampSize = portrait ? 28 : 20;
    const headerStampGap = portrait ? 5 : 4;
    const inventoryStampAssetIds = this.getThemedUiStampAssetIds(
      uiStampSetIds.inventory,
    );
    const headerStampStripWidth = this.getThemedUiStampStripWidth(
      inventoryStampAssetIds.length,
      headerStampSize,
      headerStampGap,
    );
    const headerTitleWidth = innerWidth - headerStampStripWidth - 20;
    const panel = this.add
      .container(panelX, panelY)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 5);

    panel.add(this.createPanelBackground(panelWidth, panelHeight, 'panel', 'panelBorder', 1));
    panel.add([
      this.createPixelDivider(28, portrait ? 70 : 56, innerWidth, 'accent', 0.38),
      this.createPixelDivider(28, panelHeight - 68, innerWidth, 'panelHighlight', 0.18),
      this.createThemedUiStampStrip(
        panelWidth - headerStampStripWidth - 28,
        18,
        headerStampSize,
        inventoryStampAssetIds,
        0.96,
        headerStampGap,
      ),
    ]);
    panel.add(
      Array.from({ length: 5 }, (_, index) =>
        this.add
          .rectangle(
            30,
            (portrait ? 114 : 102) + index * itemStep,
            portrait ? 852 : 676,
            itemHeight,
            this.uiHexColor('panelInset', 'slotFill', '#111820'),
            0.18,
          )
          .setOrigin(0)
          .setStrokeStyle(1, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.14),
      ),
    );
    panel.add(
      this.add.text(28, 24, this.t(firstPlayableMessageIds.ui.inventoryTitle, 'Inventory'), {
        color: accentColor,
        fixedWidth: headerTitleWidth,
        fontFamily: headingFont,
        fontSize: portrait ? '34px' : '24px',
        fontStyle: 'bold',
      }),
    );
    panel.add(
      this.add.text(28, portrait ? 78 : 62, this.getEquipmentCatalogDisplayName(), {
        color: panelTextColor,
        fontFamily: bodyFont,
        fontSize: portrait ? '22px' : '15px',
      }),
    );

    this.inventoryItemTexts = Array.from({ length: 5 }, (_, index) => {
      return this.add.text(42, itemY + index * itemStep, '', {
        color: panelTextColor,
        fixedWidth: itemWidth,
        fontFamily: bodyFont,
        fontSize: portrait ? '22px' : '17px',
        fontStyle: 'bold',
        wordWrap: { width: itemWidth },
      });
    });
    panel.add(this.inventoryItemTexts);
    this.equipmentText = this.add.text(42, panelHeight - 54, '', {
      color: panelTextColor,
      fixedWidth: itemWidth,
      fontFamily: bodyFont,
      fontSize: portrait ? '20px' : '15px',
      wordWrap: { width: itemWidth },
    });
    panel.add(this.equipmentText);

    return panel;
  }

  private createMapPanel(): Phaser.GameObjects.Container {
    const portrait = this.isPortraitUiLayout();
    const accentColor = this.uiColor('accent', 'panelText', '#f0cf72');
    const bodyFont = this.uiFont('body');
    const headingFont = this.uiFont('heading');
    const panelTextColor = this.uiColor('panelText', 'promptPanel', '#fff8e8');
    const panelX = portrait ? 90 : 584;
    const panelY = portrait ? 38 : 156;
    const panelWidth = portrait ? 780 : 350;
    const panelHeight = portrait ? 460 : 356;
    const mapWidth = portrait ? 700 : 296;
    const mapHeight = portrait ? 286 : 178;
    const headerStampSize = portrait ? 24 : 18;
    const headerStampGap = portrait ? 5 : 4;
    const mapStampAssetIds = this.getThemedUiStampAssetIds(uiStampSetIds.map);
    const headerStampStripWidth = this.getThemedUiStampStripWidth(
      mapStampAssetIds.length,
      headerStampSize,
      headerStampGap,
    );
    const headerTitleWidth = mapWidth - headerStampStripWidth - 12;
    const panel = this.add
      .container(panelX, panelY)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 5);
    const mapBounds = {
      x: 26,
      y: portrait ? 98 : 88,
      width: mapWidth,
      height: mapHeight,
    };
    const mapZone = this.currentZone;
    const scaledMapWidth = mapZone.width;
    const scaledMapHeight = mapZone.height;
    this.mapScale = Math.min(
      mapBounds.width / scaledMapWidth,
      mapBounds.height / scaledMapHeight,
    );
    this.mapOriginX =
      mapBounds.x + (mapBounds.width - scaledMapWidth * this.mapScale) / 2;
    this.mapOriginY =
      mapBounds.y + (mapBounds.height - scaledMapHeight * this.mapScale) / 2;
    const renderedMapWidth = scaledMapWidth * this.mapScale;
    const renderedMapHeight = scaledMapHeight * this.mapScale;

    panel.add(this.createPanelBackground(panelWidth, panelHeight, 'panel', 'panelBorder', 1));
    panel.add([
      this.createPixelDivider(26, portrait ? 70 : 56, mapWidth, 'accent', 0.38),
      this.add
        .rectangle(
          mapBounds.x - 6,
          mapBounds.y - 6,
          mapBounds.width + 12,
          mapBounds.height + 12,
          this.uiHexColor('mapBorder', 'accent', '#f0cf72'),
          0.88,
        )
        .setOrigin(0),
      this.add
        .rectangle(
          mapBounds.x - 2,
          mapBounds.y - 2,
          mapBounds.width + 4,
          mapBounds.height + 4,
          this.uiHexColor('panelInset', 'slotFill', '#111820'),
          1,
        )
        .setOrigin(0),
      this.createThemedUiStampStrip(
        panelWidth - headerStampStripWidth - 26,
        18,
        headerStampSize,
        mapStampAssetIds,
        0.96,
        headerStampGap,
      ),
    ]);
    panel.add(
      this.add.text(26, 24, this.t(firstPlayableMessageIds.ui.mapTitle, 'Map'), {
        color: accentColor,
        fixedWidth: headerTitleWidth,
        fontFamily: headingFont,
        fontSize: portrait ? '34px' : '24px',
        fontStyle: 'bold',
      }),
    );
    panel.add(
      this.add.text(26, portrait ? 76 : 58, this.getZoneDisplayName(mapZone), {
        color: panelTextColor,
        fontFamily: bodyFont,
        fontSize: portrait ? '21px' : '15px',
      }),
    );
    panel.add(
      this.add
        .rectangle(
          this.mapOriginX,
          this.mapOriginY,
          renderedMapWidth,
          renderedMapHeight,
          this.getZoneGroundColor(mapZone),
          1,
        )
        .setOrigin(0)
        .setStrokeStyle(2, this.uiHexColor('mapInnerBorder', 'promptPanel', '#fff8e8'), 0.64),
    );
    panel.add(
      Array.from({ length: 3 }, (_, index) =>
        this.add
          .rectangle(
            this.mapOriginX + ((index + 1) * renderedMapWidth) / 4,
            this.mapOriginY,
            2,
            renderedMapHeight,
            this.uiHexColor('mapGrid', 'panel', '#1d2732'),
            0.22,
          )
          .setOrigin(0),
      ),
    );
    panel.add(
      Array.from({ length: 2 }, (_, index) =>
        this.add
          .rectangle(
            this.mapOriginX,
            this.mapOriginY + ((index + 1) * renderedMapHeight) / 3,
            renderedMapWidth,
            2,
            this.uiHexColor('mapGrid', 'panel', '#1d2732'),
            0.22,
          )
          .setOrigin(0),
      ),
    );

    mapZone.decorativeRects.forEach((rect) => {
      panel.add(this.createMapRect(rect, 0.65));
    });
    mapZone.blockers.forEach((rect) => {
      panel.add(this.createMapRect(rect, 0.9));
    });
    this.getZoneInteractables(mapZone).forEach((interactable) => {
      const point = this.mapPointFor(interactable.position);
      panel.add(
        this.add.circle(
          point.x,
          point.y,
          interactable.kind === 'npc' ? 4 : 3,
          interactable.kind === 'npc'
            ? this.uiHexColor('accent', 'accent', '#f0cf72')
            : this.uiHexColor('promptPanel', 'overlayPanel', '#fff8e8'),
          0.95,
        ),
      );
    });
    mapZone.exits.forEach((exit) => {
      const point = this.mapPointFor(exit.position);
      panel.add(
        this.add.circle(point.x, point.y, 3, this.uiHexColor('panel', 'promptText', '#1d2732'), 0.95),
      );
    });

    this.mapObjectiveMarker = this.add.ellipse(
      this.mapOriginX,
      this.mapOriginY,
      14,
      14,
      this.uiHexColor('accent', 'accent', '#f0cf72'),
      0.18,
    );
    this.mapObjectiveMarker.setStrokeStyle(2, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.98);
    this.mapPlayerMarker = this.add.ellipse(
      this.mapOriginX,
      this.mapOriginY,
      12,
      12,
      this.uiHexColor('promptPanel', 'overlayPanel', '#fff8e8'),
      1,
    );
    this.mapPlayerMarker.setStrokeStyle(2, this.uiHexColor('panel', 'promptText', '#1d2732'), 0.9);
    this.mapObjectiveText = this.add.text(26, portrait ? 398 : 294, '', {
      color: panelTextColor,
      fixedWidth: mapWidth,
      fontFamily: bodyFont,
      fontSize: portrait ? '21px' : '15px',
      wordWrap: { width: mapWidth },
    });
    panel.add([
      this.mapObjectiveMarker,
      this.mapPlayerMarker,
      this.mapObjectiveText,
    ]);

    return panel;
  }

  private createMapRect(
    rect: RectSpec,
    alpha: number,
  ): Phaser.GameObjects.Rectangle {
    return this.add
      .rectangle(
        this.mapOriginX + rect.x * this.mapScale,
        this.mapOriginY + rect.y * this.mapScale,
        Math.max(2, rect.width * this.mapScale),
        Math.max(2, rect.height * this.mapScale),
        rect.color,
        alpha,
      )
      .setOrigin(0);
  }

  private createPauseOverlay(): Phaser.GameObjects.Container {
    const portrait = this.isPortraitUiLayout();
    const bodyFont = this.uiFont('body');
    const headingFont = this.uiFont('heading');
    const overlayTextColor = this.uiColor('overlayText', 'panel', '#354148');
    const panelColor = this.uiColor('panel', 'promptText', '#1d2732');
    const panelWidth = portrait ? 880 : 580;
    const panelHeight = portrait ? 484 : 460;
    const panelX = (VIEWPORT_WIDTH - panelWidth) / 2;
    const panelY = portrait ? 28 : 40;
    const contentX = panelX + 32;
    const contentWidth = panelWidth - 64;
    const menuY = portrait ? 128 : 140;
    const settingsY = portrait ? 318 : 296;
    const pauseStampSize = portrait ? 28 : 22;
    const pauseStampGap = portrait ? 5 : 4;
    const pauseStampAssetIds = this.getThemedUiStampAssetIds(
      uiStampSetIds.pause,
    );
    const overlay = this.add
      .container(0, 0)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 10);
    const menuRows = this.getPauseMenuRows();

    this.settingsText = this.add.text(contentX, settingsY, '', {
      color: overlayTextColor,
      fixedWidth: contentWidth,
      fontFamily: bodyFont,
      fontSize: portrait ? '19px' : '13px',
      lineSpacing: portrait ? 4 : 2,
      wordWrap: { width: contentWidth },
    });

    overlay.add([
      this.add
        .rectangle(
          0,
          0,
          VIEWPORT_WIDTH,
          VIEWPORT_HEIGHT,
          this.uiHexColor('overlayBackdrop', 'panel', '#111820'),
          0.72,
        )
        .setOrigin(0),
      this.createPanelBackground(panelWidth, panelHeight, 'overlayPanel', 'panel', 0.98).setPosition(panelX, panelY),
      this.createPixelDivider(contentX - 6, portrait ? 118 : 126, contentWidth + 12, 'accent', 0.42),
      this.createPixelDivider(contentX - 6, portrait ? 306 : 278, contentWidth + 12, 'panel', 0.16),
      this.add
        .rectangle(contentX - 16, menuY - 6, contentWidth + 32, portrait ? 166 : 132, this.uiHexColor('panel', 'promptText', '#1d2732'), 0.07)
        .setOrigin(0)
        .setStrokeStyle(1, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.24),
      this.add
        .rectangle(contentX - 16, settingsY - 10, contentWidth + 32, portrait ? 158 : 184, this.uiHexColor('panel', 'promptText', '#1d2732'), 0.06)
        .setOrigin(0)
        .setStrokeStyle(1, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.18),
      this.createThemedUiStampStrip(
        contentX,
        panelY + (portrait ? 28 : 30),
        pauseStampSize,
        pauseStampAssetIds,
        0.98,
        pauseStampGap,
      ),
      this.add.text(
        480,
        portrait ? 86 : 98,
        this.t(firstPlayableMessageIds.ui.pauseTitle, 'Paused'),
        {
          align: 'center',
          color: panelColor,
          fixedWidth: contentWidth,
          fontFamily: headingFont,
          fontSize: portrait ? '44px' : '32px',
          fontStyle: 'bold',
        },
      ).setOrigin(0.5),
      this.add.text(contentX, menuY, menuRows.join('\n'), {
        color: overlayTextColor,
        fixedWidth: contentWidth,
        fontFamily: bodyFont,
        fontSize: portrait ? '25px' : '17px',
        fontStyle: 'bold',
        lineSpacing: portrait ? 10 : 8,
      }),
      this.settingsText,
    ]);

    this.updateSettingsUi();

    return overlay;
  }

  private createOverlay(
    title: string,
    body: string,
  ): Phaser.GameObjects.Container {
    const portrait = this.isPortraitUiLayout();
    const bodyFont = this.uiFont('body');
    const headingFont = this.uiFont('heading');
    const overlayTextColor = this.uiColor('overlayText', 'panel', '#354148');
    const panelColor = this.uiColor('panel', 'promptText', '#1d2732');
    const panelWidth = portrait ? 860 : 620;
    const panelHeight = portrait ? 228 : 180;
    const textWidth = portrait ? 760 : 560;
    const completionStampSize = portrait ? 26 : 22;
    const completionStampGap = portrait ? 5 : 4;
    const completionStampAssetIds = this.getThemedUiStampAssetIds(
      uiStampSetIds.completion,
    );
    const completionStampStripWidth = this.getThemedUiStampStripWidth(
      completionStampAssetIds.length,
      completionStampSize,
      completionStampGap,
    );
    const overlay = this.add
      .container(480, 270)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 10);
    overlay.add([
      this.add.rectangle(
        0,
        0,
        VIEWPORT_WIDTH,
        VIEWPORT_HEIGHT,
        this.uiHexColor('overlayBackdrop', 'panel', '#111820'),
        0.72,
      ),
      this.createPanelBackground(panelWidth, panelHeight, 'overlayPanel', 'panel', 0.96).setPosition(-panelWidth / 2, -panelHeight / 2),
      this.createPixelDivider(-textWidth / 2, portrait ? -24 : -14, textWidth, 'accent', 0.44),
      this.add
        .rectangle(-textWidth / 2, portrait ? 6 : 4, textWidth, portrait ? 96 : 72, this.uiHexColor('panel', 'promptText', '#1d2732'), 0.06)
        .setOrigin(0)
        .setStrokeStyle(1, this.uiHexColor('accent', 'accent', '#f0cf72'), 0.2),
      this.createThemedUiStampStrip(
        -completionStampStripWidth / 2,
        panelHeight / 2 - (portrait ? 44 : 36),
        completionStampSize,
        completionStampAssetIds,
        0.98,
        completionStampGap,
      ),
      this.add.text(0, portrait ? -58 : -44, title, {
        align: 'center',
        color: panelColor,
        fixedWidth: textWidth,
        fontFamily: headingFont,
        fontSize: portrait ? '40px' : '30px',
        fontStyle: 'bold',
      }).setOrigin(0.5),
      this.add.text(0, portrait ? 34 : 20, body, {
        align: 'center',
        color: overlayTextColor,
        fixedWidth: textWidth - 24,
        fontFamily: bodyFont,
        fontSize: portrait ? '26px' : '18px',
        wordWrap: { width: textWidth - 40 },
      }).setOrigin(0.5),
    ]);

    return overlay;
  }

  private uiColor(
    colorId: string,
    fallbackColorId: string,
    fallbackColor: string,
  ): string {
    const colors = this.visualTheme.uiSkin.colors as Readonly<
      Record<string, string | undefined>
    >;

    return colors[colorId] ?? colors[fallbackColorId] ?? fallbackColor;
  }

  private uiHexColor(
    colorId: string,
    fallbackColorId: string,
    fallbackColor: string,
  ): number {
    return Number.parseInt(
      this.uiColor(colorId, fallbackColorId, fallbackColor)
        .replace('#', '')
        .slice(0, 6),
      16,
    );
  }

  private uiFont(fontId: string, fallbackFontId = 'body'): string {
    const fonts = this.visualTheme.uiSkin.fontFamilies as Readonly<
      Record<string, string | undefined>
    >;

    return (
      fonts[fontId] ??
      fonts[fallbackFontId] ??
      'Arial, Helvetica, sans-serif'
    );
  }

  private themeColorString(colorId: string, fallback: string): string {
    return this.visualTheme.uiSkin.colors[colorId] ??
      this.visualTheme.palette[colorId] ??
      fallback;
  }

  private themeColorNumber(colorId: string, fallback: number): number {
    const color = this.themeColorString(
      colorId,
      `#${fallback.toString(16).padStart(6, '0')}`,
    );
    const parsedColor = Number.parseInt(color.replace('#', '').slice(0, 6), 16);

    return Number.isFinite(parsedColor) ? parsedColor : fallback;
  }

  private shadeColor(color: number, amount: number): number {
    const red = (color >> 16) & 0xff;
    const green = (color >> 8) & 0xff;
    const blue = color & 0xff;
    const shiftChannel = (channel: number): number => {
      const shifted = amount >= 0
        ? channel + (255 - channel) * amount
        : channel + channel * amount;

      return Phaser.Math.Clamp(Math.round(shifted), 0, 255);
    };

    return (shiftChannel(red) << 16) |
      (shiftChannel(green) << 8) |
      shiftChannel(blue);
  }

  private applySettings(): void {
    this.updateSettingsUi();

    if (!this.settings.subtitles) {
      this.dialoguePanel.setVisible(false);
    }

    if (this.settings.reducedMotion) {
      this.hopFlapUntil = 0;
      this.movementVelocity = { x: 0, y: 0 };
      this.movementSpeedRatio = 0;
    }

    this.cameras.main.setLerp(
      this.getCameraFollowLerp(),
      this.getCameraFollowLerp(),
    );
    this.updateCameraFocus();
  }

  private updateSettings(settings: GameSettings): void {
    const previousLanguage = this.settings.language;
    this.settings = saveGameSettings(settings);
    this.applySettings();

    if (previousLanguage !== this.settings.language) {
      this.refreshLocalizedUi();
    }
  }

  private refreshLocalizedUi(): void {
    this.hudZoneText?.setText(this.getZoneDisplayName(this.currentZone));
    this.hudKitTitleText?.setText(
      this.t(firstPlayableMessageIds.ui.kitTitle, 'Pigeon Kit'),
    );
    this.hudPanelNavTexts.questLog.setText(
      `J  ${this.t(uiPanelMessageIds.questLog, 'Quest')}`,
    );
    this.hudPanelNavTexts.inventory.setText(
      `I  ${this.t(uiPanelMessageIds.inventory, 'Bag')}`,
    );
    this.hudPanelNavTexts.map.setText(
      `M  ${this.t(uiPanelMessageIds.map, 'Map')}`,
    );
    this.updateQuestUi();
    this.rebuildMapPanel();
    this.updateSettingsUi();
  }

  private updateSettingsUi(): void {
    if (!this.settingsText) {
      return;
    }

    const volumeText = this.settings.volume.muted
      ? this.t(firstPlayableMessageIds.ui.statusMuted, 'Muted')
      : `${Math.round(this.settings.volume.master * 100)}%`;
    const subtitlesText = this.getOnOffText(this.settings.subtitles);
    const reducedMotionText = this.getOnOffText(this.settings.reducedMotion);
    const mutedText = this.getOnOffText(this.settings.volume.muted);

    this.settingsText.setText(
      [
        this.t(firstPlayableMessageIds.ui.settingsVolume, 'Volume: {volume}  [ / ]', {
          volume: volumeText,
        }),
        this.t(firstPlayableMessageIds.ui.settingsSubtitles, 'Subtitles: {status}  T', {
          status: subtitlesText,
        }),
        this.t(firstPlayableMessageIds.ui.settingsLanguage, 'Language: {language}  L', {
          language: this.getLanguageLabel(),
        }),
        this.t(
          firstPlayableMessageIds.ui.settingsReducedMotion,
          'Reduced motion: {status}  M',
          {
            status: reducedMotionText,
          },
        ),
        this.t(firstPlayableMessageIds.ui.settingsMute, 'Mute: {status}  V', {
          status: mutedText,
        }),
        '',
        this.t(firstPlayableMessageIds.ui.pauseMove, 'Move: {up} / {left} / {down} / {right}', {
          down: this.formatActionControls('moveDown'),
          left: this.formatActionControls('moveLeft'),
          right: this.formatActionControls('moveRight'),
          up: this.formatActionControls('moveUp'),
        }),
        this.t(firstPlayableMessageIds.ui.pauseInteract, 'Interact: {keys}', {
          keys: this.formatActionControls('interact'),
        }),
        this.t(firstPlayableMessageIds.ui.pauseHopFlap, 'Hop-flap: {keys}', {
          keys: this.formatActionControls('hopFlap'),
        }),
        this.t(
          firstPlayableMessageIds.ui.settingsPanels,
          'Panels: {questKeys} quest / {inventoryKeys} bag / {mapKeys} map',
          {
            inventoryKeys: this.formatActionControls('inventory'),
            mapKeys: this.formatActionControls('map'),
            questKeys: this.formatActionControls('questLog'),
          },
        ),
        this.t(
          firstPlayableMessageIds.ui.settingsPause,
          'Pause: {pauseKeys}    Restart: {restartKeys}',
          {
            pauseKeys: this.formatActionControls('pause'),
            restartKeys: this.formatActionControls('restart'),
          },
        ),
      ].join('\n'),
    );
  }

  private getLanguageLabel(): string {
    return this.settings.language === 'fr'
      ? this.t(firstPlayableMessageIds.ui.languageFrench, 'French')
      : this.t(firstPlayableMessageIds.ui.languageEnglish, 'English');
  }

  private formatActionControls(action: PlayerInputAction): string {
    return getKeyboardCodes(action, this.settings.controls.keyboard).join('/');
  }

  private getCameraFollowLerp(): number {
    return this.settings.reducedMotion ? 1 : CAMERA_FOLLOW_LERP;
  }

  private dispatchGenericContentEffects(
    effects: readonly GenericQuestAppliedEffect[],
  ): void {
    for (const { effect } of effects) {
      if (
        effect.type === 'emit_content_effect' &&
        effect.contentEffect.type === 'play-cue' &&
        effect.contentEffect.id
      ) {
        this.dispatchAudioEvent(effect.contentEffect.id);
      }
    }
  }

  private dispatchAudioEvent(eventId: string): void {
    const resolvedEvents = this.audioThemeRuntime.resolveCuesForEvent(eventId);
    const hasAudibleCue = resolvedEvents.some(
      (event) => getEffectiveAudioVolume(this.settings, event.bus.kind) > 0,
    );

    this.recentAudioEvent = this.createDebugAudioEvent(
      eventId,
      resolvedEvents,
      hasAudibleCue,
    );

    if (hasAudibleCue) {
      this.audioThemeRuntime.dispatchEvent(eventId);
    }
  }

  private createDebugAudioEvent(
    eventId: string,
    resolvedEvents: readonly ResolvedAudioEvent[],
    audible: boolean,
  ): DebugAudioEvent {
    return {
      audible,
      captions: resolvedEvents
        .map((event) => event.caption)
        .filter((caption): caption is string => Boolean(caption)),
      cueIds: resolvedEvents.map((event) => event.cue.id),
      eventId,
    };
  }

  private t(
    id: MessageId,
    fallback: string,
    variables?: MessageVariables,
  ): string {
    return localizeFirstPlayableMessage(
      id,
      this.settings?.language ?? 'en',
      fallback,
      variables,
    );
  }

  private getOnOffText(value: boolean): string {
    return value
      ? this.t(firstPlayableMessageIds.ui.statusOn, 'On')
      : this.t(firstPlayableMessageIds.ui.statusOff, 'Off');
  }

  private getZoneDisplayName(zone: FirstPlayableZone): string {
    return this.t(
      firstPlayableMessageIds.story.zoneTitle(zone.id),
      zone.displayName,
    );
  }

  private getZoneExitLabel(zoneId: string, exit: ContentPackZoneExit): string {
    return this.t(
      firstPlayableMessageIds.story.zoneExitLabel(zoneId, exit.id),
      exit.label,
    );
  }

  private getRectLabel(rect: RectSpec): string {
    return this.t(
      firstPlayableMessageIds.story.rectLabel(this.currentZone.id, rect.id),
      rect.label ?? '',
    );
  }

  private getInteractableDisplayName(interactable: StreetInteractable): string {
    return this.t(
      firstPlayableMessageIds.story.interactableName(interactable.id),
      interactable.name,
    );
  }

  private getQuestTitle(): string {
    return this.t(
      firstPlayableMessageIds.story.questTitle(crumbCourierQuest.id),
      crumbCourierQuest.title,
    );
  }

  private getTerraceQuestTitle(): string {
    return this.t(
      firstPlayableMessageIds.story.questTitle(terraceQuest.id),
      terraceQuest.title,
    );
  }

  private getQuestBibleQuestTitle(): string {
    const definition = getActiveQuestBibleDefinition(
      this.genericQuestRuntimeState,
    );

    return definition
      ? this.t(firstPlayableMessageIds.story.questTitle(definition.id), definition.title)
      : this.getTerraceQuestTitle();
  }

  private getActiveQuestTitle(): string {
    if (this.questState.status !== 'completed') {
      return this.getQuestTitle();
    }

    return isTerraceCompleted(this.terraceQuestState)
      ? this.getQuestBibleQuestTitle()
      : this.getTerraceQuestTitle();
  }

  private getActiveQuestStatusLabel(): string {
    if (this.questState.status !== 'completed') {
      return this.getQuestStatusLabel(this.questState.status);
    }

    if (!isTerraceCompleted(this.terraceQuestState)) {
      return this.getTerraceQuestStatusLabel(this.terraceQuestState.status);
    }

    const activeQuest = getActiveQuestBibleDefinition(
      this.genericQuestRuntimeState,
    );
    const status = activeQuest
      ? this.genericQuestRuntimeState.quests[activeQuest.id]?.status
      : undefined;

    return status ? this.getGenericQuestStatusLabel(status) : 'Complete';
  }

  private getActiveQuestObjectiveText(): string {
    if (this.questState.status !== 'completed') {
      return this.getQuestObjectiveText(this.questState.status);
    }

    if (!isTerraceCompleted(this.terraceQuestState)) {
      return this.getTerraceQuestObjectiveText(this.terraceQuestState.status);
    }

    const activeQuest = getActiveQuestBibleDefinition(
      this.genericQuestRuntimeState,
    );

    return activeQuest
      ? getQuestBibleObjectiveText(this.genericQuestRuntimeState, activeQuest.id)
      : 'Paris has accepted the pigeon route network.';
  }

  private getQuestStatusLabel(status: CrumbCourierQuestStatus): string {
    const fallback = {
      not_started: 'Available',
      accepted: 'Active',
      tag_collected: 'Delivery',
      completed: 'Complete',
    } as const satisfies Record<CrumbCourierQuestStatus, string>;

    return this.t(firstPlayableMessageIds.ui.questStatus(status), fallback[status]);
  }

  private getQuestObjectiveText(status: CrumbCourierQuestStatus): string {
    const objective = crumbCourierQuest.objectives.find(
      (candidate) => candidate.status === status,
    );

    return this.t(
      firstPlayableMessageIds.story.questObjective(crumbCourierQuest.id, status),
      objective?.text ?? '',
    );
  }

  private getTerraceQuestStatusLabel(status: TerraceQuestStatus): string {
    const fallback = {
      locked: 'Locked',
      available: 'Available',
      score_collected: 'Route table twelve',
      table_routed: 'Delivery',
      completed: 'Complete',
    } as const satisfies Record<TerraceQuestStatus, string>;

    return this.t(firstPlayableMessageIds.ui.questStatus(status), fallback[status]);
  }

  private getTerraceQuestObjectiveText(status: TerraceQuestStatus): string {
    return this.t(
      firstPlayableMessageIds.story.questObjective(terraceQuest.id, status),
      getTerraceObjectiveText(status),
    );
  }

  private getGenericQuestStatusLabel(status: string): string {
    const fallback = status
      .split('_')
      .map((word) => `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`)
      .join(' ');

    return this.t(firstPlayableMessageIds.ui.questStatus(status), fallback);
  }

  private getPauseMenuRows(): readonly string[] {
    return [
      this.t(firstPlayableMessageIds.ui.pauseMenuResume, '{keys}  Resume', {
        keys: this.formatActionControls('pause'),
      }),
      this.t(firstPlayableMessageIds.ui.pauseMenuQuestLog, '{keys}  Quest log', {
        keys: this.formatActionControls('questLog'),
      }),
      this.t(firstPlayableMessageIds.ui.pauseMenuInventory, '{keys}  Inventory', {
        keys: this.formatActionControls('inventory'),
      }),
      this.t(firstPlayableMessageIds.ui.pauseMenuMap, '{keys}  Map', {
        keys: this.formatActionControls('map'),
      }),
      this.t(firstPlayableMessageIds.ui.pauseMenuRestart, '{keys}  Restart', {
        keys: this.formatActionControls('restart'),
      }),
    ];
  }

  private getEquipmentCatalogDisplayName(): string {
    return this.t(
      firstPlayableMessageIds.item.catalogDisplayName(defaultEquipmentCatalog.id),
      defaultEquipmentCatalog.displayName,
    );
  }

  private getEquipmentSlotDisplayName(
    slotId: string,
    fallback: string,
  ): string {
    return this.t(
      firstPlayableMessageIds.item.slotDisplayName(slotId),
      fallback,
    );
  }

  private getItemDisplayName(item: ItemDefinition): string {
    return this.t(
      firstPlayableMessageIds.item.itemDisplayName(item.id),
      item.displayName,
    );
  }

  private getItemDescription(item: ItemDefinition): string {
    return this.t(
      firstPlayableMessageIds.item.itemDescription(item.id),
      item.description,
    );
  }

  private updateMovement(delta: number): void {
    if (!this.settings.reducedMotion && this.wasActionJustDown('hopFlap')) {
      this.hopFlapUntil = this.time.now + HOP_FLAP_DURATION_MS;
    }

    const frame = resolveMovementFrame({
      currentVelocity: this.movementVelocity,
      deltaMs: delta,
      hopActive: this.isHopFlapping(),
      input: {
        down: this.isActionDown('moveDown'),
        left: this.isActionDown('moveLeft'),
        right: this.isActionDown('moveRight'),
        up: this.isActionDown('moveUp'),
      },
      tuning: MOVEMENT_TUNING,
    });

    this.movementVelocity = frame.velocity;
    this.movementSpeedRatio = frame.speedRatio;

    if (frame.intent.facing) {
      this.updateFacing(frame.intent.facing);
    }

    const movement = this.movePlayer(frame.delta.x, frame.delta.y);
    if (frame.intent.isMoving && (movement.blockedX || movement.blockedY)) {
      this.blockedFeedbackUntil = this.time.now + BLOCKED_FEEDBACK_MS;
    }

    if (frame.isMoving) {
      this.visualState = this.isHopFlapping() ? 'fly-hop' : 'walk';
      return;
    }

    this.visualState = 'idle';
  }

  private settleMovement(delta: number): void {
    const frame = resolveMovementFrame({
      currentVelocity: this.movementVelocity,
      deltaMs: delta,
      hopActive: false,
      input: {
        down: false,
        left: false,
        right: false,
        up: false,
      },
      tuning: MOVEMENT_TUNING,
    });

    this.movementVelocity = frame.velocity;
    this.movementSpeedRatio = frame.speedRatio;
    this.visualState = frame.isMoving ? this.visualState : 'idle';
  }

  private movePlayer(deltaX: number, deltaY: number): MovementCollisionResult {
    let moved = false;
    let blockedX = false;
    let blockedY = false;

    if (deltaX !== 0) {
      const nextX = Phaser.Math.Clamp(
        this.player.x + deltaX,
        PLAYER_FOOTPRINT.width / 2,
        this.currentZone.width - PLAYER_FOOTPRINT.width / 2,
      );

      if (nextX !== this.player.x && !this.wouldCollide(nextX, this.player.y)) {
        this.player.setX(nextX);
        moved = true;
      } else {
        blockedX = true;
      }
    }

    if (deltaY !== 0) {
      const nextY = Phaser.Math.Clamp(
        this.player.y + deltaY,
        PLAYER_FOOTPRINT.height / 2,
        this.currentZone.height - PLAYER_FOOTPRINT.height / 2,
      );

      if (nextY !== this.player.y && !this.wouldCollide(this.player.x, nextY)) {
        this.player.setY(nextY);
        moved = true;
      } else {
        blockedY = true;
      }
    }

    return { blockedX, blockedY, moved };
  }

  private wouldCollide(x: number, y: number): boolean {
    const footprint = new Phaser.Geom.Rectangle(
      x - PLAYER_FOOTPRINT.width / 2,
      y - PLAYER_FOOTPRINT.height / 2,
      PLAYER_FOOTPRINT.width,
      PLAYER_FOOTPRINT.height,
    );

    return this.blockers.some((blocker) =>
      Phaser.Geom.Intersects.RectangleToRectangle(footprint, blocker),
    );
  }

  private updateFacing(facing: FacingDirection): void {
    this.facing = facing;
  }

  private updateInteractionPrompt(): void {
    const previousTargetId = this.getActiveInteractionId(this.activeInteraction);
    const activeInteraction = this.getNearestInteraction();
    this.activeInteraction = activeInteraction;

    if (!activeInteraction) {
      this.promptText.setVisible(false);
      return;
    }

    if (this.isUiBlocking() || this.dialoguePanel.visible) {
      this.promptText.setVisible(false);
      return;
    }

    this.promptText
      .setText(
        this.t(firstPlayableMessageIds.ui.promptInteract, '{key} - {action}', {
          action: this.getActivePromptText(activeInteraction),
          key: 'E',
        }),
      )
      .setVisible(true);

    if (this.getActiveInteractionId(activeInteraction) !== previousTargetId) {
      this.dispatchAudioEvent(audioEventIds.interactionPrompt);
      this.prefetchExitVisualPacks(activeInteraction);
    }
  }

  private prefetchExitVisualPacks(activeInteraction: ActiveInteraction): void {
    if (activeInteraction.kind !== 'exit') {
      return;
    }

    const transition = resolveZoneExit(
      firstPlayableContent,
      this.currentZone.id,
      activeInteraction.exit.id,
    );

    void this.ensureVisualPacksForZone(transition.targetZone, false);
  }

  private getNearestInteraction(): ActiveInteraction | undefined {
    let nearest: ActiveInteraction | undefined;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const interactable of this.getZoneInteractables(this.currentZone)) {
      if (!this.isInteractableEnabled(interactable)) {
        continue;
      }

      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        interactable.position.x,
        interactable.position.y,
      );

      if (distance <= interactable.radius && distance < nearestDistance) {
        nearest = {
          kind: 'interactable',
          interactable,
        };
        nearestDistance = distance;
      }
    }

    for (const exit of this.currentZone.exits) {
      const distance = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        exit.position.x,
        exit.position.y,
      );

      if (distance <= exit.radius && distance <= nearestDistance) {
        nearest = {
          kind: 'exit',
          exit,
        };
        nearestDistance = distance;
      }
    }

    return nearest;
  }

  private isInteractableEnabled(interactable: StreetInteractable): boolean {
    if (interactable.zoneId !== this.currentZone.id) {
      return false;
    }

    if (interactable.id === 'item_chalk_tag') {
      return this.questState.status !== 'tag_collected' &&
        this.questState.status !== 'completed';
    }

    if (interactable.id === TERRACE_SCORE_ID) {
      return this.terraceQuestState.status === 'available';
    }

    if (interactable.id === TERRACE_TABLE_TWELVE_STAND_ID) {
      return (
        this.terraceQuestState.status === 'score_collected' &&
        !this.terraceQuestState.progressItems.includes(
          TERRACE_TABLE_TWELVE_STAND_ID,
        )
      );
    }

    if (interactable.id === TERRACE_UMBRELLA_COVER_ID) {
      return (
        this.terraceQuestState.status === 'score_collected' &&
        this.terraceQuestState.progressItems.includes(
          TERRACE_TABLE_TWELVE_STAND_ID,
        )
      );
    }

    if (interactable.id === TERRACE_STRIKE_STEWARD_ID) {
      return this.terraceQuestState.status === 'table_routed';
    }

    if (isQuestBibleInteractable(this.genericQuestRuntimeState, interactable)) {
      return (
        getQuestBibleInteractionEvent(
          this.genericQuestRuntimeState,
          interactable,
        ) !== undefined
      );
    }

    return true;
  }

  private getPromptText(interactable: StreetInteractable): string {
    const promptStatus = this.getInteractableStatusKey(
      interactable,
      interactable.promptByStatus,
    );
    const authoredPrompt = promptStatus
      ? this.t(
          firstPlayableMessageIds.story.interactablePrompt(
            interactable.id,
            promptStatus,
          ),
          interactable.promptByStatus?.[promptStatus] ?? '',
        )
      : undefined;

    if (authoredPrompt) {
      return authoredPrompt;
    }

    if (interactable.id === 'npc_cafe_owner') {
      return this.questState.status === 'tag_collected'
        ? 'deliver chalk tag'
        : 'talk to Madame Brioche';
    }

    if (interactable.id === 'item_chalk_tag') {
      return this.questState.status === 'accepted'
        ? 'pick up chalk tag'
        : 'inspect chalk tag';
    }

    return interactable.kind === 'npc'
      ? this.t(firstPlayableMessageIds.ui.promptTalkTo, 'talk to {name}', {
          name: this.getInteractableDisplayName(interactable),
        })
      : this.t(firstPlayableMessageIds.ui.promptInspect, 'inspect {name}', {
          name: this.getInteractableDisplayName(interactable).toLowerCase(),
        });
  }

  private getActivePromptText(activeInteraction: ActiveInteraction): string {
    if (activeInteraction.kind === 'exit') {
      return this.t(firstPlayableMessageIds.ui.promptExit, 'go to {label}', {
        label: this.getZoneExitLabel(this.currentZone.id, activeInteraction.exit),
      });
    }

    return this.getPromptText(activeInteraction.interactable);
  }

  private getActiveInteractionId(
    activeInteraction: ActiveInteraction | undefined,
  ): string | undefined {
    if (!activeInteraction) {
      return undefined;
    }

    return activeInteraction.kind === 'exit'
      ? activeInteraction.exit.id
      : activeInteraction.interactable.id;
  }

  private useActiveInteraction(): void {
    if (!this.activeInteraction) {
      return;
    }

    this.dispatchAudioEvent(audioEventIds.interactionConfirm);

    if (this.activeInteraction.kind === 'exit') {
      void this.useZoneExit(this.activeInteraction.exit);
      return;
    }

    const { interactable } = this.activeInteraction;

    if (interactable.id === 'npc_cafe_owner') {
      this.useCafeOwnerInteraction();
      return;
    }

    if (interactable.id === 'item_chalk_tag') {
      this.useChalkTagInteraction();
      return;
    }

    if (this.isTerraceInteractable(interactable.id)) {
      this.useTerraceQuestInteraction(interactable);
      return;
    }

    if (isQuestBibleInteractable(this.genericQuestRuntimeState, interactable)) {
      this.useQuestBibleInteraction(interactable);
      return;
    }

    if (interactable.id === 'prop_fountain') {
      this.dispatchAudioEvent(audioEventIds.fountainInspected);
    }

    const dialogueId = this.getInteractableDialogueId(interactable);

    if (dialogueId) {
      this.showDialogueById(dialogueId);
    }
  }

  private async useZoneExit(exit: ContentPackZoneExit): Promise<void> {
    if (this.zoneTransitionInProgress) {
      return;
    }

    const transition = resolveZoneExit(
      firstPlayableContent,
      this.currentZone.id,
      exit.id,
    );

    this.zoneTransitionInProgress = true;
    try {
      await this.ensureVisualPacksForZone(transition.targetZone, false);
      this.renderZone(transition.targetZone);
      this.player.setPosition(
        transition.targetSpawn.position.x,
        transition.targetSpawn.position.y,
      );
      this.updateFacing(transition.targetSpawn.facing);
      this.movementVelocity = { x: 0, y: 0 };
      this.movementSpeedRatio = 0;
      this.dialoguePanel.setVisible(false);
      this.hudZoneText?.setText(this.getZoneDisplayName(transition.targetZone));
      this.rebuildMapPanel();
      this.updateCameraFocus();
      this.updatePlayerDepth();
      this.updatePlayerVisuals();
      this.cameras.main.fadeIn(220, 21, 32, 51);
      this.dispatchZoneEnter(transition.targetZone);
      this.persistSnapshot();
    } finally {
      this.zoneTransitionInProgress = false;
    }
  }

  private useCafeOwnerInteraction(): void {
    if (this.questState.status === 'not_started') {
      this.questState = advanceCrumbCourier(this.questState, 'accept');
      this.showDialogueById('cafeIntro');
      this.dispatchAudioEvent(audioEventIds.crumbCourierAccepted);
      this.persistSnapshot();
      this.updateQuestUi();
      return;
    }

    if (this.questState.status === 'accepted') {
      this.showDialogueById('cafeReminder');
      return;
    }

    if (this.questState.status === 'tag_collected') {
      this.questState = advanceCrumbCourier(this.questState, 'return_tag');
      this.appearance = this.unlockBeretAppearance(this.appearance);
      this.appearanceStyle = this.resolveAppearanceStyle();
      this.inventory = grantInventoryItem(
        defaultEquipmentCatalog,
        this.inventory,
        CRUMB_COURIER_REWARD_ID,
      );
      this.equipment = this.equipBeret(this.inventory, this.equipment);
      this.showDialogueById('cafeComplete');
      this.dispatchAudioEvent(audioEventIds.crumbCourierCompleted);
      this.maybeUnlockTerraceQuest();
      this.maybeUnlockQuestBibleRuntime();
      this.persistSnapshot();
      this.updateQuestUi();
      this.updateBeretVisibility();
      this.completionOverlay.setVisible(this.isAdventureComplete());
      return;
    }

    this.showDialogueById('cafeAfterComplete');
  }

  private maybeUnlockTerraceQuest(): void {
    if (this.questState.status !== 'completed') {
      return;
    }

    const update = advanceTerraceQuestWithUpdate(
      this.terraceQuestState,
      'unlock',
    );

    if (update.state === this.terraceQuestState) {
      return;
    }

    this.terraceQuestState = update.state;
    this.dispatchGenericContentEffects(update.appliedEffects);
    this.updateTerraceScoreVisibility();
    this.maybeUnlockQuestBibleRuntime();
  }

  private maybeUnlockQuestBibleRuntime(): void {
    const update = this.syncQuestBibleRuntime(this.genericQuestRuntimeState);

    if (update.state === this.genericQuestRuntimeState) {
      return;
    }

    this.genericQuestRuntimeState = update.state;
    this.dispatchGenericContentEffects(update.appliedEffects);
  }

  private syncQuestBibleRuntime(
    state: GenericQuestRuntimeState,
  ): {
    readonly state: GenericQuestRuntimeState;
    readonly appliedEffects: readonly GenericQuestAppliedEffect[];
  } {
    return unlockQuestBibleRuntimeWithUpdate(
      withQuestBiblePrerequisiteRewards(
        state,
        createQuestBibleSeedRewards(this.questState, this.terraceQuestState),
      ),
    );
  }

  private unlockTerraceQuest(state: TerraceRuntimeState): TerraceRuntimeState {
    if (this.questState.status !== 'completed' || state.status !== 'locked') {
      return state;
    }

    return advanceTerraceQuest(state, 'unlock');
  }

  private useChalkTagInteraction(): void {
    if (this.questState.status !== 'accepted') {
      this.showDialogueById('chalkBeforeQuest');
      return;
    }

    this.questState = advanceCrumbCourier(this.questState, 'collect_tag');
    this.showDialogueById('chalkCollected');
    this.dispatchAudioEvent(audioEventIds.chalkTagCollected);
    this.updateChalkVisibility();
    this.persistSnapshot();
    this.updateQuestUi();
  }

  private useTerraceQuestInteraction(interactable: StreetInteractable): void {
    const previousState = this.terraceQuestState;
    let appliedEffects: readonly GenericQuestAppliedEffect[] = [];

    if (interactable.id === TERRACE_SCORE_ID) {
      const update = advanceTerraceQuestWithUpdate(this.terraceQuestState, {
        type: 'collect_score',
        itemId: interactable.id,
      });
      this.terraceQuestState = update.state;
      appliedEffects = update.appliedEffects;
    } else if (interactable.id === TERRACE_TABLE_TWELVE_STAND_ID) {
      const update = advanceTerraceQuestWithUpdate(this.terraceQuestState, {
        type: 'route_table',
        itemId: interactable.id,
      });
      this.terraceQuestState = update.state;
      appliedEffects = update.appliedEffects;
    } else if (interactable.id === TERRACE_UMBRELLA_COVER_ID) {
      const update = advanceTerraceQuestWithUpdate(this.terraceQuestState, {
        type: 'open_umbrella',
        itemId: interactable.id,
      });
      this.terraceQuestState = update.state;
      appliedEffects = update.appliedEffects;
    } else if (interactable.id === TERRACE_STRIKE_STEWARD_ID) {
      const update = advanceTerraceQuestWithUpdate(this.terraceQuestState, {
        type: 'deliver_score',
        stewardId: interactable.id,
      });
      this.terraceQuestState = update.state;
      appliedEffects = update.appliedEffects;
    }

    const dialogueId = this.getInteractableDialogueId(interactable);

    if (dialogueId) {
      this.showDialogueById(dialogueId);
    }

    if (this.terraceQuestState === previousState) {
      return;
    }

    this.dispatchGenericContentEffects(appliedEffects);
    this.maybeUnlockQuestBibleRuntime();
    this.updateTerraceScoreVisibility();
    this.persistSnapshot();
    this.updateQuestUi();
    this.completionOverlay.setVisible(this.isAdventureComplete());
  }

  private useQuestBibleInteraction(interactable: StreetInteractable): void {
    const event = getQuestBibleInteractionEvent(
      this.genericQuestRuntimeState,
      interactable,
    );

    if (!event) {
      const dialogueId = this.getInteractableDialogueId(interactable);

      if (dialogueId) {
        this.showDialogueById(dialogueId);
      }
      return;
    }

    const previousState = this.genericQuestRuntimeState;
    const update = advanceQuestBibleRuntimeWithUpdate(
      this.genericQuestRuntimeState,
      event,
    );
    this.genericQuestRuntimeState = update.state;

    const dialogueId = this.getInteractableDialogueId(interactable);

    if (dialogueId) {
      this.showDialogueById(dialogueId);
    }

    if (this.genericQuestRuntimeState === previousState) {
      return;
    }

    this.dispatchGenericContentEffects(update.appliedEffects);
    this.persistSnapshot();
    this.updateQuestUi();
    this.completionOverlay.setVisible(this.isAdventureComplete());
  }

  private showDialogueById(dialogueId: string): void {
    this.showDialogue(dialogueId, firstPlayableContent.dialogue[dialogueId] ?? []);
  }

  private showDialogue(dialogueId: string, lines: readonly DialogueLine[]): void {
    this.dialogueTimer?.remove(false);

    if (lines.length === 0) {
      this.currentDialogueLine = null;
      this.dialoguePanel.setVisible(false);
      return;
    }

    this.showDialogueLine(dialogueId, lines, 0);
  }

  private showDialogueLine(
    dialogueId: string,
    lines: readonly DialogueLine[],
    lineIndex: number,
  ): void {
    const line = lines[lineIndex];

    if (!line) {
      this.currentDialogueLine = null;
      this.dialoguePanel.setVisible(false);
      return;
    }

    this.dispatchAudioEvent(audioEventIds.dialogueOpen);
    const speaker = this.t(
      firstPlayableMessageIds.story.dialogueLineSpeaker(dialogueId, lineIndex),
      line.speaker,
    );
    const text = this.t(
      firstPlayableMessageIds.story.dialogueLineText(dialogueId, lineIndex),
      line.text,
    );
    this.currentDialogueLine = {
      dialogueId,
      lineIndex,
      speaker,
      text,
    };

    if (!this.settings.subtitles) {
      this.dialoguePanel.setVisible(false);
      return;
    }

    this.dialogueSpeaker.setText(speaker);
    this.dialogueText.setText(text);
    this.dialoguePanel.setVisible(true);
    this.promptText.setVisible(false);

    const nextLineIndex = lineIndex + 1;
    const delayMs = nextLineIndex < lines.length ? 2800 : 3600;

    this.dialogueTimer = this.time.delayedCall(delayMs, () => {
      if (nextLineIndex < lines.length) {
        this.showDialogueLine(dialogueId, lines, nextLineIndex);
        return;
      }

      this.currentDialogueLine = null;
      this.dialoguePanel.setVisible(false);
    });
  }

  private getInteractableDialogueId(
    interactable: StreetInteractable,
  ): string | undefined {
    const dialogueId = this.getQuestStatusString(
      interactable,
      interactable.dialogueByStatus,
    );

    return dialogueId && firstPlayableContent.dialogue[dialogueId]
      ? dialogueId
      : undefined;
  }

  private getQuestStatusString(
    interactable: StreetInteractable,
    valuesByStatus: QuestStatusStringMap | undefined,
  ): string | undefined {
    const statusKey = this.getInteractableStatusKey(interactable, valuesByStatus);

    return statusKey ? valuesByStatus?.[statusKey] : undefined;
  }

  private getInteractableStatusKey(
    interactable: StreetInteractable,
    valuesByStatus: QuestStatusStringMap | undefined,
  ): keyof QuestStatusStringMap | undefined {
    if (!valuesByStatus) {
      return undefined;
    }

    const questBibleStatus = getQuestBibleInteractableStatus(
      this.genericQuestRuntimeState,
      interactable,
    );
    const status = this.isTerraceInteractable(interactable.id)
      ? this.terraceQuestState.status
      : questBibleStatus ?? this.questState.status;

    return valuesByStatus[status] !== undefined
      ? status
      : valuesByStatus.default !== undefined
        ? 'default'
        : undefined;
  }

  private updateQuestUi(): void {
    this.hudQuestStatusText.setText(
      `${this.getActiveQuestTitle()} - ${this.getActiveQuestStatusLabel()}`,
    );
    this.objectiveText.setText(
      this.t(firstPlayableMessageIds.ui.objective, 'Objective: {objective}', {
        objective: this.getActiveQuestObjectiveText(),
      }),
    );
    this.hudInventoryText.setText(this.getHudInventoryText());
    this.updateQuestLogPanel();
    this.updateInventoryPanel();
    this.updateMapPanel();
    this.updatePanelNav();
  }

  private updateQuestLogPanel(): void {
    const activeQuest = this.getActiveDebugQuestState();
    const entries = this.getQuestLogEntries();
    const prioritizedEntries = this.prioritizeQuestLogEntries(entries);

    this.questLogSummaryText.setText(
      this.t(firstPlayableMessageIds.ui.objective, 'Objective: {objective}', {
        objective: this.getActiveQuestObjectiveText(),
      }),
    );

    this.questLogEntryTexts.forEach((entryText, index) => {
      const entry = prioritizedEntries[index];

      if (!entry) {
        entryText.setText('').setAlpha(0);
        return;
      }

      const marker = entry.completed
        ? '[x]'
        : entry.status === 'locked'
          ? '[-]'
          : entry.questId === activeQuest?.questId
            ? '>>'
            : '[ ]';

      entryText
        .setText(`${marker} ${entry.title} - ${entry.statusLabel}: ${entry.objective}`)
        .setColor(
          entry.questId === activeQuest?.questId
            ? this.visualTheme.uiSkin.colors.accent
            : this.visualTheme.uiSkin.colors.panelText,
        )
        .setAlpha(entry.status === 'locked' ? 0.56 : 1);
    });

    this.questLogFooterText.setText(
      `${this.getActiveQuestTitle()} - ${this.getActiveQuestStatusLabel()}`,
    );
  }

  private getQuestDebugStates(): readonly DebugQuestState[] {
    return [
      {
        questId: crumbCourierQuest.id,
        status: this.questState.status,
        objective: this.getQuestObjectiveText(this.questState.status),
        completed: this.isCompleted(),
      },
      {
        questId: TERRACE_QUEST_ID,
        status: this.terraceQuestState.status,
        objective: this.getTerraceQuestObjectiveText(
          this.terraceQuestState.status,
        ),
        objectiveId: getTerraceActiveObjectiveId(this.terraceQuestState),
        completed: isTerraceCompleted(this.terraceQuestState),
      },
      ...getQuestBibleDebugStates(this.genericQuestRuntimeState),
    ];
  }

  private getActiveDebugQuestState(): DebugQuestState | undefined {
    return this.getQuestDebugStates().find((quest) => {
      return quest.status !== 'locked' && quest.completed !== true;
    });
  }

  private getQuestLogEntries(): readonly QuestLogEntry[] {
    const questDefinitions = new Map<string, { readonly title: string }>([
      [crumbCourierQuest.id, crumbCourierQuest],
      [terraceQuest.id, terraceQuest],
      ...questBibleQuestDefinitions.map((quest) => [quest.id, quest] as const),
    ]);

    return this.getQuestDebugStates().map((quest) => {
      const status = quest.status ?? 'not_started';
      const definition = questDefinitions.get(quest.questId);

      return {
        questId: quest.questId,
        title: this.t(
          firstPlayableMessageIds.story.questTitle(quest.questId),
          definition?.title ?? quest.questId,
        ),
        status,
        statusLabel: this.getGenericQuestStatusLabel(status),
        objective: quest.objective ?? '',
        completed: quest.completed === true || status === 'completed',
      };
    });
  }

  private prioritizeQuestLogEntries(
    entries: readonly QuestLogEntry[],
  ): readonly QuestLogEntry[] {
    const activeQuestId = this.getActiveDebugQuestState()?.questId;

    return entries
      .map((entry, index) => ({ entry, index }))
      .sort((left, right) => {
        const leftPriority = this.getQuestLogEntryPriority(
          left.entry,
          activeQuestId,
        );
        const rightPriority = this.getQuestLogEntryPriority(
          right.entry,
          activeQuestId,
        );

        return leftPriority - rightPriority || left.index - right.index;
      })
      .map(({ entry }) => entry);
  }

  private getQuestLogEntryPriority(
    entry: QuestLogEntry,
    activeQuestId: string | undefined,
  ): number {
    if (entry.questId === activeQuestId) {
      return 0;
    }

    if (entry.status !== 'locked' && !entry.completed) {
      return 1;
    }

    if (entry.completed) {
      return 2;
    }

    return 3;
  }

  private updateInventoryPanel(): void {
    const entries = this.getInventoryDisplayEntries();

    this.inventoryItemTexts.forEach((text, index) => {
      const entry = entries[index];

      if (!entry) {
        text
          .setText(
            index === 0 && entries.length === 0
              ? this.t(firstPlayableMessageIds.ui.inventoryEmpty, 'Satchel empty.')
              : '',
          )
          .setAlpha(0.68);
        return;
      }

      const quantity = entry.quantity > 1 ? ` x${entry.quantity}` : '';
      const source =
        entry.source === 'quest'
          ? this.t(firstPlayableMessageIds.ui.itemType('quest'), 'Quest item')
          : this.formatItemType(entry.item);
      const equipped =
        entry.equippedSlotNames.length > 0
          ? ` - ${this.t(
              firstPlayableMessageIds.ui.inventoryEquipped,
              'equipped: {slots}',
              {
                slots: entry.equippedSlotNames.join(', '),
              },
            )}`
          : '';

      text
        .setText(
          `${this.getItemDisplayName(entry.item)}${quantity} - ${source}${equipped}\n${this.getItemDescription(entry.item)}`,
        )
        .setAlpha(1);
    });

    this.equipmentText.setText(this.getEquipmentSummaryText());
  }

  private getInventoryDisplayEntries(): readonly InventoryDisplayEntry[] {
    const inventoryItemIds = new Set(
      this.inventory.items.map((entry) => entry.itemId),
    );
    const entries = this.inventory.items
      .map((entry): InventoryDisplayEntry | undefined => {
        const item = this.findItemDefinition(entry.itemId);

        return item
          ? {
              item,
              quantity: entry.quantity,
              source: 'inventory',
              equippedSlotNames: this.getEquippedSlotNames(item.id),
            }
          : undefined;
      })
      .filter((entry): entry is InventoryDisplayEntry => entry !== undefined);

    this.questState.progressTags.forEach((tagId) => {
      if (inventoryItemIds.has(tagId)) {
        return;
      }

      const item = this.findItemDefinition(tagId);

      if (item) {
        entries.push({
          item,
          quantity: 1,
          source: 'quest',
          equippedSlotNames: [],
        });
      }
    });

    return entries;
  }

  private getHudInventoryText(): string {
    const itemCount = this.getInventoryDisplayEntries().reduce(
      (count, entry) => count + entry.quantity,
      0,
    );
    const equippedCount = Object.values(this.equipment.slotItems).reduce(
      (count, itemIds) => count + itemIds.length,
      0,
    );
    const itemLabel = itemCount === 1
      ? this.t(firstPlayableMessageIds.ui.hudItemSingular, 'item')
      : this.t(firstPlayableMessageIds.ui.hudItemPlural, 'items');

    return this.t(
      firstPlayableMessageIds.ui.hudInventory,
      'Satchel: {itemCount} {itemLabel} | Equipped: {equippedCount}',
      {
        equippedCount,
        itemCount,
        itemLabel,
      },
    );
  }

  private getEquipmentSummaryText(): string {
    const slotSummaries = defaultEquipmentCatalog.slots.map((slot) => {
      const itemNames = (this.equipment.slotItems[slot.id] ?? [])
        .map((itemId) => {
          const item = this.findItemDefinition(itemId);

          return item ? this.getItemDisplayName(item) : undefined;
        })
        .filter((name): name is string => Boolean(name));

      return `${this.getEquipmentSlotDisplayName(slot.id, slot.displayName)}: ${
        itemNames.length > 0
          ? itemNames.join(', ')
          : this.t(firstPlayableMessageIds.ui.equipmentEmpty, 'Empty')
      }`;
    });

    return this.t(
      firstPlayableMessageIds.ui.equipmentSummary,
      'Equipment - {slots}',
      {
        slots: slotSummaries.join(' | '),
      },
    );
  }

  private getEquippedSlotNames(itemId: string): readonly string[] {
    return defaultEquipmentCatalog.slots
      .filter((slot) => this.equipment.slotItems[slot.id]?.includes(itemId))
      .map((slot) => this.getEquipmentSlotDisplayName(slot.id, slot.displayName));
  }

  private formatItemType(item: ItemDefinition): string {
    const fallback = item.itemType.charAt(0).toUpperCase() + item.itemType.slice(1);

    return this.t(firstPlayableMessageIds.ui.itemType(item.itemType), fallback);
  }

  private findItemDefinition(itemId: string): ItemDefinition | undefined {
    return defaultEquipmentCatalog.items.find((item) => item.id === itemId);
  }

  private rebuildMapPanel(): void {
    const wasVisible = this.mapPanel.visible;
    this.mapPanel.destroy(true);
    this.mapPanel = this.createMapPanel().setVisible(wasVisible);
    this.updateMapPanel();
  }

  private updateMapPanel(): void {
    const playerPoint = this.mapPointFor(this.getCurrentPosition());
    this.mapPlayerMarker.setPosition(playerPoint.x, playerPoint.y);

    const target = this.getCurrentQuestTarget();

    if (!target) {
      this.mapObjectiveMarker.setVisible(false);
      this.mapObjectiveText.setText(
        this.t(
          firstPlayableMessageIds.ui.mapRouteComplete,
          'Route complete. Rue des Miettes is open.',
        ),
      );
      return;
    }

    if (target.zoneId !== this.currentZone.id) {
      this.mapObjectiveMarker.setVisible(false);
      this.mapObjectiveText.setText(
        `${this.getZoneDisplayName(this.currentZone)}\n${this.getActiveQuestObjectiveText()}`,
      );
      return;
    }

    const targetPoint = this.mapPointFor(target.position);
    this.mapObjectiveMarker
      .setPosition(targetPoint.x, targetPoint.y)
      .setVisible(true);
    this.mapObjectiveText.setText(
      `${this.t(firstPlayableMessageIds.ui.mapTarget, 'Target: {target}', {
        target: this.getInteractableDisplayName(target),
      })}\n${this.getActiveQuestObjectiveText()}`,
    );
  }

  private updateCameraFocus(): void {
    const lookahead = this.settings.reducedMotion
      ? { x: 0, y: 0 }
      : calculateCameraLookahead(this.movementVelocity, CAMERA_LOOKAHEAD);

    this.cameraTarget.setPosition(
      Phaser.Math.Clamp(this.player.x + lookahead.x, 0, this.currentZone.width),
      Phaser.Math.Clamp(this.player.y + lookahead.y, 0, this.currentZone.height),
    );
  }

  private mapPointFor(point: { readonly x: number; readonly y: number }): {
    readonly x: number;
    readonly y: number;
  } {
    return {
      x: this.mapOriginX + point.x * this.mapScale,
      y: this.mapOriginY + point.y * this.mapScale,
    };
  }

  private getCurrentQuestTarget(): StreetInteractable | undefined {
    if (this.questState.status !== 'completed') {
      if (this.questState.status === 'accepted') {
        return this.findInteractable('item_chalk_tag');
      }

      return this.findInteractable('npc_cafe_owner');
    }

    if (this.terraceQuestState.status === 'available') {
      return this.findInteractable(TERRACE_SCORE_ID);
    }

    if (this.terraceQuestState.status === 'score_collected') {
      return this.terraceQuestState.progressItems.includes(
        TERRACE_TABLE_TWELVE_STAND_ID,
      )
        ? this.findInteractable(TERRACE_UMBRELLA_COVER_ID)
        : this.findInteractable(TERRACE_TABLE_TWELVE_STAND_ID);
    }

    if (this.terraceQuestState.status === 'table_routed') {
      return this.findInteractable(TERRACE_STRIKE_STEWARD_ID);
    }

    if (this.terraceQuestState.status === 'completed') {
      const activeQuest = getActiveQuestBibleDefinition(
        this.genericQuestRuntimeState,
      );
      const activeObjective = activeQuest
        ? getActiveQuestBibleObjective(
            this.genericQuestRuntimeState,
            activeQuest.id,
          )
        : undefined;

      return activeObjective?.targetId
        ? firstPlayableContent.interactables.find(
            (interactable) => interactable.id === activeObjective.targetId,
          )
        : undefined;
    }

    return undefined;
  }

  private handleUiInput(): void {
    if (this.wasActionJustDown('pause')) {
      if (this.activePanel) {
        this.setActivePanel(undefined);
        return;
      }

      this.setPaused(!this.paused);
      return;
    }

    if (this.paused) {
      this.pendingTapActions.delete('questLog');
      this.pendingTapActions.delete('inventory');
      this.pendingTapActions.delete('map');
      return;
    }

    if (this.wasActionJustDown('questLog')) {
      this.togglePanel('questLog');
    }

    if (this.wasActionJustDown('inventory')) {
      this.togglePanel('inventory');
    }

    if (this.wasActionJustDown('map')) {
      this.togglePanel('map');
    }
  }

  private togglePanel(panel: UiPanelId): void {
    if (this.paused) {
      this.setPaused(false);
    }

    this.setActivePanel(this.activePanel === panel ? undefined : panel);
  }

  private setActivePanel(panel: UiPanelId | undefined): void {
    this.activePanel = panel;
    this.questLogPanel.setVisible(panel === 'questLog');
    this.inventoryPanel.setVisible(panel === 'inventory');
    this.mapPanel.setVisible(panel === 'map');

    if (panel) {
      this.dialoguePanel.setVisible(false);
      this.promptText.setVisible(false);
    }

    this.updatePanelNav();
  }

  private setPaused(paused: boolean): void {
    const wasPaused = this.paused;
    this.paused = paused;
    this.pauseOverlay.setVisible(paused);

    if (paused) {
      this.setActivePanel(undefined);
      this.promptText.setVisible(false);
    }

    this.updatePanelNav();
    this.updateSettingsUi();

    if (wasPaused !== paused) {
      this.dispatchAudioEvent(
        paused ? audioEventIds.pauseOpened : audioEventIds.pauseClosed,
      );
    }
  }

  private isUiBlocking(): boolean {
    return this.paused || this.activePanel !== undefined;
  }

  private updatePanelNav(): void {
    Object.entries(this.hudPanelNavTexts).forEach(([panel, text]) => {
      const panelId = panel as UiPanelId;
      const isActive = this.activePanel === panelId;

      text
        .setColor(
          isActive
            ? this.visualTheme.uiSkin.colors.accent
            : this.visualTheme.uiSkin.colors.panelText,
        )
        .setAlpha(this.paused && !isActive ? 0.62 : 1);
    });
  }

  private updateChalkVisibility(): void {
    this.chalkTag?.setVisible(
      this.questState.status !== 'tag_collected' &&
        this.questState.status !== 'completed',
    );

    if (this.player && this.mapPlayerMarker) {
      this.updateMapPanel();
    }
  }

  private updateTerraceScoreVisibility(): void {
    this.terraceScore?.setVisible(this.terraceQuestState.status === 'available');

    if (this.player && this.mapPlayerMarker) {
      this.updateMapPanel();
    }
  }

  private updateBeretVisibility(): void {
    const isVisible = this.appearanceStyle.showBeretAccessory ||
      Boolean(this.equipment.slotItems.head?.includes(CRUMB_COURIER_REWARD_ID));

    this.playerBeret?.setVisible(isVisible);
    this.playerBeretHighlight?.setVisible(isVisible);
  }

  private updatePlayerDepth(): void {
    this.player.setDepth(this.player.y + 40);
  }

  private updatePlayerVisuals(): void {
    if (this.settings.reducedMotion) {
      this.player.setScale(this.getFacingScaleX(1), 1);
      this.updatePlayerSpriteVisual(0, true);
      this.playerTail.setY(PLAYER_PART_BASE_Y.body + 4);
      this.playerBody.setY(PLAYER_PART_BASE_Y.body);
      this.playerBodyHighlight.setY(PLAYER_PART_BASE_Y.body - 10);
      this.playerHead.setY(PLAYER_PART_BASE_Y.head);
      this.playerHeadHighlight.setY(PLAYER_PART_BASE_Y.head - 9);
      this.playerBeak.setY(PLAYER_PART_BASE_Y.beak);
      this.playerEye.setY(PLAYER_PART_BASE_Y.eye);
      this.playerBeret.setY(PLAYER_PART_BASE_Y.beret);
      this.playerBeretHighlight.setY(PLAYER_PART_BASE_Y.beret - 3);
      this.playerWing
        .setY(PLAYER_PART_BASE_Y.wing)
        .setAngle(0)
        .setFillStyle(this.appearanceStyle.wingColor, 0.88);
      this.playerWingHighlight
        .setY(PLAYER_PART_BASE_Y.wing - 5)
        .setAngle(0)
        .setFillStyle(this.shadeColor(this.appearanceStyle.wingColor, 0.2), 0.62);
      this.playerShadow
        .setPosition(0, PLAYER_PART_BASE_Y.shadow)
        .setAlpha(0.28)
        .setScale(1, 1);
      return;
    }

    const depthFactor = calculateDepthFactor(this.player.y, this.currentZone.height);
    const depthScale = calculatePlayerDepthScale(depthFactor);
    const cues = calculateMovementCueState({
      blockedPulse: Math.max(
        0,
        (this.blockedFeedbackUntil - this.time.now) / BLOCKED_FEEDBACK_MS,
      ),
      depthFactor,
      hopProgress: this.getHopProgress(),
      speedRatio: this.movementSpeedRatio,
      velocity: this.movementVelocity,
    });
    const lift = cues.bodyLift;
    const wingColor = this.isHopFlapping()
      ? this.appearanceStyle.wingHopColor
      : this.appearanceStyle.wingColor;

    this.player.setScale(this.getFacingScaleX(depthScale), depthScale);
    this.updatePlayerSpriteVisual(lift, false);
    this.playerTail.setY(PLAYER_PART_BASE_Y.body + lift * 0.8 + 4);
    this.playerBody.setY(PLAYER_PART_BASE_Y.body + lift);
    this.playerBodyHighlight.setY(PLAYER_PART_BASE_Y.body + lift - 10);
    this.playerHead.setY(PLAYER_PART_BASE_Y.head + lift * 0.55);
    this.playerHeadHighlight.setY(PLAYER_PART_BASE_Y.head + lift * 0.55 - 9);
    this.playerBeak.setY(PLAYER_PART_BASE_Y.beak + lift * 0.55);
    this.playerEye.setY(PLAYER_PART_BASE_Y.eye + lift * 0.55);
    this.playerBeret.setY(PLAYER_PART_BASE_Y.beret + lift * 0.55);
    this.playerBeretHighlight.setY(PLAYER_PART_BASE_Y.beret + lift * 0.55 - 3);
    this.playerWing
      .setY(PLAYER_PART_BASE_Y.wing + lift * 0.35)
      .setAngle(cues.wingAngle)
      .setFillStyle(wingColor, 0.88);
    this.playerWingHighlight
      .setY(PLAYER_PART_BASE_Y.wing + lift * 0.35 - 5)
      .setAngle(cues.wingAngle)
      .setFillStyle(this.shadeColor(wingColor, 0.2), 0.62);
    this.playerShadow
      .setPosition(cues.shadowOffsetX, cues.shadowOffsetY)
      .setAlpha(cues.shadowAlpha)
      .setScale(cues.shadowScaleX, cues.shadowScaleY);
  }

  private updatePlayerSpriteVisual(lift: number, reducedMotion: boolean): void {
    if (!this.playerSprite) {
      return;
    }

    const shouldUseRunSheet =
      !reducedMotion &&
      this.visualState !== 'idle' &&
      this.textures.exists(PLAYER_RUN_SPRITE_ID);

    if (shouldUseRunSheet) {
      this.playerSprite.setTexture(
        PLAYER_RUN_SPRITE_ID,
        Math.floor(this.time.now / 110) % PLAYER_RUN_FRAME_COUNT,
      );
    } else {
      this.playerSprite.setTexture(PLAYER_IDLE_SPRITE_ID);
    }

    this.playerSprite.setY(-6 + lift * 0.45).setVisible(true);
  }

  private getFacingScaleX(scale: number): number {
    return this.facing === 'west' ? -scale : scale;
  }

  private getHopProgress(): number {
    if (!this.isHopFlapping()) {
      return 0;
    }

    return 1 - (this.hopFlapUntil - this.time.now) / HOP_FLAP_DURATION_MS;
  }

  private persistPositionPeriodically(): void {
    if (this.time.now - this.lastSavedAt < POSITION_SAVE_INTERVAL_MS) {
      return;
    }

    this.lastSavedAt = this.time.now;
    this.persistSnapshot();
  }

  private persistSnapshot(): FirstPlayableSnapshot {
    return saveFirstPlayableSnapshot({
      appearance: this.appearance,
      equipment: this.equipment,
      inventory: this.inventory,
      position: this.getCurrentPosition(),
      questState: this.questState,
      terraceQuestState: this.terraceQuestState,
      genericQuestRuntimeState: this.genericQuestRuntimeState,
      zoneId: this.currentZone.id,
    });
  }

  private getCurrentPosition(): Vector3State {
    return {
      x: Math.round(this.player.x),
      y: Math.round(this.player.y),
      z: 0,
    };
  }

  private recordFrameRateSample(deltaMs: number): void {
    if (
      !isDebugStateEnabled() ||
      !Number.isFinite(deltaMs) ||
      deltaMs <= 0
    ) {
      return;
    }

    this.frameDeltaSamples.push(deltaMs);

    if (this.frameDeltaSamples.length > FRAME_RATE_SAMPLE_SIZE) {
      this.frameDeltaSamples.splice(
        0,
        this.frameDeltaSamples.length - FRAME_RATE_SAMPLE_SIZE,
      );
    }
  }

  private getDebugFrameRateSample(): DebugFrameRateSample | undefined {
    if (this.frameDeltaSamples.length === 0) {
      return undefined;
    }

    const totalDeltaMs = this.frameDeltaSamples.reduce(
      (total, deltaMs) => total + deltaMs,
      0,
    );
    const worstDeltaMs = Math.max(...this.frameDeltaSamples);

    return {
      averageFps: roundFrameRate(
        (this.frameDeltaSamples.length * 1_000) / totalDeltaMs,
      ),
      minimumFps: roundFrameRate(1_000 / worstDeltaMs),
      sampledFrames: this.frameDeltaSamples.length,
      windowMs: Math.round(totalDeltaMs),
    };
  }

  private publishSceneDebugState(): void {
    const frameRate = this.getDebugFrameRateSample();
    const visualDebugState = {
      visualAssets: this.getVisualAssetDebugState(),
      visualAtlases: this.getVisualAtlasDebugState(),
      visualPacks: this.getVisualPackDebugState(),
    };
    const questDebugStates = this.getQuestDebugStates();

    this.publishSceneUiTextState(questDebugStates);

    publishDebugState({
      scene: 'boot',
      activePrompt: this.activeInteraction
        ? {
            targetId: this.getActiveInteractionId(this.activeInteraction) ?? '',
            text: this.getActivePromptText(this.activeInteraction),
          }
        : null,
      completed: this.isCompleted(),
      interactables: this.getZoneInteractables(this.currentZone).map(
        (interactable) => ({
          id: interactable.id,
          enabled: this.isInteractableEnabled(interactable),
          interactionRadius: interactable.radius,
          prompt: this.getPromptText(interactable),
          x: interactable.position.x,
          y: interactable.position.y,
        }),
      ),
      objective: this.getActiveQuestObjectiveText(),
      playerPosition: {
        x: this.player.x,
        y: this.player.y,
      },
      playerVisual: this.getPlayerVisualDebugState(),
      ...visualDebugState,
      worldVisuals: this.themedWorldVisuals,
      questId: crumbCourierQuest.id,
      quests: questDebugStates,
      questState: this.questState.status,
      settings: {
        language: this.settings.language,
        masterVolume: this.settings.volume.master,
        muted: this.settings.volume.muted,
        reducedMotion: this.settings.reducedMotion,
        subtitles: this.settings.subtitles,
      },
      performance: frameRate ? { frameRate } : undefined,
      recentAudioEvent: this.recentAudioEvent,
      uiPanel: this.paused ? 'pause' : this.activePanel ?? null,
      zoneExits: this.currentZone.exits.map((exit) => ({
        id: exit.id,
        interactionRadius: exit.radius,
        prompt: this.t(firstPlayableMessageIds.ui.promptExit, 'go to {label}', {
          label: this.getZoneExitLabel(this.currentZone.id, exit),
        }),
        targetZoneId: exit.targetZoneId,
        x: exit.position.x,
        y: exit.position.y,
      })),
      zoneId: this.currentZone.id,
      zoneKind: this.currentZone.kind,
    });
  }

  private publishSceneUiTextState(
    questDebugStates: readonly DebugQuestState[],
  ): void {
    const activeQuest = this.getActiveDebugQuestState();

    publishUiTextState({
      activeObjective: {
        questId: activeQuest?.questId,
        status: this.getActiveQuestStatusLabel(),
        text: this.getActiveQuestObjectiveText(),
        title: this.getActiveQuestTitle(),
      },
      activePanel: this.getActiveUiTextPanel(),
      activePrompt:
        this.promptText.visible && this.activeInteraction
          ? {
              targetId: this.getActiveInteractionId(this.activeInteraction),
              text: this.promptText.text,
            }
          : null,
      currentZone: {
        id: this.currentZone.id,
        kind: this.currentZone.kind,
        title: this.getZoneDisplayName(this.currentZone),
      },
      dialogue: this.currentDialogueLine
        ? {
            dialogueId: this.currentDialogueLine.dialogueId,
            lineIndex: this.currentDialogueLine.lineIndex,
            speaker: this.currentDialogueLine.speaker,
            text: this.currentDialogueLine.text,
          }
        : null,
      inventorySummary: {
        equipment: this.getEquipmentSummaryText(),
        items: this.getInventoryMirrorItemTexts(),
        text: this.getHudInventoryText(),
      },
      mapText: {
        id: 'map',
        text: this.mapObjectiveText.text,
        title: this.t(firstPlayableMessageIds.ui.mapTitle, 'Map'),
      },
      pauseText: {
        id: 'pause',
        text: this.getPauseMirrorText(),
        title: this.t(firstPlayableMessageIds.ui.pauseTitle, 'Paused'),
      },
      questSummaries: questDebugStates.map((quest) => {
        const status = quest.status ?? 'not_started';
        const entry = this.getQuestLogEntries().find(
          (candidate) => candidate.questId === quest.questId,
        );

        return {
          completed: quest.completed === true || status === 'completed',
          objective: quest.objective ?? entry?.objective ?? '',
          questId: quest.questId,
          status,
          statusLabel: this.getGenericQuestStatusLabel(status),
          title: entry?.title ?? quest.questId,
        };
      }),
      recentAudioCaption: this.recentAudioEvent
        ? {
            caption: this.recentAudioEvent.captions[0],
            eventId: this.recentAudioEvent.eventId,
            text: this.recentAudioEvent.captions.join(' '),
          }
        : undefined,
      settingsText: this.settingsText.text,
    });
  }

  private getActiveUiTextPanel(): {
    readonly id: UiTextPanelId;
    readonly text: string;
    readonly title: string;
  } {
    if (this.paused) {
      return {
        id: 'pause',
        text: this.getPauseMirrorText(),
        title: this.t(firstPlayableMessageIds.ui.pauseTitle, 'Paused'),
      };
    }

    if (this.activePanel === 'questLog') {
      return {
        id: 'questLog',
        text: [
          this.questLogSummaryText.text,
          ...this.questLogEntryTexts.map((entry) => entry.text),
          this.questLogFooterText.text,
        ]
          .filter(Boolean)
          .join('\n'),
        title: this.t(firstPlayableMessageIds.ui.panelQuestLog, 'Quest'),
      };
    }

    if (this.activePanel === 'inventory') {
      return {
        id: 'inventory',
        text: [
          ...this.inventoryItemTexts.map((entry) => entry.text),
          this.equipmentText.text,
        ]
          .filter(Boolean)
          .join('\n'),
        title: this.t(firstPlayableMessageIds.ui.panelInventory, 'Bag'),
      };
    }

    if (this.activePanel === 'map') {
      return {
        id: 'map',
        text: this.mapObjectiveText.text,
        title: this.t(firstPlayableMessageIds.ui.mapTitle, 'Map'),
      };
    }

    return {
      id: 'none',
      text: '',
      title: '',
    };
  }

  private getInventoryMirrorItemTexts(): readonly string[] {
    return this.inventoryItemTexts
      .map((entry) => entry.text)
      .filter((text) => text.length > 0);
  }

  private getPauseMirrorText(): string {
    return [this.getPauseMenuRows().join('\n'), this.settingsText.text]
      .filter(Boolean)
      .join('\n\n');
  }

  private getPlayerVisualDebugState(): {
    approvedForCommercialUse?: boolean;
    approvedForProjectUse?: boolean;
    assetId?: string;
    renderer: 'primitive' | 'sprite';
    sourcePath?: string;
    textureKey?: string;
  } {
    if (!this.playerSprite) {
      return { renderer: 'primitive' };
    }
    const visualSprite = this.getVisualThemeSprite(PLAYER_IDLE_SPRITE_ID);

    return {
      approvedForCommercialUse:
        visualSprite?.approval?.approvedForCommercialUse,
      approvedForProjectUse: visualSprite?.approval?.approvedForProjectUse,
      assetId: PLAYER_IDLE_SPRITE_ID,
      renderer: 'sprite',
      sourcePath: visualSprite
        ? `${this.visualTheme.assetRoot}/${visualSprite.source.path}`
        : undefined,
      textureKey: this.playerSprite.texture.key,
    };
  }

  private getVisualAssetDebugState(): {
    assetId: string;
    approvedForCommercialUse?: boolean;
    approvedForProjectUse?: boolean;
    atlasId?: string;
    atlasFrameKey?: string;
    atlasImagePath?: string;
    atlasMetadataPath?: string;
    budgetGroup?: string;
    fallbackReason?: string;
    loadPhase?: string;
    loadSource: 'atlas' | 'direct-png' | 'missing';
    loaded: boolean;
    packId?: string;
    sourcePath: string;
    textureKey?: string;
  }[] {
    return this.visualTheme.sprites.map((sprite) => {
      const texture = this.resolveVisualThemeTexture(sprite, undefined, {
        allowFallback: false,
      });
      const atlas = texture?.atlas ?? (
        sprite.atlas
          ? this.getVisualThemeAtlas(sprite.atlas.atlasId)
          : undefined
      );
      const pack = this.getVisualThemeAssetPackForSprite(sprite.id);

      return {
        assetId: sprite.id,
        approvedForCommercialUse:
          sprite.approval?.approvedForCommercialUse,
        approvedForProjectUse: sprite.approval?.approvedForProjectUse,
        atlasId: atlas?.id,
        atlasFrameKey: texture?.atlasFrameKey ?? sprite.atlas?.frameKey,
        atlasImagePath: atlas?.source.imagePath,
        atlasMetadataPath: atlas?.source.metadataPath,
        budgetGroup: pack?.budgetGroup,
        fallbackReason:
          texture?.fallbackReason ??
          this.failedVisualPackReasons.get(pack?.id ?? ''),
        loaded: Boolean(texture),
        loadPhase: pack?.loadPhase,
        loadSource: texture?.loadSource ?? 'missing',
        packId: pack?.id,
        sourcePath: `${this.visualTheme.assetRoot}/${sprite.source.path}`,
        textureKey: texture?.textureKey,
      };
    });
  }

  private getVisualAtlasDebugState(): VisualThemeAtlasDebugState[] {
    return this.visualTheme.atlases.map((atlas) => {
      const loaded = this.textures.exists(atlas.id);
      const pack = this.getVisualThemeAssetPackForAtlas(atlas.id);

      return {
        atlasId: atlas.id,
        budgetGroup: pack?.budgetGroup,
        fallbackReason: this.failedVisualPackReasons.get(pack?.id ?? ''),
        groupId: atlas.groupId,
        imagePath: atlas.source.imagePath,
        loadPhase: pack?.loadPhase,
        loaded,
        metadataPath: atlas.source.metadataPath,
        packId: pack?.id,
        textureKey: loaded ? atlas.id : undefined,
      };
    });
  }

  private getVisualPackDebugState(): {
    atlasIds: readonly string[];
    budgetGroup: string;
    failedReason?: string;
    loadPhase: string;
    loaded: boolean;
    loading: boolean;
    optional: boolean;
    packId: string;
    spriteIds: readonly string[];
    zoneIds?: readonly string[];
    zoneKinds?: readonly string[];
  }[] {
    return this.visualTheme.assetPacks.map((pack) => ({
      atlasIds: pack.atlasIds ?? [],
      budgetGroup: pack.budgetGroup,
      failedReason: this.failedVisualPackReasons.get(pack.id),
      loaded: this.loadedVisualPackIds.has(pack.id),
      loading: this.loadingVisualPackIds.has(pack.id),
      loadPhase: pack.loadPhase,
      optional: pack.optional ?? false,
      packId: pack.id,
      spriteIds: pack.spriteIds ?? [],
      zoneIds: pack.zoneIds,
      zoneKinds: pack.zoneKinds,
    }));
  }

  private resolveSavedZone(zoneId: string): FirstPlayableZone {
    return firstPlayableContent.zones.some((zone) => zone.id === zoneId)
      ? getFirstPlayableZone(firstPlayableContent, zoneId)
      : firstPlayableContent.zone;
  }

  private getInitialPlayerPosition(
    snapshot: FirstPlayableSnapshot,
  ): Vector3State {
    if (firstPlayableContent.zones.some((zone) => zone.id === snapshot.zoneId)) {
      return this.clampPositionToZone(snapshot.position, this.currentZone);
    }

    const startSpawn = getFirstPlayableSpawn(
      this.currentZone,
      firstPlayableContent.startSpawnPointId,
    );

    return {
      x: startSpawn.position.x,
      y: startSpawn.position.y,
      z: startSpawn.position.z,
    };
  }

  private clampPositionToZone(
    position: Vector3State,
    zone: FirstPlayableZone,
  ): Vector3State {
    return {
      x: Phaser.Math.Clamp(
        position.x,
        PLAYER_FOOTPRINT.width / 2,
        zone.width - PLAYER_FOOTPRINT.width / 2,
      ),
      y: Phaser.Math.Clamp(
        position.y,
        PLAYER_FOOTPRINT.height / 2,
        zone.height - PLAYER_FOOTPRINT.height / 2,
      ),
      z: 0,
    };
  }

  private getZoneInteractables(
    zone: FirstPlayableZone,
  ): readonly StreetInteractable[] {
    return firstPlayableContent.interactables.filter(
      (interactable) => interactable.zoneId === zone.id,
    );
  }

  private getZoneAmbientActors(
    zone: FirstPlayableZone,
  ): readonly AmbientActorDefinition[] {
    return firstPlayableContent.ambientActors.filter(
      (actor) => actor.zoneId === zone.id,
    );
  }

  private clearWorldObjects(): void {
    this.worldObjects.forEach((object) => {
      object.destroy();
    });
    this.worldObjects = [];
    this.chalkTag = undefined;
  }

  private addWorldObject<T extends Phaser.GameObjects.GameObject>(object: T): T {
    this.worldObjects.push(object);
    return object;
  }

  private getZoneBackgroundColor(zone: FirstPlayableZone): string {
    if (zone.kind === 'metro') {
      return '#1d2732';
    }

    if (zone.kind === 'restaurant') {
      return '#8d4a36';
    }

    return this.visualTheme.scene.backgroundColor;
  }

  private getZoneGroundColor(zone: FirstPlayableZone): number {
    if (zone.kind === 'metro') {
      return 0x303946;
    }

    if (zone.kind === 'restaurant') {
      return 0xd8a866;
    }

    if (zone.kind === 'nature') {
      return this.visualTheme.scene.grassColor;
    }

    return this.visualTheme.scene.groundColor;
  }

  private dispatchZoneEnter(zone: FirstPlayableZone): void {
    if (zone.id === firstPlayableContent.startZoneId) {
      this.dispatchAudioEvent(audioEventIds.zoneEnterRueDesMiettes);
    }

    const event = getQuestBibleZoneEnterEvent(
      this.genericQuestRuntimeState,
      zone.id,
    );

    if (!event) {
      return;
    }

    const update = advanceQuestBibleRuntimeWithUpdate(
      this.genericQuestRuntimeState,
      event,
    );

    if (update.state === this.genericQuestRuntimeState) {
      return;
    }

    this.genericQuestRuntimeState = update.state;
    this.dispatchGenericContentEffects(update.appliedEffects);
    this.persistSnapshot();
    this.updateQuestUi();
    this.completionOverlay?.setVisible(this.isAdventureComplete());
  }

  private restartFirstPlayable(): void {
    clearFirstPlayableSnapshot();
    window.location.reload();
  }

  private unlockBeretAppearance(appearance: AppearanceState): AppearanceState {
    return normalizeAppearanceForCatalog(defaultAppearanceCatalog, {
      ...appearance,
      slotSelections: {
        ...appearance.slotSelections,
        accessory: appearanceOptionIds.accessoryTinyBeret,
      },
      unlockedOptionIds: Array.from(
        new Set([...(appearance.unlockedOptionIds ?? []), CRUMB_COURIER_REWARD_ID]),
      ),
    });
  }

  private normalizeSceneAppearance(
    appearance: AppearanceState,
    equipment: EquipmentLoadoutState,
  ): AppearanceState {
    const hasEquippedBeret = equipment.slotItems.head?.includes(
      CRUMB_COURIER_REWARD_ID,
    );

    return normalizeAppearanceForCatalog(defaultAppearanceCatalog, {
      ...appearance,
      slotSelections: {
        ...appearance.slotSelections,
        ...(hasEquippedBeret
          ? { accessory: appearanceOptionIds.accessoryTinyBeret }
          : {}),
      },
      unlockedOptionIds: hasEquippedBeret
        ? Array.from(
            new Set([
              ...(appearance.unlockedOptionIds ?? []),
              CRUMB_COURIER_REWARD_ID,
            ]),
          )
        : appearance.unlockedOptionIds,
    });
  }

  private resolveAppearanceStyle(): AppearanceRenderStyle {
    return resolveAppearanceRenderStyle(
      defaultAppearanceCatalog,
      this.appearance,
      this.visualTheme.player,
    );
  }

  private equipBeret(
    inventory: InventoryState,
    equipment: EquipmentLoadoutState,
  ): EquipmentLoadoutState {
    return equipInventoryItem(
      defaultEquipmentCatalog,
      inventory,
      equipment,
      CRUMB_COURIER_REWARD_ID,
    ).loadout;
  }

  private isCompleted(): boolean {
    return this.questState.status === 'completed';
  }

  private isAdventureComplete(): boolean {
    return (
      this.isCompleted() &&
      isTerraceCompleted(this.terraceQuestState) &&
      isQuestBibleComplete(this.genericQuestRuntimeState)
    );
  }

  private isTerraceInteractable(interactableId: string): boolean {
    return (
      interactableId === TERRACE_SCORE_ID ||
      interactableId === TERRACE_TABLE_TWELVE_STAND_ID ||
      interactableId === TERRACE_UMBRELLA_COVER_ID ||
      interactableId === TERRACE_STRIKE_STEWARD_ID
    );
  }

  private isHopFlapping(): boolean {
    return !this.settings.reducedMotion && this.time.now < this.hopFlapUntil;
  }

  private findInteractable(id: StreetInteractable['id']): StreetInteractable {
    const interactable = firstPlayableContent.interactables.find(
      (candidate) => candidate.id === id,
    );

    if (!interactable) {
      throw new Error(`Missing first playable interactable: ${id}`);
    }

    return interactable;
  }

  private handleSettingsKeydown(event: KeyboardEvent): void {
    if (!this.paused || event.repeat) {
      return;
    }

    const key = event.key.toUpperCase();
    const code = event.code.toUpperCase();

    if (key === '[' || key === '-' || code === 'BRACKETLEFT') {
      this.updateSettings(
        adjustSettingsVolume(this.settings, 'master', -SETTINGS_VOLUME_STEP),
      );
      return;
    }

    if (key === ']' || key === '+' || key === '=' || code === 'BRACKETRIGHT') {
      this.updateSettings(
        adjustSettingsVolume(this.settings, 'master', SETTINGS_VOLUME_STEP),
      );
      return;
    }

    if (key === 'V') {
      this.updateSettings(toggleSettingsMuted(this.settings));
      return;
    }

    if (key === 'T') {
      this.updateSettings(toggleSettingsSubtitles(this.settings));
      return;
    }

    if (key === 'M') {
      this.updateSettings(toggleSettingsReducedMotion(this.settings));
      return;
    }

    if (key === 'L') {
      this.updateSettings(cycleSettingsLanguage(this.settings));
    }
  }

  private createActionKeys(): ActionKeys {
    const keyboard = this.input.keyboard;

    if (!keyboard) {
      throw new Error('Keyboard input is required for the first playable.');
    }

    keyboard.on('keydown', (event: KeyboardEvent) => {
      playerInputActions.forEach((action) => {
        if (this.eventMatchesAction(event, action)) {
          this.pendingTapActions.add(action);
        }
      });
      this.handleSettingsKeydown(event);
    });

    return {
      moveLeft: this.createKeysForAction(keyboard, 'moveLeft'),
      moveRight: this.createKeysForAction(keyboard, 'moveRight'),
      moveUp: this.createKeysForAction(keyboard, 'moveUp'),
      moveDown: this.createKeysForAction(keyboard, 'moveDown'),
      interact: this.createKeysForAction(keyboard, 'interact'),
      hopFlap: this.createKeysForAction(keyboard, 'hopFlap'),
      questLog: this.createKeysForAction(keyboard, 'questLog'),
      inventory: this.createKeysForAction(keyboard, 'inventory'),
      map: this.createKeysForAction(keyboard, 'map'),
      pause: this.createKeysForAction(keyboard, 'pause'),
      restart: this.createKeysForAction(keyboard, 'restart'),
    };
  }

  private createKeysForAction(
    keyboard: Phaser.Input.Keyboard.KeyboardPlugin,
    action: PlayerInputAction,
  ): Phaser.Input.Keyboard.Key[] {
    return getKeyboardCodes(action, this.settings.controls.keyboard).map((code) => {
      const keyCode =
        Phaser.Input.Keyboard.KeyCodes[
          code as keyof typeof Phaser.Input.Keyboard.KeyCodes
        ];

      if (typeof keyCode !== 'number') {
        throw new Error(`Unsupported keyboard code: ${code}`);
      }

      return keyboard.addKey(keyCode, true, false);
    });
  }

  private isActionDown(action: PlayerInputAction): boolean {
    return this.actionKeys[action].some((key) => key.isDown);
  }

  private wasActionJustDown(action: PlayerInputAction): boolean {
    if (this.pendingTapActions.delete(action)) {
      return true;
    }

    return this.actionKeys[action].some((key) =>
      Phaser.Input.Keyboard.JustDown(key),
    );
  }

  private eventMatchesAction(
    event: KeyboardEvent,
    action: PlayerInputAction,
  ): boolean {
    const eventKey = event.key.toUpperCase();
    const eventCode = event.code.toUpperCase();

    return getKeyboardCodes(action, this.settings.controls.keyboard).some((controlCode) => {
      return (
        eventKey === controlCode ||
        eventCode === controlCode ||
        eventCode === `KEY${controlCode}` ||
        eventCode === `ARROW${controlCode}` ||
        (controlCode === 'SPACE' && eventKey === ' ') ||
        (controlCode === 'ESC' && eventKey === 'ESCAPE')
      );
    });
  }
}

function roundFrameRate(value: number): number {
  return Math.round(value * 10) / 10;
}
