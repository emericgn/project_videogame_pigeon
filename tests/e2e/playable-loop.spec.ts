import { expect, test, type Page } from '@playwright/test';

type QuestState =
  | 'not_started'
  | 'accepted'
  | 'tag_collected'
  | 'completed';
type UiPanel = 'questLog' | 'inventory' | 'map' | 'pause' | null;

interface DebugQuestState {
  questId: string;
  status?: string;
  objective?: string;
  objectiveId?: string;
  completed?: boolean;
}

interface E2eState {
  scene: string;
  questId?: string;
  questState?: QuestState;
  objective?: string;
  quests?: DebugQuestState[];
  uiPanel?: UiPanel;
  playerPosition?: {
    x: number;
    y: number;
  };
  activePrompt?: {
    targetId: string;
    text: string;
  } | null;
  interactables?: Array<{
    id: string;
    enabled?: boolean;
    interactionRadius?: number;
    x: number;
    y: number;
  }>;
  completed?: boolean;
}

interface SavedGameState {
  kind?: string;
  player?: {
    zoneId?: string;
    position?: {
      x: number;
      y: number;
      z?: number;
    };
    inventory?: {
      items?: Array<{
        itemId?: string;
        quantity?: number;
      }>;
    };
    equipment?: {
      slotItems?: Record<string, readonly string[]>;
    };
  };
  quests?: SavedQuestState[];
}

interface SavedQuestState {
  questId?: string;
  status?: string;
  objectives?: Array<{
    objectiveId?: string;
    status?: string;
    currentCount?: number;
  }>;
  variables?: Record<string, unknown>;
}

const DEBUG_STATE_KEY = '__PARIS_PIGEON_DEBUG__';
const FRESH_SAVE_SENTINEL = '__PARIS_PIGEON_E2E_SAVE_CLEARED__';
const CRUMB_COURIER_QUEST_ID = 'crumb_courier';
const CRUMB_COURIER_REWARD_ID = 'reward_tiny_beret';
const SAVE_STORAGE_KEY = 'paris-pigeon-adventure:save';
const MOVEMENT_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
const QUEST_STATES: QuestState[] = [
  'not_started',
  'accepted',
  'tag_collected',
  'completed',
];
const QUEST_SAVE_STATUS_BY_RUNTIME_STATE = {
  not_started: 'available',
  accepted: 'active',
  tag_collected: 'active',
  completed: 'completed',
} as const satisfies Record<QuestState, string>;
const TERRACE_QUEST_ID = 'street_terrasses_table_republic';

interface TerraceQuestSmokeStep {
  readonly targetId: string;
  readonly expectedSaveStatus: 'active' | 'completed';
  readonly expectedObjectiveIds?: readonly string[];
}

const TERRACE_E2E_STEPS: readonly TerraceQuestSmokeStep[] = [
  {
    targetId: 'item_fanfare_stamped_score',
    expectedSaveStatus: 'active',
    expectedObjectiveIds: [
      'collect_fanfare_stamped_score',
      'route_table_twelve',
    ],
  },
  {
    targetId: 'prop_chalkboard_table_12',
    expectedSaveStatus: 'active',
    expectedObjectiveIds: ['route_table_twelve'],
  },
  {
    targetId: 'prop_umbrella_cover',
    expectedSaveStatus: 'active',
    expectedObjectiveIds: ['deliver_score_to_steward'],
  },
  {
    targetId: 'npc_strike_steward',
    expectedSaveStatus: 'completed',
  },
];

test('loads the game without browser errors', async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  const state = await gotoFreshE2ePage(page);

  const canvas = page.locator('#game canvas');
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveJSProperty('width', 960);
  await expect(canvas).toHaveJSProperty('height', 540);

  expect(state.scene).toBeTruthy();
  expect(state.questId).toBe('crumb_courier');
  expect(QUEST_STATES).toContain(state.questState);
  expect(state.objective).toEqual(expect.any(String));
  expect(state.objective?.length).toBeGreaterThan(0);
  expect(browserErrors).toEqual([]);
});

