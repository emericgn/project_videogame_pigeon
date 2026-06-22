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
} from '../player/equipment';
import {
  CRUMB_COURIER_REWARD_ID,
  advanceCrumbCourier,
  crumbCourierQuest,
  getObjectiveText,
  type CrumbCourierRuntimeState,
} from '../game/questState';
import {
  firstPlayableContent,
  type DialogueLine,
  type QuestStatusStringMap,
  type RectSpec,
  type StreetInteractable,
} from '../content/firstPlayableContent';
import { publishDebugState } from '../runtime/debugState';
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
import type {
  AppearanceState,
  EquipmentLoadoutState,
  FacingDirection,
  InventoryState,
  Vector3State,
} from '../runtime/saveState';
import { defaultVisualTheme } from '../themes/defaultVisualTheme';

type ActionKeys = Record<PlayerInputAction, Phaser.Input.Keyboard.Key[]>;
type PlayerVisualState = 'idle' | 'walk' | 'fly-hop';

const PLAYER_SPEED = 170;
const HOP_FLAP_SPEED = 260;
const HOP_FLAP_DURATION_MS = 260;
const PLAYER_FOOTPRINT = {
  width: 34,
  height: 24,
} as const;
const CAMERA_FOLLOW_LERP = 0.12;
const POSITION_SAVE_INTERVAL_MS = 500;
const SETTINGS_VOLUME_STEP = 0.1;

export class BootScene extends Phaser.Scene {
  private readonly visualTheme = defaultVisualTheme;
  private readonly audioThemeRuntime = createAudioThemeRuntime(defaultAudioTheme);
  private actionKeys!: ActionKeys;
  private player!: Phaser.GameObjects.Container;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private playerBody!: Phaser.GameObjects.Ellipse;
  private playerHead!: Phaser.GameObjects.Ellipse;
  private playerWing!: Phaser.GameObjects.Ellipse;
  private playerBeret!: Phaser.GameObjects.Ellipse;
  private chalkTag!: Phaser.GameObjects.Container;
  private dialogueTimer?: Phaser.Time.TimerEvent;
  private objectiveText!: Phaser.GameObjects.Text;
  private promptText!: Phaser.GameObjects.Text;
  private dialoguePanel!: Phaser.GameObjects.Container;
  private dialogueSpeaker!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private settingsText!: Phaser.GameObjects.Text;
  private completionOverlay!: Phaser.GameObjects.Container;
  private pauseOverlay!: Phaser.GameObjects.Container;
  private appearanceStyle!: AppearanceRenderStyle;
  private blockers: Phaser.Geom.Rectangle[] = [];
  private activeInteractable: StreetInteractable | undefined;
  private appearance!: AppearanceState;
  private inventory!: InventoryState;
  private equipment!: EquipmentLoadoutState;
  private facing: FacingDirection = firstPlayableContent.playerStart.facing;
  private hopFlapUntil = 0;
  private lastSavedAt = 0;
  private paused = false;
  private settings!: GameSettings;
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
    this.facing = firstPlayableContent.playerStart.facing;

    this.actionKeys = this.createActionKeys();
    this.blockers = firstPlayableContent.blockers.map(
      (blocker) =>
        new Phaser.Geom.Rectangle(
          blocker.x,
          blocker.y,
          blocker.width,
          blocker.height,
        ),
    );

    this.cameras.main.setBackgroundColor(this.visualTheme.scene.backgroundColor);
    this.cameras.main.setBounds(
      0,
      0,
      firstPlayableContent.zone.width,
      firstPlayableContent.zone.height,
    );

    this.createStreetSlice();
    this.createInteractables();
    this.createPlayer(snapshot.position);
    this.createHud();
    this.applySettings();
    this.dispatchAudioEvent(audioEventIds.zoneEnterRueDesMiettes);
    this.updateQuestUi();
    this.updateChalkVisibility();
    this.updateBeretVisibility();
    this.publishSceneDebugState();

