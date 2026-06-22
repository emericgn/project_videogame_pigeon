import Phaser from 'phaser';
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
  type PlayerInputAction,
} from '../runtime/inputMapping';
import type {
  AppearanceState,
  EquipmentLoadoutState,
  FacingDirection,
  Vector3State,
} from '../runtime/saveState';

type ActionKeys = Record<PlayerInputAction, Phaser.Input.Keyboard.Key[]>;
type PlayerVisualState = 'idle' | 'walk' | 'fly-hop';

const PLAYER_SPEED = 170;
const HOP_FLAP_SPEED = 260;
const HOP_FLAP_DURATION_MS = 260;
const PLAYER_FOOTPRINT = {
  width: 34,
  height: 24,
} as const;
const POSITION_SAVE_INTERVAL_MS = 500;
const inputActions: readonly PlayerInputAction[] = [
  'moveLeft',
  'moveRight',
  'moveUp',
  'moveDown',
  'interact',
  'hopFlap',
  'pause',
  'restart',
];

export class BootScene extends Phaser.Scene {
  private actionKeys!: ActionKeys;
  private player!: Phaser.GameObjects.Container;
  private playerShadow!: Phaser.GameObjects.Ellipse;
  private playerBody!: Phaser.GameObjects.Ellipse;
  private playerWing!: Phaser.GameObjects.Ellipse;
  private playerBeret!: Phaser.GameObjects.Ellipse;
  private chalkTag!: Phaser.GameObjects.Container;
  private objectiveText!: Phaser.GameObjects.Text;
  private promptText!: Phaser.GameObjects.Text;
  private dialoguePanel!: Phaser.GameObjects.Container;
  private dialogueSpeaker!: Phaser.GameObjects.Text;
  private dialogueText!: Phaser.GameObjects.Text;
  private completionOverlay!: Phaser.GameObjects.Container;
  private pauseOverlay!: Phaser.GameObjects.Container;
  private blockers: Phaser.Geom.Rectangle[] = [];
  private activeInteractable: StreetInteractable | undefined;
  private appearance!: AppearanceState;
  private equipment!: EquipmentLoadoutState;
  private facing: FacingDirection = firstPlayableContent.playerStart.facing;
  private hopFlapUntil = 0;
  private lastSavedAt = 0;
  private paused = false;
  private readonly pendingTapActions = new Set<PlayerInputAction>();
  private questState!: CrumbCourierRuntimeState;
  private visualState: PlayerVisualState = 'idle';

  constructor() {
    super('boot');
  }

  create(): void {
    const snapshot = loadFirstPlayableSnapshot();

    this.questState = snapshot.questState;
    this.appearance = snapshot.appearance;
    this.equipment = snapshot.equipment;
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

    this.cameras.main.setBackgroundColor('#6a897f');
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
    this.updateQuestUi();
    this.updateChalkVisibility();
    this.updateBeretVisibility();
    this.publishSceneDebugState();

    this.cameras.main.startFollow(this.player, false, 0.12, 0.12, 0, 80);
    this.cameras.main.setDeadzone(170, 120);
  }

