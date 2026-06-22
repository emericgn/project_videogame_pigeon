import { expect, test, type Page } from '@playwright/test';

const DEBUG_STATE_KEY = '__PARIS_PIGEON_DEBUG__';
const EXPECTED_PLAYER_ASSET_ID = 'player-idle-32x48';
const EXPECTED_PLAYER_ASSET_PATH =
  'assets/processed/characters/player-idle-32x48.png';
const SAVE_STORAGE_KEY = 'paris-pigeon-adventure:save';

interface E2ePlayerVisualState {
  renderer: 'primitive' | 'sprite';
  assetId?: string;
  sourcePath?: string;
  textureKey?: string;
  approvedForCommercialUse?: boolean;
}

interface E2eState {
  scene?: string;
  playerVisual?: E2ePlayerVisualState;
}

test.describe('approved player visual asset wiring', () => {
  for (const viewport of [
    { height: 540, label: 'desktop', width: 960 },
    { height: 667, label: 'mobile-like', width: 375 },
  ] as const) {
    test(`uses the approved processed player sprite on ${viewport.label}`, async ({
      page,
    }) => {
      await page.setViewportSize({
        height: viewport.height,
        width: viewport.width,
      });
      const browserErrors = collectBrowserErrors(page);

      await gotoFreshE2ePage(page);
      const playerVisual = await waitForPlayerVisual(page);

      expect(playerVisual.renderer).toBe('sprite');
      expect(playerVisual.assetId).toBe(EXPECTED_PLAYER_ASSET_ID);
      expect(playerVisual.sourcePath).toBe(EXPECTED_PLAYER_ASSET_PATH);
      expect(playerVisual.approvedForCommercialUse).toBe(true);
      expect(playerVisual.textureKey).toEqual(expect.any(String));
      expect(playerVisual.textureKey?.length).toBeGreaterThan(0);
      expect(browserErrors).toEqual([]);
    });
  }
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
  await page.addInitScript((saveKey) => {
    window.localStorage.removeItem(saveKey);
  }, SAVE_STORAGE_KEY);
  await page.goto('/?e2e=1');

  return waitForE2eState(page);
}

async function waitForE2eState(page: Page): Promise<E2eState> {
  await expect
    .poll(async () => Boolean((await readE2eState(page))?.scene), {
      message: 'expected the game to publish e2e state',
      timeout: 5_000,
    })
    .toBe(true);

  const state = await readE2eState(page);
  if (!state) {
    throw new Error('Game did not publish e2e state.');
  }

  return state;
}

async function waitForPlayerVisual(
  page: Page,
): Promise<E2ePlayerVisualState> {
  await expect
    .poll(async () => (await readE2eState(page))?.playerVisual?.sourcePath, {
      message: 'expected the approved player visual asset path to be active',
      timeout: 5_000,
    })
    .toBe(EXPECTED_PLAYER_ASSET_PATH);

  const playerVisual = (await readE2eState(page))?.playerVisual;
  if (!playerVisual) {
    throw new Error('Game did not publish player visual e2e state.');
  }

  return playerVisual;
}

async function readE2eState(page: Page): Promise<E2eState | undefined> {
  return page.evaluate((stateKey) => {
    return (window as unknown as Record<string, E2eState | undefined>)[
      stateKey
    ];
  }, DEBUG_STATE_KEY);
}
