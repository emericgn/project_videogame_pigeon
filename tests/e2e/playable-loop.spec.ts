import { expect, test, type Page } from '@playwright/test';

type QuestState =
  | 'not_started'
  | 'accepted'
  | 'tag_collected'
  | 'completed';
type UiPanel = 'questLog' | 'inventory' | 'map' | 'pause' | null;

interface E2eState {
  scene: string;
  questId?: string;
  questState?: QuestState;
  objective?: string;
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

const DEBUG_STATE_KEY = '__PARIS_PIGEON_DEBUG__';
const MOVEMENT_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
const QUEST_STATES: QuestState[] = [
  'not_started',
  'accepted',
  'tag_collected',
  'completed',
];

test('loads the game without browser errors', async ({ page }) => {
  const browserErrors = collectBrowserErrors(page);

  await page.goto('/?e2e=1');

  const canvas = page.locator('#game canvas');
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveJSProperty('width', 960);
  await expect(canvas).toHaveJSProperty('height', 540);

  const state = await waitForE2eState(page);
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

  await page.goto('/?e2e=1');
  await waitForE2eState(page);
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

test('completes Crumb Courier with keyboard-only controls when loop hooks exist', async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page);

  await page.goto('/?e2e=1');
  const state = await waitForE2eState(page);
  const canDrivePlayableLoop =
    Boolean(state.playerPosition) &&
    Boolean(
      state.interactables?.some(
        (interactable) =>
          interactable.enabled !== false &&
          interactable.id === 'npc_cafe_owner',
      ),
    ) &&
    Boolean(
      state.interactables?.some(
        (interactable) =>
          interactable.enabled !== false &&
          interactable.id === 'item_chalk_tag',
      ),
    );

  test.skip(
    !canDrivePlayableLoop,
    'Playable scene does not yet expose player and interactable debug state.',
  );

  if (state.questState === 'not_started') {
    await interactWithTarget(page, 'npc_cafe_owner', 'accepted');
  }

  await interactWithTarget(page, 'item_chalk_tag', 'tag_collected');
  await interactWithTarget(page, 'npc_cafe_owner', 'completed');

  await expect
    .poll(async () => (await readE2eState(page))?.completed, {
      message: 'expected the first playable win state to be reached',
      timeout: 5_000,
    })
    .toBe(true);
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

async function readE2eState(page: Page): Promise<E2eState | undefined> {
  return page.evaluate((stateKey) => {
    return (window as unknown as Record<string, E2eState | undefined>)[
      stateKey
    ];
  }, DEBUG_STATE_KEY);
}

async function expectUiPanel(page: Page, panel: UiPanel): Promise<void> {
  await expect
    .poll(async () => (await readE2eState(page))?.uiPanel ?? null, {
      message: `expected active UI panel to be ${panel}`,
      timeout: 2_000,
    })
    .toBe(panel);
}

async function focusGameCanvas(page: Page): Promise<void> {
  await page.locator('#game canvas').click();
}

async function interactWithTarget(
  page: Page,
  targetId: string,
  expectedState: QuestState,
): Promise<void> {
  await moveWithinInteractionRange(page, targetId);
  await page.keyboard.press('E');
  await expect
    .poll(async () => (await readE2eState(page))?.questState, {
      message: `expected interaction with ${targetId} to advance Crumb Courier`,
      timeout: 5_000,
    })
    .toBe(expectedState);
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
