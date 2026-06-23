import { expect, test, type Page } from '@playwright/test';

type QuestState =
  | 'not_started'
  | 'accepted'
  | 'tag_collected'
  | 'completed';
type UiPanel = 'questLog' | 'inventory' | 'map' | 'pause' | null;

interface E2eSettingsState {
  language: string;
  masterVolume: number;
  muted: boolean;
  reducedMotion: boolean;
  subtitles: boolean;
}

interface E2eState {
  scene: string;
  questState?: QuestState;
  objective?: string;
  uiPanel?: UiPanel;
  playerPosition?: {
    x: number;
    y: number;
  };
  interactables?: Array<{
    id: string;
    enabled?: boolean;
    interactionRadius?: number;
    x: number;
    y: number;
  }>;
  completed?: boolean;
  settings?: E2eSettingsState;
}

const DEBUG_STATE_KEY = '__PARIS_PIGEON_DEBUG__';
const MOVEMENT_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

test('exposes critical initial game text through the DOM accessibility mirror', async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page);

  await page.goto('/');
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload();

  const mirror = page.getByTestId('accessibility-mirror');
  await expect(mirror).toBeAttached();
  await expect(mirror).toHaveAttribute(
    'aria-label',
    'Paris Pigeon Adventure text mirror',
  );
  await expect(mirror).toHaveAttribute('role', 'region');
  await expect(
    page.getByTestId('accessibility-objective'),
  ).toHaveAttribute('aria-live', 'polite');
  await expect(
    page.getByTestId('accessibility-dialogue'),
  ).toHaveAttribute('aria-live', 'polite');

  await expect(page.getByTestId('accessibility-zone')).toContainText(
    'Rue des Miettes',
  );
  await expect(page.getByTestId('accessibility-objective')).toContainText(
    /Objective: Crumb Courier - Available - .+/,
  );
  await expect(page.getByTestId('accessibility-inventory')).toContainText(
    'Satchel:',
  );
  await expect(page.getByTestId('accessibility-settings')).toContainText(
    'Subtitles:',
  );
  await expect(page.locator('#game [data-testid="accessibility-mirror"]')).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => window.location.search), {
      message: 'expected mirror coverage to run without debug or e2e flags',
    })
    .toBe('');

  expect(browserErrors).toEqual([]);
});

test('exposes pause settings for subtitles and reduced motion by keyboard', async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page);

  const state = await loadFreshE2eGame(page);
  expect(state.settings?.subtitles).toBe(true);
  expect(state.settings?.reducedMotion).toBe(false);

  await page.keyboard.press('Escape');
  await expectUiPanel(page, 'pause');

  await pressPauseSettingUntil(page, 'T', 'subtitles', false);
  await pressPauseSettingUntil(page, 'T', 'subtitles', true);

  await pressPauseSettingUntil(page, 'M', 'reducedMotion', true);
  await pressPauseSettingUntil(page, 'M', 'reducedMotion', false);

  await page.keyboard.press('Escape');
  await expectUiPanel(page, null);
  expect(browserErrors).toEqual([]);
});

test('completes Crumb Courier with keyboard only and reduced motion enabled', async ({
  page,
}) => {
  const browserErrors = collectBrowserErrors(page);

  const state = await loadFreshE2eGame(page);
  expect(state.questState).toBe('not_started');
  expect(state.objective).toEqual(expect.any(String));
  expect(state.objective?.length).toBeGreaterThan(0);

  await page.keyboard.press('Escape');
  await expectUiPanel(page, 'pause');
  await pressPauseSettingUntil(page, 'M', 'reducedMotion', true);
  await page.keyboard.press('Escape');
  await expectUiPanel(page, null);

  await interactWithTarget(page, 'npc_cafe_owner', 'accepted');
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

async function loadFreshE2eGame(page: Page): Promise<E2eState> {
  await page.goto('/?e2e=1');
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload();
  await page.bringToFront();

  return waitForE2eState(page);
}

async function waitForE2eState(page: Page): Promise<E2eState> {
  await expect
    .poll(async () => Boolean((await readE2eState(page))?.scene), {
      message: 'expected the game to publish e2e accessibility state',
      timeout: 5_000,
    })
    .toBe(true);

  const state = await readE2eState(page);
  if (!state) {
    throw new Error('Game did not publish e2e accessibility state.');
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
      timeout: 5_000,
    })
    .toBe(panel);
}

async function expectSetting<K extends keyof E2eSettingsState>(
  page: Page,
  setting: K,
  expected: E2eSettingsState[K],
): Promise<void> {
  await expect
    .poll(async () => (await readE2eState(page))?.settings?.[setting], {
      message: `expected ${setting} setting to be ${expected}`,
      timeout: 5_000,
    })
    .toBe(expected);
}

async function pressPauseSettingUntil<K extends keyof E2eSettingsState>(
  page: Page,
  key: string,
  setting: K,
  expected: E2eSettingsState[K],
): Promise<void> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    await page.keyboard.press(key);
    await page.waitForTimeout(120);

    if ((await readE2eState(page))?.settings?.[setting] === expected) {
      return;
    }
  }

  await expectSetting(page, setting, expected);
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
    for (let attempt = 0; attempt < 180; attempt += 1) {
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
