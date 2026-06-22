import Phaser from 'phaser';
import {
  audioEventIds,
  defaultAudioTheme,
} from '../audio/defaultAudioTheme';
import { createAudioThemeRuntime } from '../audio/audioTheme';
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
  firstPlayableContent,
  getFirstPlayableSpawn,
  getFirstPlayableZone,
  resolveZoneExit,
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
  type DebugFrameRateSample,
} from '../runtime/debugState';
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
import { defaultVisualTheme } from '../themes/defaultVisualTheme';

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
type QuestStageState = 'completed' | 'active' | 'upcoming';

interface InventoryDisplayEntry {
  readonly item: ItemDefinition;
  readonly quantity: number;
  readonly source: 'inventory' | 'quest';
  readonly equippedSlotNames: readonly string[];
}

const HOP_FLAP_DURATION_MS = 260;
const MOVEMENT_TUNING = defaultMovementPolishTuning;
const PLAYER_CAMERA_OFFSET_Y = 80;
const BLOCKED_FEEDBACK_MS = 140;
const VIEWPORT_WIDTH = 960;
const VIEWPORT_HEIGHT = 540;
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
const PLAYER_PART_BASE_Y = {
  beak: -14,
  beret: -31,
  body: 0,
  eye: -19,
  head: -14,
  shadow: 24,
  wing: 6,
} as const;
const questStatusOrder: readonly CrumbCourierQuestStatus[] = [
  'not_started',
  'accepted',
  'tag_collected',
  'completed',
];
const uiPanelMessageIds = {
  questLog: firstPlayableMessageIds.ui.panelQuestLog,
  inventory: firstPlayableMessageIds.ui.panelInventory,
  map: firstPlayableMessageIds.ui.panelMap,
} as const satisfies Record<UiPanelId, MessageId>;

export class BootScene extends Phaser.Scene {
  private readonly visualTheme = defaultVisualTheme;
  private readonly audioThemeRuntime = createAudioThemeRuntime(defaultAudioTheme);
  private actionKeys!: ActionKeys;
  private player!: Phaser.GameObjects.Container;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private playerBody!: Phaser.GameObjects.Ellipse;
  private playerHead!: Phaser.GameObjects.Ellipse;
  private playerWing!: Phaser.GameObjects.Ellipse;
  private playerBeak!: Phaser.GameObjects.Triangle;
  private playerEye!: Phaser.GameObjects.Arc;
  private playerBeret!: Phaser.GameObjects.Ellipse;
  private cameraTarget!: Phaser.GameObjects.Zone;
  private chalkTag: Phaser.GameObjects.Container | undefined;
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
  private questStageTexts: Phaser.GameObjects.Text[] = [];
  private questRewardText!: Phaser.GameObjects.Text;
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
  private questState!: CrumbCourierRuntimeState;
  private visualState: PlayerVisualState = 'idle';

  constructor() {
    super('boot');
  }

  create(): void {
    this.settings = loadGameSettings();
    const snapshot = loadFirstPlayableSnapshot();

    this.questState = snapshot.questState;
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
    this.renderZone(this.currentZone);
    this.createPlayer(playerStart);
    this.createCameraTarget(playerStart);
    this.createHud();
    this.applySettings();
    this.dispatchZoneEnter(this.currentZone);
    this.updateQuestUi();
    this.updateChalkVisibility();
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
  }

  update(_time: number, delta: number): void {
    this.recordFrameRateSample(delta);

    if (this.wasActionJustDown('restart')) {
      this.restartFirstPlayable();
      return;
    }

    this.handleUiInput();

    if (!this.isUiBlocking() && !this.isCompleted()) {
      this.updateMovement(delta);
    } else {
      this.settleMovement(delta);
    }

    this.updateInteractionPrompt();

    if (!this.isUiBlocking() && this.wasActionJustDown('interact')) {
      this.useActiveInteraction();
    }

    this.updateCameraFocus();
    this.updateMapPanel();
    this.updatePlayerDepth();
    this.updatePlayerVisuals();
    this.persistPositionPeriodically();
    this.publishSceneDebugState();
  }

  private renderZone(zone: FirstPlayableZone): void {
    this.currentZone = zone;
    this.activeInteraction = undefined;
    this.clearWorldObjects();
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
    this.addWorldObject(
      this.add
        .rectangle(
          zone.width / 2,
          zone.height / 2,
          zone.width,
          zone.height,
          this.getZoneGroundColor(zone),
        )
        .setDepth(0),
    );
    this.createParallaxDepthCues(zone);

    zone.decorativeRects.forEach((rect) => {
      this.addWorldRect(rect, false);
    });
    zone.blockers.forEach((rect) => {
      this.addWorldRect(rect, true);
    });
    this.createExitMarkers(zone);
    this.createInteractables(zone);
  }