test('opens readable quest, inventory, map, and pause UI panels', async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page);

  await gotoFreshE2ePage(page);
  await focusGameCanvas(page);

  await expectUiPanel(page, null);
  await page.keyboard.press('J');
  await expectUiPanel(page, 'questLog');
  await page.keyboard.press('I');
  await expectUiPanel(page, 'inventory');
  await page.keyboard.press('M');
  await expectUiPanel(page, 'map');
  await page.keyboard.press('Escape');
  await expectUiPanel(page, null);
  await page.keyboard.press('Escape');
  await expectUiPanel(page, 'pause');
  await page.keyboard.press('Escape');
  await expectUiPanel(page, null);
  expect(browserErrors).toEqual([]);
});

test('does not queue interactions while a UI panel blocks play', async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page);

  await gotoFreshE2ePage(page);
  await focusGameCanvas(page);
  await waitForQuestState(page, 'not_started');
  await moveWithinInteractionRange(page, 'npc_cafe_owner');

  await page.keyboard.press('J');
  await expectUiPanel(page, 'questLog');
  await page.keyboard.press('E');
  await page.waitForTimeout(120);
  expect((await waitForE2eState(page)).questState).toBe('not_started');

  await page.keyboard.press('J');
  await expectUiPanel(page, null);
  await page.waitForTimeout(120);
  expect((await waitForE2eState(page)).questState).toBe('not_started');
  expect(browserErrors).toEqual([]);
});

test('starts, saves, reloads, and completes Crumb Courier with keyboard controls', async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page);

  await gotoFreshE2ePage(page);
  await focusGameCanvas(page);
  await waitForQuestState(page, 'not_started');

  await interactWithTarget(page, 'npc_cafe_owner', 'accepted');
  const acceptedSave = await waitForSavedQuestState(page, 'accepted');
  expectSaveMatchesQuestState(acceptedSave, 'accepted');

  await page.reload();
  const reloadedAcceptedState = await waitForQuestState(page, 'accepted');
  expectPositionNear(
    reloadedAcceptedState.playerPosition,
    acceptedSave.player?.position,
  );
  await focusGameCanvas(page);

  await interactWithTarget(page, 'item_chalk_tag', 'tag_collected');
  const tagCollectedSave = await waitForSavedQuestState(page, 'tag_collected');
  expectSaveMatchesQuestState(tagCollectedSave, 'tag_collected');

  await interactWithTarget(page, 'npc_cafe_owner', 'completed');
  const completedSave = await waitForSavedQuestState(page, 'completed');
  expectSaveMatchesQuestState(completedSave, 'completed');
  expect(getSavedInventoryQuantity(completedSave, CRUMB_COURIER_REWARD_ID)).toBe(
    1,
  );
  const postCrumbState = await waitForE2eState(page);
  const postCrumbTerraceQuest = getDebugQuestState(
    postCrumbState,
    TERRACE_QUEST_ID,
  );
  expect(postCrumbTerraceQuest?.status).toBe('available');
  expect(postCrumbState.objective).toBe(postCrumbTerraceQuest?.objective);

  await page.reload();
  const reloadedCompletedState = await waitForQuestState(page, 'completed');
  expect(reloadedCompletedState.completed).toBe(true);
  expectSaveMatchesQuestState(
    await waitForSavedQuestState(page, 'completed'),
    'completed',
  );
  expect(browserErrors).toEqual([]);
});

test('restarts cleanly after completing Crumb Courier', async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  const initialState = await gotoFreshE2ePage(page);
  await focusGameCanvas(page);
  await waitForQuestState(page, 'not_started');

  await interactWithTarget(page, 'npc_cafe_owner', 'accepted');
  await interactWithTarget(page, 'item_chalk_tag', 'tag_collected');
  await interactWithTarget(page, 'npc_cafe_owner', 'completed');
  await waitForQuestState(page, 'completed');

  await page.keyboard.press('R');
  const restartedState = await waitForQuestState(page, 'not_started');
  expect(restartedState.completed).toBe(false);
  expectPositionNear(
    restartedState.playerPosition,
    initialState.playerPosition,
  );

  const restartedSave = await readSavedGameState(page);
  expect(getSavedQuestRuntimeState(restartedSave)).not.toBe('completed');
  expect(browserErrors).toEqual([]);
});