    const cameraFollowLerp = this.getCameraFollowLerp();
    this.cameras.main.startFollow(
      this.player,
      false,
      cameraFollowLerp,
      cameraFollowLerp,
      0,
      80,
    );
    this.cameras.main.setDeadzone(170, 120);
  }

  update(_time: number, delta: number): void {
    if (this.wasActionJustDown('restart')) {
      this.restartFirstPlayable();
      return;
    }

    if (this.wasActionJustDown('pause')) {
      this.setPaused(!this.paused);
      this.dispatchAudioEvent(
        this.paused ? audioEventIds.pauseOpened : audioEventIds.pauseClosed,
      );
    }

    if (!this.paused && !this.isCompleted()) {
      this.updateMovement(delta);
    }

    this.updateInteractionPrompt();

    if (!this.paused && this.wasActionJustDown('interact')) {
      this.useActiveInteraction();
    }

    this.updatePlayerDepth();
    this.updatePlayerVisuals();
    this.persistPositionPeriodically();
    this.publishSceneDebugState();
  }

  private createStreetSlice(): void {
    const { width, height } = firstPlayableContent.zone;

    this.add
      .rectangle(
        width / 2,
        height / 2,
        width,
        height,
        this.visualTheme.scene.groundColor,
      )
      .setDepth(0);
    this.add
      .rectangle(width / 2, 510, width, 278, this.visualTheme.scene.streetColor)
      .setDepth(2);
    this.add
      .rectangle(
        width / 2,
        508,
        width,
        16,
        this.visualTheme.scene.streetEdgeColor,
      )
      .setDepth(3);
    this.add
      .rectangle(
        width / 2,
        762,
        width,
        24,
        this.visualTheme.scene.streetEdgeColor,
      )
      .setDepth(3);
    this.add
      .rectangle(800, 840, width, 104, this.visualTheme.scene.grassColor)
      .setDepth(4);

    firstPlayableContent.decorativeRects.forEach((rect) => {
      this.addWorldRect(rect, false);
    });
    firstPlayableContent.blockers.forEach((rect) => {
      this.addWorldRect(rect, true);
    });
  }

  private addWorldRect(rect: RectSpec, hasStroke: boolean): void {
    const rectangle = this.add
      .rectangle(rect.x, rect.y, rect.width, rect.height, rect.color)
      .setOrigin(0)
      .setDepth(rect.depthY ?? rect.y + rect.height);

    if (hasStroke || rect.strokeColor) {
      rectangle.setStrokeStyle(3, rect.strokeColor ?? 0x1e2a35, 0.86);
    }

    if (rect.label) {
      this.add
        .text(rect.x + rect.width / 2, rect.y + 18, rect.label, {
          color: '#1d2732',
          fontFamily: 'Arial, Helvetica, sans-serif',
          fontSize: '18px',
          fontStyle: 'bold',
        })
        .setOrigin(0.5)
        .setDepth((rect.depthY ?? rect.y + rect.height) + 1);
    }
  }

  private createInteractables(): void {
    const cafeOwner = this.findInteractable('npc_cafe_owner');
    const owner = this.add
      .container(cafeOwner.position.x, cafeOwner.position.y)
      .setDepth(cafeOwner.position.y);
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

    const chalk = this.findInteractable('item_chalk_tag');
    this.chalkTag = this.add
      .container(chalk.position.x, chalk.position.y)
      .setDepth(chalk.position.y);
    this.chalkTag.add([
      this.add.rectangle(0, 0, 52, 28, 0xf4efe0).setStrokeStyle(3, 0x3b3a34),
      this.add.text(0, 0, 'SOUP', {
        color: '#354148',
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
      }).setOrigin(0.5),
    ]);

    firstPlayableContent.interactables.forEach((interactable) => {
      if (interactable.kind === 'npc' && interactable.id !== 'npc_cafe_owner') {
        this.createNpcMarker(interactable);
      }
    });

    firstPlayableContent.interactables.forEach((interactable) => {
      this.add
        .circle(
          interactable.position.x,
          interactable.position.y,
          interactable.radius,
          this.visualTheme.scene.interactionRingColor,
          0.06,
        )
        .setStrokeStyle(1, this.visualTheme.scene.interactionRingColor, 0.08)
        .setDepth(interactable.position.y - 1);
    });
  }

  private createNpcMarker(interactable: StreetInteractable): void {
    const markerColor = this.getNpcMarkerColor(interactable.id);
    const marker = this.add
      .container(interactable.position.x, interactable.position.y)
      .setDepth(interactable.position.y);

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
    return interactable.name.trim().slice(0, 1).toUpperCase() || '?';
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
    const beak = this.add.triangle(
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
    const eye = this.add.circle(34, -19, 3, visualPlayer.eyeColor);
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
      beak,
      eye,
      leftLeg,
      rightLeg,
      this.playerBeret,
    ]);
    this.updatePlayerDepth();
  }

  private createHud(): void {
    const { uiSkin } = this.visualTheme;

    this.objectiveText = this.add
      .text(24, 22, '', {
        backgroundColor: uiSkin.colors.panel,
        color: uiSkin.colors.panelText,
        fixedWidth: 600,
        fontFamily: uiSkin.fontFamilies.body,
        fontSize: '18px',
        padding: { x: 14, y: 10 },
        wordWrap: { width: 570 },
      })
      .setScrollFactor(0)
      .setDepth(10_000);

    this.promptText = this.add
      .text(480, 492, '', {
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
      .setDepth(10_001)
      .setVisible(false);

    this.dialoguePanel = this.add
      .container(480, 405)
      .setScrollFactor(0)
      .setDepth(10_002)
      .setVisible(false);
    this.dialoguePanel.add(
      this.add
        .rectangle(
          0,
          0,
          760,
          116,
          this.hexThemeColor('panel'),
          0.96,
        )
        .setStrokeStyle(3, this.hexThemeColor('panelText'), 0.72),
    );
    this.dialogueSpeaker = this.add.text(-356, -42, '', {
      color: uiSkin.colors.accent,
      fontFamily: uiSkin.fontFamilies.dialogue,
      fontSize: '18px',
      fontStyle: 'bold',
    });
    this.dialogueText = this.add.text(-356, -12, '', {
      color: uiSkin.colors.panelText,
      fontFamily: uiSkin.fontFamilies.dialogue,
      fontSize: '18px',
      wordWrap: { width: 704 },
    });
    this.dialoguePanel.add([this.dialogueSpeaker, this.dialogueText]);

    this.completionOverlay = this.createOverlay(
      'First playable complete',
      'Madame Brioche declares you an accredited crumb courier. Press R to restart.',
    ).setVisible(this.isCompleted());

    this.pauseOverlay = this.createPauseSettingsOverlay().setVisible(false);
  }

  private createOverlay(
    title: string,
    body: string,
  ): Phaser.GameObjects.Container {
    const { uiSkin } = this.visualTheme;
    const overlay = this.add
      .container(480, 270)
      .setScrollFactor(0)
      .setDepth(10_010);
    overlay.add([
      this.add.rectangle(0, 0, 960, 540, this.hexThemeColor('overlayBackdrop'), 0.72),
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

  private createPauseSettingsOverlay(): Phaser.GameObjects.Container {
    const { uiSkin } = this.visualTheme;
    const overlay = this.add
      .container(480, 270)
      .setScrollFactor(0)
      .setDepth(10_010);

    this.settingsText = this.add.text(-300, -88, '', {
      color: uiSkin.colors.overlayText,
      fixedWidth: 600,
      fontFamily: uiSkin.fontFamilies.body,
      fontSize: '17px',
      lineSpacing: 7,
      wordWrap: { width: 600 },
    });

    overlay.add([
      this.add.rectangle(0, 0, 960, 540, this.hexThemeColor('overlayBackdrop'), 0.72),
      this.add
        .rectangle(0, 0, 690, 340, this.hexThemeColor('overlayPanel'), 0.96)
        .setStrokeStyle(4, this.hexThemeColor('panel')),
      this.add.text(0, -132, 'Paused', {
        align: 'center',
        color: uiSkin.colors.panel,
        fixedWidth: 600,
        fontFamily: uiSkin.fontFamilies.heading,
        fontSize: '30px',
        fontStyle: 'bold',
      }).setOrigin(0.5),
      this.settingsText,
    ]);

    this.updateSettingsUi();

    return overlay;
  }

  private hexThemeColor(colorId: string): number {
    const color = this.visualTheme.uiSkin.colors[colorId];

    if (!color) {
      throw new Error(`Missing visual theme UI color '${colorId}'.`);
    }

    return Number.parseInt(color.replace('#', '').slice(0, 6), 16);
  }

  private setPaused(paused: boolean): void {
    this.paused = paused;
    this.pauseOverlay.setVisible(this.paused);
    this.updateSettingsUi();
  }

  private applySettings(): void {
    this.updateSettingsUi();

    if (!this.settings.subtitles) {
      this.dialoguePanel.setVisible(false);
    }

    if (this.settings.reducedMotion) {
      this.hopFlapUntil = 0;
    }

    this.cameras.main.setLerp(
      this.getCameraFollowLerp(),
      this.getCameraFollowLerp(),
    );
  }

  private updateSettings(settings: GameSettings): void {
    this.settings = saveGameSettings(settings);
    this.applySettings();
  }

  private updateSettingsUi(): void {
    if (!this.settingsText) {
      return;
    }

    const volumeText = this.settings.volume.muted
      ? 'Muted'
      : `${Math.round(this.settings.volume.master * 100)}%`;
    const subtitlesText = this.settings.subtitles ? 'On' : 'Off';
    const reducedMotionText = this.settings.reducedMotion ? 'On' : 'Off';

    this.settingsText.setText(
      [
        `Volume: ${volumeText}  [ / ]`,
        `Subtitles: ${subtitlesText}  T`,
        `Language: ${this.getLanguageLabel()}  L`,
        `Reduced motion: ${reducedMotionText}  M`,
        `Mute: ${this.settings.volume.muted ? 'On' : 'Off'}  V`,
        '',
        `Move: ${this.formatActionControls('moveUp')} / ${this.formatActionControls('moveLeft')} / ${this.formatActionControls('moveDown')} / ${this.formatActionControls('moveRight')}`,
        `Interact: ${this.formatActionControls('interact')}`,
        `Hop-flap: ${this.formatActionControls('hopFlap')}`,
        `Pause: ${this.formatActionControls('pause')}    Restart: ${this.formatActionControls('restart')}`,
      ].join('\n'),
    );
  }

  private getLanguageLabel(): string {
    return this.settings.language === 'fr' ? 'French' : 'English';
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

  private updateMovement(delta: number): void {
    if (!this.settings.reducedMotion && this.wasActionJustDown('hopFlap')) {
      this.hopFlapUntil = this.time.now + HOP_FLAP_DURATION_MS;
    }

    const movement = new Phaser.Math.Vector2(
      Number(this.isActionDown('moveRight')) -
        Number(this.isActionDown('moveLeft')),
      Number(this.isActionDown('moveDown')) -
        Number(this.isActionDown('moveUp')),
    );

    if (movement.lengthSq() > 0) {
      movement.normalize();
      this.updateFacing(movement);
      const speed = this.isHopFlapping() ? HOP_FLAP_SPEED : PLAYER_SPEED;
      this.movePlayer(movement.x * speed * (delta / 1000), 0);
      this.movePlayer(0, movement.y * speed * (delta / 1000));
      this.visualState = this.isHopFlapping() ? 'fly-hop' : 'walk';
      return;
    }

    this.visualState = this.isHopFlapping() ? 'fly-hop' : 'idle';
  }

  private movePlayer(deltaX: number, deltaY: number): void {
    const nextX = Phaser.Math.Clamp(
      this.player.x + deltaX,
      PLAYER_FOOTPRINT.width / 2,
      firstPlayableContent.zone.width - PLAYER_FOOTPRINT.width / 2,
    );
    const nextY = Phaser.Math.Clamp(
      this.player.y + deltaY,
      PLAYER_FOOTPRINT.height / 2,
      firstPlayableContent.zone.height - PLAYER_FOOTPRINT.height / 2,
    );

    if (!this.wouldCollide(nextX, nextY)) {
      this.player.setPosition(nextX, nextY);
    }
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

  private updateFacing(movement: Phaser.Math.Vector2): void {
    if (Math.abs(movement.x) > Math.abs(movement.y)) {
      this.facing = movement.x > 0 ? 'east' : 'west';
      this.player.setScale(this.facing === 'west' ? -1 : 1, 1);
      return;
    }

    this.facing = movement.y > 0 ? 'south' : 'north';
  }

  private updateInteractionPrompt(): void {
    const previousInteractableId = this.activeInteractable?.id;
    const activeInteractable = this.getNearestInteractable();
    this.activeInteractable = activeInteractable;

    if (!activeInteractable) {
      this.promptText.setVisible(false);
      return;
    }

    this.promptText
      .setText(`E - ${this.getPromptText(activeInteractable)}`)
      .setVisible(true);

    if (activeInteractable.id !== previousInteractableId) {
      this.dispatchAudioEvent(audioEventIds.interactionPrompt);
    }
  }

  private getNearestInteractable(): StreetInteractable | undefined {
    let nearest: StreetInteractable | undefined;
    let nearestDistance = Number.POSITIVE_INFINITY;

    for (const interactable of firstPlayableContent.interactables) {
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
        nearest = interactable;
        nearestDistance = distance;
      }
    }

    return nearest;
  }

  private isInteractableEnabled(interactable: StreetInteractable): boolean {
    if (interactable.id === 'item_chalk_tag') {
      return this.questState.status !== 'tag_collected' &&
        this.questState.status !== 'completed';
    }

    return true;
  }

  private getPromptText(interactable: StreetInteractable): string {
    const authoredPrompt = this.getQuestStatusString(interactable.promptByStatus);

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
      ? `talk to ${interactable.name}`
      : `inspect ${interactable.name.toLowerCase()}`;
  }

  private useActiveInteraction(): void {
    if (!this.activeInteractable) {
      return;
    }

    this.dispatchAudioEvent(audioEventIds.interactionConfirm);

    if (this.activeInteractable.id === 'npc_cafe_owner') {
      this.useCafeOwnerInteraction();
      return;
    }

    if (this.activeInteractable.id === 'item_chalk_tag') {
      this.useChalkTagInteraction();
      return;
    }

    if (this.activeInteractable.id === 'prop_fountain') {
      this.dispatchAudioEvent(audioEventIds.fountainInspected);
    }

    this.showDialogue(this.getInteractableDialogue(this.activeInteractable));
  }

  private useCafeOwnerInteraction(): void {
    if (this.questState.status === 'not_started') {
      this.questState = advanceCrumbCourier(this.questState, 'accept');
      this.showDialogue(firstPlayableContent.dialogue.cafeIntro);
      this.dispatchAudioEvent(audioEventIds.crumbCourierAccepted);
      this.persistSnapshot();
      this.updateQuestUi();
      return;
    }

    if (this.questState.status === 'accepted') {
      this.showDialogue(firstPlayableContent.dialogue.cafeReminder);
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
      this.showDialogue(firstPlayableContent.dialogue.cafeComplete);
      this.dispatchAudioEvent(audioEventIds.crumbCourierCompleted);
      this.persistSnapshot();
      this.updateQuestUi();
      this.updateBeretVisibility();
      this.completionOverlay.setVisible(true);
      return;
    }

    this.showDialogue(firstPlayableContent.dialogue.cafeAfterComplete);
  }

  private useChalkTagInteraction(): void {
    if (this.questState.status !== 'accepted') {
      this.showDialogue(firstPlayableContent.dialogue.chalkBeforeQuest);
      return;
    }

    this.questState = advanceCrumbCourier(this.questState, 'collect_tag');
    this.showDialogue(firstPlayableContent.dialogue.chalkCollected);
    this.dispatchAudioEvent(audioEventIds.chalkTagCollected);
    this.updateChalkVisibility();
    this.persistSnapshot();
    this.updateQuestUi();
  }

  private showDialogue(lines: readonly DialogueLine[]): void {
    this.dialogueTimer?.remove(false);

    if (lines.length === 0) {
      this.dialoguePanel.setVisible(false);
      return;
    }

    this.showDialogueLine(lines, 0);
  }

  private showDialogueLine(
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
    this.dialogueSpeaker.setText(line.speaker);
    this.dialogueText.setText(line.text);
    this.dialoguePanel.setVisible(true);

    const nextLineIndex = lineIndex + 1;
    const delayMs = nextLineIndex < lines.length ? 2800 : 3600;

    this.dialogueTimer = this.time.delayedCall(delayMs, () => {
      if (nextLineIndex < lines.length) {
        this.showDialogueLine(lines, nextLineIndex);
        return;
      }

      this.dialoguePanel.setVisible(false);
    });
  }

  private getInteractableDialogue(
    interactable: StreetInteractable,
  ): readonly DialogueLine[] {
    const dialogueId = this.getQuestStatusString(interactable.dialogueByStatus);

    return dialogueId ? firstPlayableContent.dialogue[dialogueId] ?? [] : [];
  }

  private getQuestStatusString(
    valuesByStatus: QuestStatusStringMap | undefined,
  ): string | undefined {
    return valuesByStatus?.[this.questState.status] ?? valuesByStatus?.default;
  }

  private updateQuestUi(): void {
    this.objectiveText.setText(`Objective: ${getObjectiveText(this.questState)}`);
  }

  private updateChalkVisibility(): void {
    this.chalkTag.setVisible(
      this.questState.status !== 'tag_collected' &&
        this.questState.status !== 'completed',
    );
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
      this.playerBody.setY(0);
      this.playerWing
        .setAngle(0)
        .setFillStyle(this.appearanceStyle.wingColor, 0.88);
      this.playerShadow.setScale(1, 1);
      return;
    }

    const hop = this.isHopFlapping();
    const walkPulse =
      this.visualState === 'walk' ? Math.sin(this.time.now / 90) * 2 : 0;

    this.playerBody.setY(hop ? -10 : walkPulse);
    this.playerWing
      .setAngle(
        this.visualState === 'fly-hop'
          ? -22
          : this.visualState === 'walk'
            ? -8
            : 0,
      )
      .setFillStyle(
        hop
          ? this.appearanceStyle.wingHopColor
          : this.appearanceStyle.wingColor,
        0.88,
      );
    this.playerShadow.setScale(hop ? 0.76 : 1, hop ? 0.76 : 1);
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
    });
  }

  private getCurrentPosition(): Vector3State {
    return {
      x: Math.round(this.player.x),
      y: Math.round(this.player.y),
      z: 0,
    };
  }

  private publishSceneDebugState(): void {
    publishDebugState({
      scene: 'boot',
      activePrompt: this.activeInteractable
        ? {
            targetId: this.activeInteractable.id,
            text: this.getPromptText(this.activeInteractable),
          }
        : null,
      completed: this.isCompleted(),
      interactables: firstPlayableContent.interactables.map((interactable) => ({
        id: interactable.id,
        enabled: this.isInteractableEnabled(interactable),
        interactionRadius: interactable.radius,
        prompt: this.getPromptText(interactable),
        x: interactable.position.x,
        y: interactable.position.y,
      })),
      objective: getObjectiveText(this.questState),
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
    });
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