  private createParallaxDepthCues(zone: FirstPlayableZone): void {
    const shadowColor = this.visualTheme.player.shadowColor;
    const skylineColor = this.hexThemeColor('panel');
    const highlightColor = this.hexThemeColor('overlayPanel');
    const accentColor = this.hexThemeColor('accent');
    const distantBlocks = [
      { x: zone.width * 0.08, y: 136, width: 170, height: 92 },
      { x: zone.width * 0.24, y: 118, width: 210, height: 118 },
      { x: zone.width * 0.42, y: 140, width: 160, height: 96 },
      { x: zone.width * 0.58, y: 122, width: 220, height: 122 },
      { x: zone.width * 0.76, y: 138, width: 190, height: 104 },
    ] as const;

    this.addWorldObject(
      this.add
        .rectangle(zone.width / 2, 208, zone.width, 78, shadowColor, 0.1)
        .setScrollFactor(0.52, 0.74)
        .setDepth(1),
    );

    distantBlocks.forEach((block, index) => {
      this.addWorldObject(
        this.add
          .rectangle(
            block.x,
            block.y,
            block.width,
            block.height,
            skylineColor,
            0.12,
          )
          .setOrigin(0)
          .setScrollFactor(0.42 + index * 0.03, 0.7)
          .setDepth(1),
      );
      this.addWorldObject(
        this.add
          .rectangle(
            block.x + 14,
            block.y + 18,
            block.width - 28,
            8,
            highlightColor,
            0.12,
          )
          .setOrigin(0)
          .setScrollFactor(0.42 + index * 0.03, 0.7)
          .setDepth(1.1),
      );
    });

    this.addWorldObject(
      this.add
        .rectangle(zone.width / 2, zone.height - 54, zone.width, 42, shadowColor, 0.08)
        .setDepth(7)
        .setScrollFactor(1.04, 1),
    );
    this.addWorldObject(
      this.add
        .rectangle(zone.width / 2, 500, zone.width, 10, highlightColor, 0.18)
        .setDepth(3.2),
    );
    this.addWorldObject(
      this.add
        .rectangle(zone.width / 2, zone.height - 186, zone.width, 8, accentColor, 0.1)
        .setDepth(4.5),
    );
  }