  update(_time: number, delta: number): void {
    if (this.wasActionJustDown('restart')) {
      this.restartFirstPlayable();
      return;
    }

    if (this.wasActionJustDown('pause')) {
      this.paused = !this.paused;
      this.pauseOverlay.setVisible(this.paused);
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
      .rectangle(width / 2, height / 2, width, height, 0x789383)
      .setDepth(0);
    this.add
      .rectangle(width / 2, 510, width, 278, 0x6f7480)
      .setDepth(2);
    this.add
      .rectangle(width / 2, 508, width, 16, 0x424b58)
      .setDepth(3);
    this.add
      .rectangle(width / 2, 762, width, 24, 0x424b58)
      .setDepth(3);
    this.add
      .rectangle(800, 840, width, 104, 0x8ab48f)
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
      this.add
        .circle(
          interactable.position.x,
          interactable.position.y,
          interactable.radius,
          0xffffff,
          0.06,
        )
        .setStrokeStyle(1, 0xffffff, 0.08)
        .setDepth(interactable.position.y - 1);
    });
  }

  private createPlayer(position: Vector3State): void {
    this.player = this.add.container(position.x, position.y);
    this.playerShadow = this.add.ellipse(0, 24, 58, 18, 0x26313a, 0.28);
    this.playerBody = this.add.ellipse(0, 0, 56, 38, 0x87909b);
    const head = this.add.ellipse(27, -14, 34, 28, 0xa9b1bb);
    const beak = this.add.triangle(48, -14, 0, 0, 22, 8, 0, 16, 0xe0a23a);
    const eye = this.add.circle(34, -19, 3, 0x111820);
    this.playerWing = this.add.ellipse(-6, 6, 34, 18, 0x697482, 0.88);
    const leftLeg = this.add
      .line(-13, 26, 0, 0, -8, 18, 0x2d2527)
      .setLineWidth(3);
    const rightLeg = this.add
      .line(11, 26, 0, 0, 8, 18, 0x2d2527)
      .setLineWidth(3);
    this.playerBeret = this.add.ellipse(29, -31, 32, 12, 0x2d2b38);

    this.player.add([
      this.playerShadow,
      this.playerBody,
      this.playerWing,
      head,
      beak,
      eye,
      leftLeg,
      rightLeg,
      this.playerBeret,
    ]);
    this.updatePlayerDepth();
  }

  private createHud(): void {
    this.objectiveText = this.add
      .text(24, 22, '', {
        backgroundColor: '#1d2732',
        color: '#fff8e8',
        fixedWidth: 600,
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '18px',
        padding: { x: 14, y: 10 },
        wordWrap: { width: 570 },
      })
      .setScrollFactor(0)
      .setDepth(10_000);

    this.promptText = this.add
      .text(480, 492, '', {
        align: 'center',
        backgroundColor: '#fff8e8',
        color: '#1d2732',
        fixedWidth: 520,
        fontFamily: 'Arial, Helvetica, sans-serif',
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
        .rectangle(0, 0, 760, 116, 0x1d2732, 0.96)
        .setStrokeStyle(3, 0xfff8e8, 0.72),
    );
    this.dialogueSpeaker = this.add.text(-356, -42, '', {
      color: '#f0cf72',
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
    });
    this.dialogueText = this.add.text(-356, -12, '', {
      color: '#fff8e8',
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: '18px',
      wordWrap: { width: 704 },
    });
    this.dialoguePanel.add([this.dialogueSpeaker, this.dialogueText]);

    this.completionOverlay = this.createOverlay(
      'First playable complete',
      'Madame Brioche declares you an accredited crumb courier. Press R to restart.',
    ).setVisible(this.isCompleted());

    this.pauseOverlay = this.createOverlay(
      'Paused',
      'Press Escape to resume.',
    ).setVisible(false);
  }

  private createOverlay(
    title: string,
    body: string,
  ): Phaser.GameObjects.Container {
    const overlay = this.add
      .container(480, 270)
      .setScrollFactor(0)
      .setDepth(10_010);
    overlay.add([
      this.add.rectangle(0, 0, 960, 540, 0x111820, 0.72),
      this.add
        .rectangle(0, 0, 620, 180, 0xfff8e8, 0.96)
        .setStrokeStyle(4, 0x1d2732),
      this.add.text(0, -44, title, {
        align: 'center',
        color: '#1d2732',
        fixedWidth: 560,
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '30px',
        fontStyle: 'bold',
      }).setOrigin(0.5),
      this.add.text(0, 20, body, {
        align: 'center',
        color: '#354148',
        fixedWidth: 540,
        fontFamily: 'Arial, Helvetica, sans-serif',
        fontSize: '18px',
        wordWrap: { width: 520 },
      }).setOrigin(0.5),
    ]);

    return overlay;
  }

  private updateMovement(delta: number): void {
    if (this.wasActionJustDown('hopFlap')) {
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
    const activeInteractable = this.getNearestInteractable();
    this.activeInteractable = activeInteractable;

    if (!activeInteractable) {
      this.promptText.setVisible(false);
      return;
    }

    this.promptText
      .setText(`E - ${this.getPromptText(activeInteractable)}`)
      .setVisible(true);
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

    return 'inspect fountain';
  }

  private useActiveInteraction(): void {
    if (!this.activeInteractable) {
      return;
    }

    if (this.activeInteractable.id === 'npc_cafe_owner') {
      this.useCafeOwnerInteraction();
      return;
    }

    if (this.activeInteractable.id === 'item_chalk_tag') {
      this.useChalkTagInteraction();
      return;
    }

    this.showDialogue(firstPlayableContent.dialogue.fountain);
  }

  private useCafeOwnerInteraction(): void {
    if (this.questState.status === 'not_started') {
      this.questState = advanceCrumbCourier(this.questState, 'accept');
      this.showDialogue(firstPlayableContent.dialogue.cafeIntro);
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
      this.equipment = this.equipBeret(this.equipment);
      this.showDialogue(firstPlayableContent.dialogue.cafeComplete);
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
    this.updateChalkVisibility();
    this.persistSnapshot();
    this.updateQuestUi();
  }

  private showDialogue(lines: readonly DialogueLine[]): void {
    const [line] = lines;

    if (!line) {
      this.dialoguePanel.setVisible(false);
      return;
    }

    this.dialogueSpeaker.setText(line.speaker);
    this.dialogueText.setText(line.text);
    this.dialoguePanel.setVisible(true);
    this.time.delayedCall(3600, () => {
      this.dialoguePanel.setVisible(false);
    });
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
      Boolean(this.equipment.slotItems.head?.includes(CRUMB_COURIER_REWARD_ID)),
    );
  }

  private updatePlayerDepth(): void {
    this.player.setDepth(this.player.y + 40);
  }

  private updatePlayerVisuals(): void {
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
      .setFillStyle(hop ? 0x596879 : 0x697482, 0.88);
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
    });
  }

  private restartFirstPlayable(): void {
    clearFirstPlayableSnapshot();
    this.scene.restart();
  }

  private unlockBeretAppearance(appearance: AppearanceState): AppearanceState {
    return {
      ...appearance,
      unlockedOptionIds: Array.from(
        new Set([...(appearance.unlockedOptionIds ?? []), CRUMB_COURIER_REWARD_ID]),
      ),
    };
  }

  private equipBeret(equipment: EquipmentLoadoutState): EquipmentLoadoutState {
    return {
      ...equipment,
      slotItems: {
        ...equipment.slotItems,
        head: [CRUMB_COURIER_REWARD_ID],
      },
    };
  }

  private isCompleted(): boolean {
    return this.questState.status === 'completed';
  }

  private isHopFlapping(): boolean {
    return this.time.now < this.hopFlapUntil;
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

  private createActionKeys(): ActionKeys {
    const keyboard = this.input.keyboard;

    if (!keyboard) {
      throw new Error('Keyboard input is required for the first playable.');
    }

    keyboard.on('keydown', (event: KeyboardEvent) => {
      inputActions.forEach((action) => {
        if (this.eventMatchesAction(event, action)) {
          this.pendingTapActions.add(action);
        }
      });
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
    return getKeyboardCodes(action).map((code) => {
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

    return getKeyboardCodes(action).some((controlCode) => {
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