test('progresses Table Republic through the generic quest debug surface', async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page);

  const initialState = await gotoFreshE2ePage(page);
  const initialTerraceQuest = getDebugQuestState(
    initialState,
    TERRACE_QUEST_ID,
  );

  test.skip(
    initialTerraceQuest === undefined,
    `Terrace quest smoke pending: expected window.${DEBUG_STATE_KEY}.quests[] to include '${TERRACE_QUEST_ID}'.`,
  );

  await focusGameCanvas(page);
  await waitForQuestState(page, 'not_started');
  await interactWithTarget(page, 'npc_cafe_owner', 'accepted');
  await interactWithTarget(page, 'item_chalk_tag', 'tag_collected');
  await interactWithTarget(page, 'npc_cafe_owner', 'completed');

  for (const step of TERRACE_E2E_STEPS) {
    await interactWithTargetId(page, step.targetId);
    await waitForDebugQuestStep(page, step);

    const savedQuest = await waitForSavedQuestById(
      page,
      TERRACE_QUEST_ID,
      step.expectedSaveStatus,
    );

    if (step.expectedObjectiveIds) {
      expectSavedQuestIncludesObjective(savedQuest, step.expectedObjectiveIds);
    }
  }

  expect(browserErrors).toEqual([]);
});

function collectBrowserErrors(page: Page): string[] {
  const browserErrors: string[] = [];

  page.on('console', (message) => {
    if (message.type() === 'error') {
      browserErrors.push(message.text());
    }
  });
  page.on('pageerror', (error) => {
    browserErrors.push(error.message);
  });

  return browserErrors;
}

async function gotoFreshE2ePage(page: Page): Promise<E2eState> {
  await page.addInitScript(
    ({ saveKey, sentinelKey }) => {
      if (window.sessionStorage.getItem(sentinelKey) === '1') {
        return;
      }

      window.localStorage.removeItem(saveKey);
      window.sessionStorage.setItem(sentinelKey, '1');
    },
    {
      saveKey: SAVE_STORAGE_KEY,
      sentinelKey: FRESH_SAVE_SENTINEL,
    },
  );
  await page.goto('/?e2e=1');

  return waitForE2eState(page);
}

async function waitForE2eState(page: Page): Promise<E2eState> {
  await expect
    .poll(async () => Boolean((await readE2eState(page))?.scene), {
      message: 'expected the game to publish e2e smoke state',
      timeout: 5_000,
    })
    .toBe(true);

  const state = await readE2eState(page);
  if (!state) {
    throw new Error('Game did not publish e2e smoke state.');
  }

  return state;
}

async function waitForQuestState(
  page: Page,
  expectedState: QuestState,
): Promise<E2eState> {
  await expect
    .poll(async () => (await readE2eState(page))?.questState, {
      message: `expected Crumb Courier to be ${expectedState}`,
      timeout: 5_000,
    })
    .toBe(expectedState);

  return waitForE2eState(page);
}

async function waitForDebugQuestStep(
  page: Page,
  step: TerraceQuestSmokeStep,
): Promise<DebugQuestState> {
  await expect
    .poll(async () => {
      return debugQuestMatchesStep(
        getDebugQuestState(await readE2eState(page), TERRACE_QUEST_ID),
        step,
      );
    }, {
      message: `expected ${TERRACE_QUEST_ID} to progress after ${step.targetId}`,
      timeout: 5_000,
    })
    .toBe(true);

  const quest = getDebugQuestState(await waitForE2eState(page), TERRACE_QUEST_ID);

  if (!quest) {
    throw new Error(`Missing debug quest state for ${TERRACE_QUEST_ID}.`);
  }

  return quest;
}

async function readE2eState(page: Page): Promise<E2eState | undefined> {
  try {
    return await page.evaluate((stateKey) => {
      return (window as unknown as Record<string, E2eState | undefined>)[
        stateKey
      ];
    }, DEBUG_STATE_KEY);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (
      message.includes('Execution context was destroyed') ||
      message.includes('most likely because of a navigation')
    ) {
      return undefined;
    }

    throw error;
  }
}

