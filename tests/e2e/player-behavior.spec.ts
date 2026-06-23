import { expect, test, type Page } from '@playwright/test';

const DEBUG_STATE_KEY = '__PARIS_PIGEON_DEBUG__';
const SAVE_STORAGE_KEY = 'paris-pigeon-adventure:save';
const REPUBLIQUE_ZONE_ID = 'place_republique_strike';
const FUTURE_ROUTE_ZONE_ID = 'future_clean_city_order_route';
const REPUBLIQUE_QUEST_ID = 'republique_president_strike';
const REPUBLIQUE_EXIT_ID = 'to_future_civic_route';
const REPUBLIQUE_EXIT_POSITION = { x: 1608, y: 560 } as const;

const PLAYER_BEHAVIOR_VIEWPORTS = [
    { height: 720, label: 'desktop browser', width: 1280 },
    { height: 540, label: 'game viewport', width: 960 },
    { height: 667, label: 'mobile-like viewport', width: 375 },
] as const;

test.describe.configure({ mode: 'serial' });

test.describe('player behavior viewport fit', () => {
    for (const viewport of PLAYER_BEHAVIOR_VIEWPORTS) {
        test(`keeps the game canvas inside the ${viewport.label}`, async ({
            page,
        }) => {
            const browserErrors = collectBrowserErrors(page);

            await page.setViewportSize({
                height: viewport.height,
                width: viewport.width,
            });
            await loadFreshE2eGame(page);

            const canvas = page.locator('#game canvas');
            await expect(canvas).toBeVisible();

            const canvasBox = await canvas.boundingBox();
            expect(canvasBox?.width).toBeLessThanOrEqual(viewport.width);
            expect(canvasBox?.height).toBeLessThanOrEqual(viewport.height);

            const documentSize = await page.evaluate(() => {
                return {
                    height: document.documentElement.scrollHeight,
                    width: document.documentElement.scrollWidth,
                };
            });
            expect(documentSize.width).toBeLessThanOrEqual(viewport.width);
            expect(documentSize.height).toBeLessThanOrEqual(viewport.height);
            expect(browserErrors).toEqual([]);
        });
    }
});

test('prioritizes an exit over a same-position flavor interactable', async ({
    page,
}) => {
    const browserErrors = collectBrowserErrors(page);

    await loadSavedZoneE2eGame(page, {
        genericQuestId: REPUBLIQUE_QUEST_ID,
        genericQuestStatus: 'completed',
        position: REPUBLIQUE_EXIT_POSITION,
        zoneId: REPUBLIQUE_ZONE_ID,
    });

    await expect
        .poll(async () => {
            return (await readE2eState(page))?.activePrompt?.targetId;
        }, { timeout: 5_000 })
        .toBe(REPUBLIQUE_EXIT_ID);

    await page.bringToFront();
    await page.locator('#game canvas').click();
    await page.keyboard.press('E');

    await expect
        .poll(async () => (await readE2eState(page))?.zoneId, {
            timeout: 5_000,
        })
        .toBe(FUTURE_ROUTE_ZONE_ID);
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

async function loadFreshE2eGame(page: Page): Promise<void> {
    await page.goto('/?e2e=1');
    await page.evaluate(() => {
        localStorage.clear();
    });
    await page.reload();
    await expect
        .poll(async () => {
            return page.evaluate((stateKey) => {
                return Boolean(
                    (
                        window as unknown as Record<
                            string,
                            { scene?: string } | undefined
                        >
                    )[stateKey]?.scene,
                );
            }, DEBUG_STATE_KEY);
        }, { timeout: 15_000 })
        .toBe(true);
}

async function loadSavedZoneE2eGame(
    page: Page,
    options: {
        readonly genericQuestId: string;
        readonly genericQuestStatus: string;
        readonly position: { readonly x: number; readonly y: number };
        readonly zoneId: string;
    },
): Promise<void> {
    await page.addInitScript(
        ({ saveKey, snapshot }) => {
            window.localStorage.setItem(saveKey, JSON.stringify(snapshot));
        },
        {
            saveKey: SAVE_STORAGE_KEY,
            snapshot: {
                schemaVersion: '0.1.0',
                kind: 'save-file',
                saveId: `e2e_player_behavior_${options.zoneId}`,
                createdAt: '2026-06-23T00:00:00.000Z',
                updatedAt: '2026-06-23T00:00:00.000Z',
                player: {
                    zoneId: options.zoneId,
                    position: { ...options.position, z: 0 },
                    facing: 'east',
                },
                quests: [
                    {
                        questId: options.genericQuestId,
                        status: options.genericQuestStatus,
                        objectives: [],
                        variables: {
                            runtime_status: options.genericQuestStatus,
                            quest_flags: {},
                            reward_ids: [],
                        },
                    },
                ],
                world: {
                    visitedZoneIds: ['rue_des_miettes', options.zoneId],
                    flags: {},
                    zoneStates: [
                        {
                            zoneId: options.zoneId,
                            collectedItemIds: [],
                        },
                    ],
                },
            },
        },
    );
    await page.goto('/?e2e=1');
    await expect
        .poll(async () => (await readE2eState(page))?.zoneId, {
            timeout: 15_000,
        })
        .toBe(options.zoneId);
}

async function readE2eState(page: Page): Promise<
    | {
          activePrompt?: { targetId: string } | null;
          scene?: string;
          zoneId?: string;
      }
    | undefined
> {
    return page.evaluate((stateKey) => {
        return (
            window as unknown as Record<
                string,
                | {
                      activePrompt?: { targetId: string } | null;
                      scene?: string;
                      zoneId?: string;
                  }
                | undefined
            >
        )[stateKey];
    }, DEBUG_STATE_KEY);
}