  private addWorldRect(rect: RectSpec, hasStroke: boolean): void {
    const depth = rect.depthY ?? rect.y + rect.height;
    this.addWorldRectShadow(rect, depth, hasStroke);

    const rectangle = this.addWorldObject(
      this.add
        .rectangle(rect.x, rect.y, rect.width, rect.height, rect.color)
        .setOrigin(0)
        .setDepth(depth),
    );

    if (hasStroke || rect.strokeColor) {
      rectangle.setStrokeStyle(3, rect.strokeColor ?? 0x1e2a35, 0.86);
    }

    if (rect.label) {
      this.addWorldObject(
        this.add
          .text(rect.x + rect.width / 2, rect.y + 18, this.getRectLabel(rect), {
            color: '#1d2732',
            fontFamily: 'Arial, Helvetica, sans-serif',
            fontSize: '18px',
            fontStyle: 'bold',
          })
          .setOrigin(0.5)
          .setDepth(depth + 1),
      );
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

    this.addWorldObject(
      this.add
        .ellipse(
          rect.x + rect.width / 2,
          rect.y + rect.height + 8,
          Math.min(rect.width * 0.9, 300),
          Math.max(Math.min(rect.height * 0.2, 46), 16),
          this.visualTheme.player.shadowColor,
          0.16,
        )
        .setDepth(depth - 1),
    );
  }

  private createExitMarkers(zone: FirstPlayableZone): void {
    zone.exits.forEach((exit) => {
      this.addWorldObject(
        this.add
          .circle(
            exit.position.x,
            exit.position.y,
            exit.radius,
            this.visualTheme.scene.interactionRingColor,
            0.08,
          )
          .setStrokeStyle(2, this.visualTheme.scene.interactionRingColor, 0.24)
          .setDepth(exit.position.y - 2),
      );
      this.addWorldObject(
        this.add
          .text(
            exit.position.x,
            exit.position.y - exit.radius - 16,
            this.getZoneExitLabel(zone.id, exit),
            {
              align: 'center',
              backgroundColor: '#fff8e8',
              color: '#1d2732',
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

  private createInteractables(zone: FirstPlayableZone): void {
    this.chalkTag = undefined;
    const cafeOwner = this.findInteractable('npc_cafe_owner');
    if (cafeOwner.zoneId === zone.id) {
      const owner = this.addWorldObject(
        this.add
          .container(cafeOwner.position.x, cafeOwner.position.y)
          .setDepth(cafeOwner.position.y),
      );
      owner.add([
        this.add.ellipse(0, 18, 42, 52, 0x46342f),
        this.add.circle(0, -16, 22, 0xe6b181),
        this.add.rectangle(0, 12, 46, 12, 0xffffff).setAngle(-8),
        this.add.circle(-8, -20, 3, 0x1d2732),
        this.add.circle(8, -20, 3, 0x1d2732),
        this.add.text(0, 52, '!', {
          color: '#fff8e8',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '28px',
          fontStyle: 'bold',
        }).setOrigin(0.5),
      ]);
    }

    const chalk = this.findInteractable('item_chalk_tag');
    if (chalk.zoneId === zone.id) {
      this.chalkTag = this.addWorldObject(
        this.add
          .container(chalk.position.x, chalk.position.y)
          .setDepth(chalk.position.y),
      );
      this.chalkTag.add([
        this.add.rectangle(0, 0, 52, 28, 0xf4efe0).setStrokeStyle(3, 0x3b3a34),
        this.add.text(0, 0, 'SOUP', {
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
      }
    });

    this.getZoneInteractables(zone).forEach((interactable) => {
      this.addWorldObject(
        this.add
          .circle(
            interactable.position.x,
            interactable.position.y,
            interactable.radius,
            this.visualTheme.scene.interactionRingColor,
            0.06,
          )
          .setStrokeStyle(1, this.visualTheme.scene.interactionRingColor, 0.08)
          .setDepth(interactable.position.y - 1),
      );
    });
  }

  private createNpcMarker(interactable: StreetInteractable): void {
    const markerColor = this.getNpcMarkerColor(interactable.id);
    const marker = this.addWorldObject(
      this.add
        .container(interactable.position.x, interactable.position.y)
        .setDepth(interactable.position.y),
    );

    marker.add([
      this.add.ellipse(0, 18, 38, 18, 0x1d2732, 0.22),
      this.add.ellipse(0, 8, 34, 42, markerColor),
      this.add.circle(0, -18, 18, 0xf1c391),
      this.add.circle(-6, -20, 2, 0x1d2732),
      this.add.circle(6, -20, 2, 0x1d2732),
      this.add.text(0, 13, this.getInteractableInitial(interactable), {
        align: 'center',
        color: '#fff8e8',
        fixedWidth: 24,
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
      }).setOrigin(0.5),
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

  private createPlayer(position: Vector3State): void {
    const player = this.appearanceStyle;
    const { player: visualPlayer } = this.visualTheme;

    this.player = this.add.container(position.x, position.y);
    this.playerShadow = this.add.ellipse(
      0,
      24,
      58,
      18,
      visualPlayer.shadowColor,
      0.28,
    );
    this.playerBody = this.add.ellipse(0, 0, 56, 38, player.bodyColor);
    this.playerHead = this.add.ellipse(27, -14, 34, 28, player.headColor);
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
    );
    this.playerEye = this.add.circle(34, -19, 3, visualPlayer.eyeColor);
    this.playerWing = this.add.ellipse(-6, 6, 34, 18, player.wingColor, 0.88);
    const leftLeg = this.add
      .line(-13, 26, 0, 0, -8, 18, visualPlayer.legColor)
      .setLineWidth(3);
    const rightLeg = this.add
      .line(11, 26, 0, 0, 8, 18, visualPlayer.legColor)
      .setLineWidth(3);
    this.playerBeret = this.add.ellipse(29, -31, 32, 12, player.beretColor);

    this.player.add([
      this.playerShadow,
      this.playerBody,
      this.playerWing,
      this.playerHead,
      this.playerBeak,
      this.playerEye,
      leftLeg,
      rightLeg,
      this.playerBeret,
    ]);
    this.updatePlayerDepth();
  }

  private createCameraTarget(position: Vector3State): void {
    this.cameraTarget = this.add.zone(position.x, position.y, 1, 1);
  }

  private createHud(): void {
    const { uiSkin } = this.visualTheme;

    const hudPanel = this.add
      .container(20, 18)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH);
    hudPanel.add(this.createPanelBackground(430, 128, 'panel', 'accent', 0.9));
    this.hudZoneText = this.add.text(18, 14, this.getZoneDisplayName(this.currentZone), {
      color: uiSkin.colors.accent,
      fontFamily: uiSkin.fontFamilies.heading,
      fontSize: '18px',
      fontStyle: 'bold',
    });
    hudPanel.add(this.hudZoneText);
    this.hudQuestStatusText = this.add.text(18, 42, '', {
      color: uiSkin.colors.panelText,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '14px',
    });
    this.objectiveText = this.add.text(18, 66, '', {
      color: uiSkin.colors.panelText,
      fixedWidth: 392,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '17px',
      wordWrap: { width: 392 },
    });
    this.hudInventoryText = this.add.text(18, 104, '', {
      color: uiSkin.colors.panelText,
      fixedWidth: 392,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '13px',
    });
    hudPanel.add([
      this.hudQuestStatusText,
      this.objectiveText,
      this.hudInventoryText,
    ]);

    const navPanel = this.add
      .container(690, 18)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH);
    navPanel.add(this.createPanelBackground(250, 128, 'panel', 'accent', 0.9));
    this.hudKitTitleText = this.add.text(
      18,
      14,
      this.t(firstPlayableMessageIds.ui.kitTitle, 'Pigeon Kit'),
      {
        color: uiSkin.colors.accent,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '16px',
        fontStyle: 'bold',
      },
    );
    navPanel.add(this.hudKitTitleText);
    this.hudPanelNavTexts = {
      questLog: this.createHudNavText(
        18,
        44,
        'J',
        uiPanelMessageIds.questLog,
        'Quest',
      ),
      inventory: this.createHudNavText(
        18,
        72,
        'I',
        uiPanelMessageIds.inventory,
        'Bag',
      ),
      map: this.createHudNavText(18, 100, 'M', uiPanelMessageIds.map, 'Map'),
    };
    navPanel.add(Object.values(this.hudPanelNavTexts));

    this.promptText = this.add
      .text(480, 500, '', {
        align: 'center',
        backgroundColor: uiSkin.colors.promptPanel,
        color: uiSkin.colors.promptText,
        fixedWidth: 520,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '18px',
        fontStyle: 'bold',
        padding: { x: 14, y: 10 },
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 1)
      .setVisible(false);

    this.dialoguePanel = this.add
      .container(480, 430)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 2)
      .setVisible(false);
    this.dialoguePanel.add([
      this.add
        .rectangle(0, 0, 820, 138, this.hexThemeColor('panel'), 0.96)
        .setStrokeStyle(3, this.hexThemeColor('accent'), 0.86),
      this.add.ellipse(-350, -12, 82, 82, this.hexThemeColor('promptPanel'), 0.95),
      this.add.text(
        -350,
        -36,
        this.t(firstPlayableMessageIds.ui.brandParis, 'PARIS'),
        {
        align: 'center',
        color: uiSkin.colors.promptText,
        fixedWidth: 76,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '12px',
        fontStyle: 'bold',
        },
      ).setOrigin(0.5),
      this.add.text(
        -350,
        -12,
        this.t(firstPlayableMessageIds.ui.brandPigeon, 'PIGEON'),
        {
        align: 'center',
        color: uiSkin.colors.promptText,
        fixedWidth: 76,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '12px',
        fontStyle: 'bold',
        },
      ).setOrigin(0.5),
    ]);
    this.dialogueSpeaker = this.add.text(-292, -52, '', {
      color: uiSkin.colors.accent,
      fontFamily: uiSkin.fontFamilies.dialogue,
      fontSize: '18px',
      fontStyle: 'bold',
    });
    this.dialogueText = this.add.text(-292, -22, '', {
      color: uiSkin.colors.panelText,
      fontFamily: uiSkin.fontFamilies.dialogue,
      fontSize: '18px',
      lineSpacing: 5,
      wordWrap: { width: 650 },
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
    ).setVisible(this.isCompleted());

    this.pauseOverlay = this.createPauseOverlay().setVisible(false);
  }

  private createPanelBackground(
    width: number,
    height: number,
    fillColorId: string,
    strokeColorId: string,
    alpha: number,
  ): Phaser.GameObjects.Rectangle {
    return this.add
      .rectangle(0, 0, width, height, this.hexThemeColor(fillColorId), alpha)
      .setOrigin(0)
      .setStrokeStyle(2, this.hexThemeColor(strokeColorId), 0.72);
  }

  private createHudNavText(
    x: number,
    y: number,
    key: string,
    labelId: MessageId,
    labelFallback: string,
  ): Phaser.GameObjects.Text {
    const { uiSkin } = this.visualTheme;

    return this.add.text(x, y, `${key}  ${this.t(labelId, labelFallback)}`, {
      color: uiSkin.colors.panelText,
      fixedWidth: 210,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '15px',
    });
  }

  private createQuestLogPanel(): Phaser.GameObjects.Container {
    const { uiSkin } = this.visualTheme;
    const panel = this.add
      .container(92, 82)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 5);

    panel.add(this.createPanelBackground(776, 360, 'panel', 'accent', 1));
    panel.add(
      this.add.text(28, 24, this.getQuestTitle(), {
        color: uiSkin.colors.accent,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '24px',
        fontStyle: 'bold',
      }),
    );
    panel.add(
      this.add.text(28, 62, this.getQuestPremise(), {
        color: uiSkin.colors.panelText,
        fixedWidth: 712,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '15px',
        wordWrap: { width: 712 },
      }),
    );

    this.questStageTexts = crumbCourierQuest.objectives.map((_, index) => {
      return this.add.text(52, 138 + index * 42, '', {
        color: uiSkin.colors.panelText,
        fixedWidth: 672,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '17px',
        wordWrap: { width: 672 },
      });
    });
    panel.add(this.questStageTexts);
    this.questRewardText = this.add.text(28, 318, '', {
      color: uiSkin.colors.panelText,
      fixedWidth: 720,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '15px',
    });
    panel.add(this.questRewardText);

    return panel;
  }

  private createInventoryPanel(): Phaser.GameObjects.Container {
    const { uiSkin } = this.visualTheme;
    const panel = this.add
      .container(112, 76)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 5);

    panel.add(this.createPanelBackground(736, 372, 'panel', 'accent', 1));
    panel.add(
      this.add.text(28, 24, this.t(firstPlayableMessageIds.ui.inventoryTitle, 'Inventory'), {
        color: uiSkin.colors.accent,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '24px',
        fontStyle: 'bold',
      }),
    );
    panel.add(
      this.add.text(28, 62, this.getEquipmentCatalogDisplayName(), {
        color: uiSkin.colors.panelText,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '15px',
      }),
    );

    this.inventoryItemTexts = Array.from({ length: 5 }, (_, index) => {
      return this.add.text(42, 112 + index * 42, '', {
        color: uiSkin.colors.panelText,
        fixedWidth: 640,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '17px',
        wordWrap: { width: 640 },
      });
    });
    panel.add(this.inventoryItemTexts);
    this.equipmentText = this.add.text(42, 322, '', {
      color: uiSkin.colors.panelText,
      fixedWidth: 640,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '15px',
      wordWrap: { width: 640 },
    });
    panel.add(this.equipmentText);

    return panel;
  }

  private createMapPanel(): Phaser.GameObjects.Container {
    const { uiSkin } = this.visualTheme;
    const panel = this.add
      .container(584, 156)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 5);
    const mapBounds = {
      x: 26,
      y: 88,
      width: 296,
      height: 178,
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

    panel.add(this.createPanelBackground(350, 356, 'panel', 'accent', 1));
    panel.add(
      this.add.text(26, 24, this.t(firstPlayableMessageIds.ui.mapTitle, 'Map'), {
        color: uiSkin.colors.accent,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '24px',
        fontStyle: 'bold',
      }),
    );
    panel.add(
      this.add.text(26, 58, this.getZoneDisplayName(mapZone), {
        color: uiSkin.colors.panelText,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '15px',
      }),
    );
    panel.add(
      this.add
        .rectangle(
          this.mapOriginX,
          this.mapOriginY,
          scaledMapWidth * this.mapScale,
          scaledMapHeight * this.mapScale,
          this.getZoneGroundColor(mapZone),
          1,
        )
        .setOrigin(0)
        .setStrokeStyle(2, this.hexThemeColor('promptPanel'), 0.74),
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
            ? this.hexThemeColor('accent')
            : this.hexThemeColor('promptPanel'),
          0.95,
        ),
      );
    });
    mapZone.exits.forEach((exit) => {
      const point = this.mapPointFor(exit.position);
      panel.add(
        this.add.circle(point.x, point.y, 3, this.hexThemeColor('panel'), 0.95),
      );
    });

    this.mapObjectiveMarker = this.add.ellipse(
      this.mapOriginX,
      this.mapOriginY,
      14,
      14,
      this.hexThemeColor('accent'),
      0.18,
    );
    this.mapObjectiveMarker.setStrokeStyle(2, this.hexThemeColor('accent'), 0.98);
    this.mapPlayerMarker = this.add.ellipse(
      this.mapOriginX,
      this.mapOriginY,
      12,
      12,
      this.hexThemeColor('promptPanel'),
      1,
    );
    this.mapPlayerMarker.setStrokeStyle(2, this.hexThemeColor('panel'), 0.9);
    this.mapObjectiveText = this.add.text(26, 294, '', {
      color: uiSkin.colors.panelText,
      fixedWidth: 296,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '15px',
      wordWrap: { width: 296 },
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
    const { uiSkin } = this.visualTheme;
    const overlay = this.add
      .container(0, 0)
      .setScrollFactor(0)
      .setDepth(UI_DEPTH + 10);
    const menuRows = [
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

    this.settingsText = this.add.text(238, 252, '', {
      color: uiSkin.colors.overlayText,
      fixedWidth: 484,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '15px',
      lineSpacing: 5,
      wordWrap: { width: 484 },
    });

    overlay.add([
      this.add
        .rectangle(
          0,
          0,
          VIEWPORT_WIDTH,
          VIEWPORT_HEIGHT,
          this.hexThemeColor('overlayBackdrop'),
          0.72,
        )
        .setOrigin(0),
      this.add
        .rectangle(480, 270, 580, 430, this.hexThemeColor('overlayPanel'), 0.98)
        .setStrokeStyle(4, this.hexThemeColor('panel')),
      this.add.text(
        480,
        98,
        this.t(firstPlayableMessageIds.ui.pauseTitle, 'Paused'),
        {
        align: 'center',
        color: uiSkin.colors.panel,
        fixedWidth: 500,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '32px',
        fontStyle: 'bold',
        },
      ).setOrigin(0.5),
      this.add.text(238, 140, menuRows.join('\n'), {
        color: uiSkin.colors.overlayText,
        fixedWidth: 484,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '17px',
        lineSpacing: 8,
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
    const { uiSkin } = this.visualTheme;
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
        this.hexThemeColor('overlayBackdrop'),
        0.72,
      ),
      this.add
        .rectangle(0, 0, 620, 180, this.hexThemeColor('overlayPanel'), 0.96)
        .setStrokeStyle(4, this.hexThemeColor('panel')),
      this.add.text(0, -44, title, {
        align: 'center',
        color: uiSkin.colors.panel,
        fixedWidth: 560,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '30px',
        fontStyle: 'bold',
      }).setOrigin(0.5),
      this.add.text(0, 20, body, {
        align: 'center',
        color: uiSkin.colors.overlayText,
        fixedWidth: 540,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '18px',
        wordWrap: { width: 520 },
      }).setOrigin(0.5),
    ]);

    return overlay;
  }

  private hexThemeColor(colorId: string): number {
    const color = this.visualTheme.uiSkin.colors[colorId];

    if (!color) {
      throw new Error(`Missing visual theme UI color '${colorId}'.`);
    }

    return Number.parseInt(color.replace('#', '').slice(0, 6), 16);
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

  private dispatchAudioEvent(eventId: string): void {
    const hasAudibleCue = this.audioThemeRuntime
      .resolveCuesForEvent(eventId)
      .some((event) => getEffectiveAudioVolume(this.settings, event.bus.kind) > 0);

    if (hasAudibleCue) {
      this.audioThemeRuntime.dispatchEvent(eventId);
    }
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

  private getQuestPremise(): string {
    return this.t(
      firstPlayableMessageIds.story.questPremise(crumbCourierQuest.id),
      crumbCourierQuest.premise,
    );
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

  private getQuestRewardName(rewardId: string, fallback: string): string {
    return this.t(
      firstPlayableMessageIds.story.questRewardName(
        crumbCourierQuest.id,
        rewardId,
      ),
      fallback,
    );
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
    }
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

      if (distance <= exit.radius && distance < nearestDistance) {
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

    return true;
  }

  private getPromptText(interactable: StreetInteractable): string {
    const promptStatus = this.getQuestStatusKey(interactable.promptByStatus);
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
      this.useZoneExit(this.activeInteraction.exit);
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

    if (interactable.id === 'prop_fountain') {
      this.dispatchAudioEvent(audioEventIds.fountainInspected);
    }

    const dialogueId = this.getInteractableDialogueId(interactable);

    if (dialogueId) {
      this.showDialogueById(dialogueId);
    }
  }

  private useZoneExit(exit: ContentPackZoneExit): void {
    const transition = resolveZoneExit(
      firstPlayableContent,
      this.currentZone.id,
      exit.id,
    );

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
      this.persistSnapshot();
      this.updateQuestUi();
      this.updateBeretVisibility();
      this.completionOverlay.setVisible(true);
      return;
    }

    this.showDialogueById('cafeAfterComplete');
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

  private showDialogueById(dialogueId: string): void {
    this.showDialogue(dialogueId, firstPlayableContent.dialogue[dialogueId] ?? []);
  }

  private showDialogue(dialogueId: string, lines: readonly DialogueLine[]): void {
    this.dialogueTimer?.remove(false);

    if (lines.length === 0) {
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
      this.dialoguePanel.setVisible(false);
      return;
    }

    this.dispatchAudioEvent(audioEventIds.dialogueOpen);

    if (!this.settings.subtitles) {
      this.dialoguePanel.setVisible(false);
      return;
    }

    this.dialogueSpeaker.setText(
      this.t(
        firstPlayableMessageIds.story.dialogueLineSpeaker(dialogueId, lineIndex),
        line.speaker,
      ),
    );
    this.dialogueText.setText(
      this.t(
        firstPlayableMessageIds.story.dialogueLineText(dialogueId, lineIndex),
        line.text,
      ),
    );
    this.dialoguePanel.setVisible(true);
    this.promptText.setVisible(false);

    const nextLineIndex = lineIndex + 1;
    const delayMs = nextLineIndex < lines.length ? 2800 : 3600;

    this.dialogueTimer = this.time.delayedCall(delayMs, () => {
      if (nextLineIndex < lines.length) {
        this.showDialogueLine(dialogueId, lines, nextLineIndex);
        return;
      }

      this.dialoguePanel.setVisible(false);
    });
  }

  private getInteractableDialogueId(
    interactable: StreetInteractable,
  ): string | undefined {
    const dialogueId = this.getQuestStatusString(interactable.dialogueByStatus);

    return dialogueId && firstPlayableContent.dialogue[dialogueId]
      ? dialogueId
      : undefined;
  }

  private getQuestStatusString(
    valuesByStatus: QuestStatusStringMap | undefined,
  ): string | undefined {
    const statusKey = this.getQuestStatusKey(valuesByStatus);

    return statusKey ? valuesByStatus?.[statusKey] : undefined;
  }

  private getQuestStatusKey(
    valuesByStatus: QuestStatusStringMap | undefined,
  ): keyof QuestStatusStringMap | undefined {
    if (!valuesByStatus) {
      return undefined;
    }

    return valuesByStatus[this.questState.status] !== undefined
      ? this.questState.status
      : valuesByStatus.default !== undefined
        ? 'default'
        : undefined;
  }

  private updateQuestUi(): void {
    this.hudQuestStatusText.setText(
      `${this.getQuestTitle()} - ${this.getQuestStatusLabel(this.questState.status)}`,
    );
    this.objectiveText.setText(
      this.t(firstPlayableMessageIds.ui.objective, 'Objective: {objective}', {
        objective: this.getQuestObjectiveText(this.questState.status),
      }),
    );
    this.hudInventoryText.setText(this.getHudInventoryText());
    this.updateQuestLogPanel();
    this.updateInventoryPanel();
    this.updateMapPanel();
    this.updatePanelNav();
  }

  private updateQuestLogPanel(): void {
    crumbCourierQuest.objectives.forEach((objective, index) => {
      const stageState = this.getQuestStageState(objective.status);
      const marker =
        stageState === 'completed'
          ? '[x]'
          : stageState === 'active'
            ? '>>'
            : '[ ]';
      const stageText = this.questStageTexts[index];

      stageText
        ?.setText(
          `${marker} ${this.getQuestObjectiveText(objective.status)}`,
        )
        .setColor(
          stageState === 'active'
            ? this.visualTheme.uiSkin.colors.accent
            : this.visualTheme.uiSkin.colors.panelText,
        )
        .setAlpha(stageState === 'upcoming' ? 0.62 : 1);
    });

    const rewardNames = crumbCourierQuest.rewards
      .map((reward) => this.getQuestRewardName(reward.id, reward.name))
      .join(', ');
    const rewardClaimed = this.questState.rewards.some(
      (reward) => reward.id === CRUMB_COURIER_REWARD_ID,
    );
    this.questRewardText.setText(
      this.t(firstPlayableMessageIds.ui.questReward, 'Reward: {rewards} {status}', {
        rewards: rewardNames,
        status: rewardClaimed
          ? this.t(firstPlayableMessageIds.ui.questRewardClaimed, 'claimed')
          : this.t(firstPlayableMessageIds.ui.questRewardPending, 'pending'),
      }),
    );
  }

  private getQuestStageState(
    objectiveStatus: CrumbCourierQuestStatus,
  ): QuestStageState {
    const currentIndex = questStatusOrder.indexOf(this.questState.status);
    const objectiveIndex = questStatusOrder.indexOf(objectiveStatus);

    if (objectiveIndex < currentIndex || this.questState.status === 'completed') {
      return 'completed';
    }

    return objectiveIndex === currentIndex ? 'active' : 'upcoming';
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
        `${this.getZoneDisplayName(this.currentZone)}\n${this.getQuestObjectiveText(this.questState.status)}`,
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
      })}\n${this.getQuestObjectiveText(this.questState.status)}`,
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
    if (this.questState.status === 'completed') {
      return undefined;
    }

    if (this.questState.status === 'accepted') {
      return this.findInteractable('item_chalk_tag');
    }

    return this.findInteractable('npc_cafe_owner');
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

  private updateBeretVisibility(): void {
    this.playerBeret?.setVisible(
      this.appearanceStyle.showBeretAccessory ||
        Boolean(this.equipment.slotItems.head?.includes(CRUMB_COURIER_REWARD_ID)),
    );
  }

  private updatePlayerDepth(): void {
    this.player.setDepth(this.player.y + 40);
  }

  private updatePlayerVisuals(): void {
    if (this.settings.reducedMotion) {
      this.player.setScale(this.getFacingScaleX(1), 1);
      this.playerBody.setY(PLAYER_PART_BASE_Y.body);
      this.playerHead.setY(PLAYER_PART_BASE_Y.head);
      this.playerBeak.setY(PLAYER_PART_BASE_Y.beak);
      this.playerEye.setY(PLAYER_PART_BASE_Y.eye);
      this.playerBeret.setY(PLAYER_PART_BASE_Y.beret);
      this.playerWing
        .setY(PLAYER_PART_BASE_Y.wing)
        .setAngle(0)
        .setFillStyle(this.appearanceStyle.wingColor, 0.88);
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

    this.player.setScale(this.getFacingScaleX(depthScale), depthScale);
    this.playerBody.setY(PLAYER_PART_BASE_Y.body + lift);
    this.playerHead.setY(PLAYER_PART_BASE_Y.head + lift * 0.55);
    this.playerBeak.setY(PLAYER_PART_BASE_Y.beak + lift * 0.55);
    this.playerEye.setY(PLAYER_PART_BASE_Y.eye + lift * 0.55);
    this.playerBeret.setY(PLAYER_PART_BASE_Y.beret + lift * 0.55);
    this.playerWing
      .setY(PLAYER_PART_BASE_Y.wing + lift * 0.35)
      .setAngle(cues.wingAngle)
      .setFillStyle(
        this.isHopFlapping()
          ? this.appearanceStyle.wingHopColor
          : this.appearanceStyle.wingColor,
        0.88,
      );
    this.playerShadow
      .setPosition(cues.shadowOffsetX, cues.shadowOffsetY)
      .setAlpha(cues.shadowAlpha)
      .setScale(cues.shadowScaleX, cues.shadowScaleY);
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
      objective: this.getQuestObjectiveText(this.questState.status),
      playerPosition: {
        x: this.player.x,
        y: this.player.y,
      },
      questId: crumbCourierQuest.id,
      questState: this.questState.status,
      settings: {
        language: this.settings.language,
        masterVolume: this.settings.volume.master,
        muted: this.settings.volume.muted,
        reducedMotion: this.settings.reducedMotion,
        subtitles: this.settings.subtitles,
      },
      performance: frameRate ? { frameRate } : undefined,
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
  }

  private restartFirstPlayable(): void {
    clearFirstPlayableSnapshot();
    this.scene.restart();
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