async function waitForSavedQuestState(
  page: Page,
  expectedState: QuestState,
): Promise<SavedGameState> {
  await expect
    .poll(async () => getSavedQuestRuntimeState(await readSavedGameState(page)), {
      message: `expected the persisted Crumb Courier state to be ${expectedState}`,
      timeout: 5_000,
    })
    .toBe(expectedState);

  const savedGameState = await readSavedGameState(page);
  if (!savedGameState) {
    throw new Error('Expected Crumb Courier save data in localStorage.');
  }

  return savedGameState;
}

async function waitForSavedQuestById(
  page: Page,
  questId: string,
  expectedStatus: string,
): Promise<SavedQuestState> {
  await expect
    .poll(
      async () => getSavedQuestById(await readSavedGameState(page), questId)?.status,
      {
        message: `expected persisted quest '${questId}' to be ${expectedStatus}`,
        timeout: 5_000,
      },
    )
    .toBe(expectedStatus);

  const quest = getSavedQuestById(await readSavedGameState(page), questId);

  if (!quest) {
    throw new Error(`Expected saved quest '${questId}' in localStorage.`);
  }

  return quest;
}

async function readSavedGameState(
  page: Page,
): Promise<SavedGameState | undefined> {
  return page.evaluate((saveKey) => {
    const serializedSave = window.localStorage.getItem(saveKey);

    return serializedSave
      ? (JSON.parse(serializedSave) as SavedGameState)
      : undefined;
  }, SAVE_STORAGE_KEY);
}

function expectSaveMatchesQuestState(
  save: SavedGameState,
  expectedState: QuestState,
): void {
  const quest = getSavedCrumbCourierQuest(save);

  expect(save.kind).toBe('save-file');
  expect(quest?.status).toBe(
    QUEST_SAVE_STATUS_BY_RUNTIME_STATE[expectedState],
  );
  expect(getSavedQuestRuntimeState(save)).toBe(expectedState);
}

function getSavedQuestRuntimeState(
  save: SavedGameState | undefined,
): QuestState | undefined {
  const runtimeState =
    getSavedCrumbCourierQuest(save)?.variables?.runtime_status;

  return isQuestState(runtimeState) ? runtimeState : undefined;
}

function getSavedCrumbCourierQuest(
  save: SavedGameState | undefined,
): SavedQuestState | undefined {
  return save?.quests?.find(
    (quest) => quest.questId === CRUMB_COURIER_QUEST_ID,
  );
}

function getSavedQuestById(
  save: SavedGameState | undefined,
  questId: string,
): SavedQuestState | undefined {
  return save?.quests?.find((quest) => quest.questId === questId);
}

function getDebugQuestState(
  state: E2eState | undefined,
  questId: string,
): DebugQuestState | undefined {
  const quest = state?.quests?.find((candidate) => candidate.questId === questId);

  if (quest) {
    return quest;
  }

  if (state?.questId === questId) {
    return {
      questId,
      status: state.questState,
      objective: state.objective,
      completed: state.completed,
    };
  }

  return undefined;
}

function debugQuestMatchesStep(
  quest: DebugQuestState | undefined,
  step: TerraceQuestSmokeStep,
): boolean {
  if (!quest) {
    return false;
  }

  if (step.expectedSaveStatus === 'completed') {
    return quest.status === 'completed' || quest.completed === true;
  }

  const objective = getDebugQuestObjective(quest);

  return (
    quest.status !== 'completed' &&
    objective !== undefined &&
    step.expectedObjectiveIds !== undefined &&
    step.expectedObjectiveIds.includes(objective)
  );
}

function getDebugQuestObjective(
  quest: DebugQuestState,
): string | undefined {
  return quest.objectiveId ?? quest.objective;
}

function expectSavedQuestIncludesObjective(
  quest: SavedQuestState,
  objectiveIds: readonly string[],
): void {
  const matchingObjective = quest.objectives?.find(
    (objective) =>
      objective.objectiveId !== undefined &&
      objectiveIds.includes(objective.objectiveId) &&
      objective.status !== 'inactive',
  );

  expect(matchingObjective).toBeDefined();
}

function isQuestState(value: unknown): value is QuestState {
  return QUEST_STATES.includes(value as QuestState);
}

function expectPositionNear(
  actual:
    | {
        x: number;
        y: number;
      }
    | undefined,
  expected:
    | {
        x: number;
        y: number;
      }
    | undefined,
): void {
  if (!actual || !expected) {
    throw new Error('Expected debug and saved player positions.');
  }

  expect(Math.abs(actual.x - expected.x)).toBeLessThanOrEqual(3);
  expect(Math.abs(actual.y - expected.y)).toBeLessThanOrEqual(3);
}

function getSavedInventoryQuantity(
  save: SavedGameState,
  itemId: string,
): number {
  return (
    save.player?.inventory?.items?.find((item) => item.itemId === itemId)
      ?.quantity ?? 0
  );
}

async function expectUiPanel(page: Page, panel: UiPanel): Promise<void> {
  await expect
    .poll(async () => (await readE2eState(page))?.uiPanel ?? null, {
      message: `expected active UI panel to be ${panel}`,
      timeout: 5_000,
    })
    .toBe(panel);
}

async function focusGameCanvas(page: Page): Promise<void> {
  await page.bringToFront();
  await page.locator('#game canvas').click();
}

async function interactWithTarget(
  page: Page,
  targetId: string,
  expectedState: QuestState,
): Promise<void> {
  await moveWithinInteractionRange(page, targetId);
  await page.keyboard.press('E');
  await waitForQuestState(page, expectedState);
}

async function interactWithTargetId(
  page: Page,
  targetId: string,
): Promise<void> {
  await moveWithinInteractionRange(page, targetId);
  await page.keyboard.press('E');
}

async function moveWithinInteractionRange(
  page: Page,
  targetId: string,
): Promise<void> {
  const heldKeys = new Set<string>();

  try {
    for (let attempt = 0; attempt < 120; attempt += 1) {
      const movement = await readMovementTarget(page, targetId);

      if (movement.distance <= movement.radius) {
        return;
      }

      const nextKeys = keysForMovement(movement.dx, movement.dy);
      await updateHeldKeys(page, heldKeys, nextKeys);
      await page.waitForTimeout(80);
    }
  } finally {
    await updateHeldKeys(page, heldKeys, []);
  }

  throw new Error(`Could not move within range of ${targetId}.`);
}

async function readMovementTarget(
  page: Page,
  targetId: string,
): Promise<{
  distance: number;
  dx: number;
  dy: number;
  radius: number;
}> {
  return page.evaluate(
    ({ stateKey, target }) => {
      const state = (window as unknown as Record<string, E2eState | undefined>)[
        stateKey
      ];
      const player = state?.playerPosition;
      const interactable = state?.interactables?.find(
        (candidate) => candidate.enabled !== false && candidate.id === target,
      );

      if (!player || !interactable) {
        throw new Error(`Missing e2e movement state for ${target}.`);
      }

      const dx = interactable.x - player.x;
      const dy = interactable.y - player.y;

      return {
        distance: Math.hypot(dx, dy),
        dx,
        dy,
        radius: interactable.interactionRadius ?? 36,
      };
    },
    { stateKey: DEBUG_STATE_KEY, target: targetId },
  );
}

function keysForMovement(dx: number, dy: number): string[] {
  const keys: string[] = [];

  if (Math.abs(dx) > 6) {
    keys.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
  }

  if (Math.abs(dy) > 6) {
    keys.push(dy > 0 ? 'ArrowDown' : 'ArrowUp');
  }

  return keys;
}

async function updateHeldKeys(
  page: Page,
  heldKeys: Set<string>,
  nextKeys: string[],
): Promise<void> {
  const nextKeySet = new Set(nextKeys);

  for (const key of MOVEMENT_KEYS) {
    if (heldKeys.has(key) && !nextKeySet.has(key)) {
      await page.keyboard.up(key);
      heldKeys.delete(key);
    }
  }

  for (const key of nextKeys) {
    if (!heldKeys.has(key)) {
      await page.keyboard.down(key);
      heldKeys.add(key);
    }
  }
}
