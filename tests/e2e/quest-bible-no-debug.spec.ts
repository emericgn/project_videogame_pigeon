import { expect, test, type Page } from '@playwright/test';

const SAVE_STORAGE_KEY = 'paris-pigeon-adventure:save';
const START_ZONE_ID = 'rue_des_miettes';
const START_POSITION = { x: 380, y: 690 } as const;
const MOVEMENT_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
const INTERACTION_APPROACH_RADIUS = 16;
const WAYPOINT_RADIUS = 32;
const PROMPT_NUDGE_PATTERNS = [
    ['ArrowUp'],
    ['ArrowDown'],
    ['ArrowLeft'],
    ['ArrowRight'],
    ['ArrowUp', 'ArrowLeft'],
    ['ArrowUp', 'ArrowRight'],
    ['ArrowDown', 'ArrowLeft'],
    ['ArrowDown', 'ArrowRight'],
] as const;
const QUEST_BIBLE_ROUTE_QUEST_IDS = [
    'bois_de_vincennes_free_party',
    'catacombes_bass_below',
    'cafe_marais_gallery_gaze',
    'river_quais_fanfare_signal',
    'stalingrad_crumb_constitution',
    'ratp_controller_checkpoint',
    'republique_president_strike',
] as const;

interface TestPoint {
    readonly x: number;
    readonly y: number;
}

interface TestInteractable {
    readonly id: string;
    readonly position: TestPoint;
    readonly radius: number;
    readonly waypoints?: readonly TestPoint[];
    readonly zoneId: string;
}

interface TestExit {
    readonly id: string;
    readonly position: TestPoint;
    readonly radius: number;
    readonly targetZoneId: string;
    readonly waypoints?: readonly TestPoint[];
}

interface TestZone {
    readonly exits: readonly TestExit[];
    readonly id: string;
}

interface SavedObjectiveState {
    readonly currentCount?: number;
    readonly objectiveId?: string;
    readonly status?: string;
}

interface SavedQuestState {
    readonly objectiveId?: string;
    readonly objectives?: readonly SavedObjectiveState[];
    readonly questId?: string;
    readonly status?: string;
}

interface SavedGameState {
    readonly player?: {
        readonly position?: { readonly x: number; readonly y: number };
        readonly zoneId?: string;
    };
    readonly quests?: readonly SavedQuestState[];
}

interface RouteInteractionStep {
    readonly kind: 'interact';
    readonly questId: string;
    readonly targetId: string;
}

interface RouteReachStep {
    readonly expectedStatus: string;
    readonly kind: 'reach-zone';
    readonly questId: string;
    readonly targetZoneId: string;
}

type RouteStep = RouteInteractionStep | RouteReachStep;

const INTERACTABLES = [
    interactable('npc_cafe_owner', START_ZONE_ID, 438, 408, 72),
    interactable('item_chalk_tag', START_ZONE_ID, 1172, 522, 58),
    interactable('item_fanfare_stamped_score', START_ZONE_ID, 872, 592, 58),
    interactable('prop_chalkboard_table_12', START_ZONE_ID, 952, 636, 64),
    interactable('prop_umbrella_cover', START_ZONE_ID, 1032, 566, 64),
    interactable('npc_strike_steward', START_ZONE_ID, 944, 724, 84),
    interactable(
        'prop_bois_wobbling_bass_speaker',
        'bois_vincennes_night_clearing',
        838,
        432,
        68,
    ),
    interactable(
        'prop_bois_loose_audio_cable',
        'bois_vincennes_night_clearing',
        680,
        510,
        62,
    ),
    interactable(
        'prop_bois_spilled_flour_marks',
        'bois_vincennes_night_clearing',
        876,
        492,
        58,
    ),
    interactable(
        'prop_catacombes_echo_skull_alcove',
        'catacombes_service_tunnels',
        660,
        354,
        66,
        [
            { x: 832, y: 704 },
            { x: 832, y: 354 },
        ],
    ),
    interactable(
        'prop_catacombes_loose_candles',
        'catacombes_service_tunnels',
        594,
        438,
        60,
    ),
    interactable(
        'prop_catacombes_rotating_warning_sign',
        'catacombes_service_tunnels',
        864,
        558,
        64,
    ),
    interactable(
        'item_bone_permit_fragment',
        'catacombes_service_tunnels',
        1112,
        294,
        56,
        [
            { x: 832, y: 704 },
            { x: 1112, y: 704 },
        ],
    ),
    interactable(
        'prop_espresso_couture_moustache',
        'zone_marais_gallery_terrasse',
        336,
        476,
        56,
    ),
    interactable(
        'prop_gallery_living_art_plinth',
        'zone_marais_gallery_terrasse',
        802,
        492,
        64,
    ),
    interactable(
        'item_red_invitation_ribbon',
        'zone_marais_gallery_terrasse',
        970,
        342,
        54,
    ),
    interactable(
        'npc_quais_fanfare_drummer',
        'zone_quais_fanfare_bouquinistes',
        512,
        402,
        76,
    ),
    interactable(
        'item_score_page_book_crate',
        'zone_quais_fanfare_bouquinistes',
        360,
        340,
        54,
        [{ x: 360, y: 402 }],
    ),
    interactable(
        'item_score_page_mooring_rope',
        'zone_quais_fanfare_bouquinistes',
        942,
        596,
        56,
    ),
    interactable(
        'item_score_page_cyclist_lane',
        'zone_quais_fanfare_bouquinistes',
        742,
        536,
        54,
    ),
    interactable(
        'prop_bateau_mouche_horn_mark',
        'zone_quais_fanfare_bouquinistes',
        840,
        474,
        62,
    ),
    interactable(
        'npc_quais_trumpet_player',
        'zone_quais_fanfare_bouquinistes',
        1110,
        430,
        76,
    ),
    interactable(
        'npc_stalingrad_debate_court',
        'stalingrad_ticket_court',
        604,
        430,
        78,
    ),
    interactable(
        'prop_stalingrad_cleaner_spray',
        'stalingrad_ticket_court',
        884,
        406,
        54,
    ),
    interactable(
        'item_stalingrad_route_scrap',
        'stalingrad_ticket_court',
        820,
        424,
        44,
    ),
    interactable(
        'prop_stalingrad_controller_stamp',
        'stalingrad_ticket_court',
        1010,
        356,
        48,
    ),
    interactable(
        'prop_stalingrad_crumb_constitution',
        'stalingrad_ticket_court',
        682,
        560,
        64,
    ),
    interactable(
        'prop_checkpoint_validator_button',
        'ratp_controller_corridor',
        418,
        356,
        48,
    ),
    interactable(
        'item_metro_decoy_ticket',
        'ratp_controller_corridor',
        512,
        588,
        42,
    ),
    interactable(
        'prop_inspection_cone_lane',
        'ratp_controller_corridor',
        646,
        552,
        76,
    ),
    interactable(
        'item_confiscated_route_tags',
        'ratp_controller_corridor',
        840,
        254,
        48,
        [
            { x: 1010, y: 552 },
            { x: 1010, y: 254 },
        ],
    ),
    interactable(
        'prop_republique_clipboard',
        'ratp_controller_corridor',
        970,
        250,
        48,
    ),
    interactable(
        'prop_republique_signal_cart',
        'place_republique_strike',
        948,
        592,
        74,
    ),
    interactable(
        'npc_republique_chant_caller',
        'place_republique_strike',
        1152,
        792,
        66,
    ),
    interactable(
        'prop_republique_banner_rope',
        'place_republique_strike',
        696,
        404,
        58,
    ),
    interactable(
        'prop_republique_crowd_opening',
        'place_republique_strike',
        1362,
        564,
        82,
    ),
] as const satisfies readonly TestInteractable[];

const ZONES = [
    zone(START_ZONE_ID, [
        exit('to_square_plume', 1340, 826, 82, 'square_plume_park'),
    ]),
    zone('square_plume_park', [
        exit('to_rue_des_miettes', 132, 760, 86, START_ZONE_ID),
        exit(
            'to_bois_free_party_path',
            1284,
            336,
            96,
            'bois_vincennes_night_clearing',
        ),
    ]),
    zone('bois_vincennes_night_clearing', [
        exit(
            'to_catacombes_grate',
            1298,
            230,
            78,
            'catacombes_service_tunnels',
        ),
    ]),
    zone('catacombes_service_tunnels', [
        exit('to_bois_grate', 112, 704, 78, 'bois_vincennes_night_clearing'),
        exit(
            'to_marais_receipt_tunnel',
            1216,
            226,
            82,
            'zone_marais_gallery_terrasse',
        ),
    ]),
    zone('zone_marais_gallery_terrasse', [
        exit(
            'to_quais_bouquinistes',
            1168,
            584,
            82,
            'zone_quais_fanfare_bouquinistes',
        ),
    ]),
    zone('zone_quais_fanfare_bouquinistes', [
        exit(
            'to_stalingrad_ticket_court',
            1318,
            548,
            86,
            'stalingrad_ticket_court',
        ),
    ]),
    zone('stalingrad_ticket_court', [
        exit(
            'to_controller_corridor',
            1198,
            300,
            72,
            'ratp_controller_corridor',
        ),
    ]),
    zone('ratp_controller_corridor', [
        exit(
            'to_stalingrad_ticket_court',
            118,
            542,
            74,
            'stalingrad_ticket_court',
        ),
        exit(
            'to_republique_strike_route',
            1108,
            342,
            72,
            'place_republique_strike',
        ),
    ]),
    zone('place_republique_strike', [
        exit(
            'to_future_civic_route',
            1608,
            560,
            86,
            'future_clean_city_order_route',
        ),
    ]),
    zone('future_clean_city_order_route', [
        exit('back_to_republique', 88, 284, 72, 'place_republique_strike'),
    ]),
] as const satisfies readonly TestZone[];

const ROUTE_STEPS = [
    step('bois_de_vincennes_free_party', 'prop_bois_wobbling_bass_speaker'),
    step('bois_de_vincennes_free_party', 'prop_bois_loose_audio_cable'),
    step('bois_de_vincennes_free_party', 'prop_bois_spilled_flour_marks'),
    step('catacombes_bass_below', 'prop_catacombes_echo_skull_alcove'),
    step('catacombes_bass_below', 'prop_catacombes_loose_candles'),
    step('catacombes_bass_below', 'prop_catacombes_rotating_warning_sign'),
    step('catacombes_bass_below', 'item_bone_permit_fragment'),
    step('cafe_marais_gallery_gaze', 'prop_espresso_couture_moustache'),
    step('cafe_marais_gallery_gaze', 'prop_gallery_living_art_plinth'),
    step('cafe_marais_gallery_gaze', 'prop_gallery_living_art_plinth'),
    step('cafe_marais_gallery_gaze', 'item_red_invitation_ribbon'),
    step('river_quais_fanfare_signal', 'item_score_page_book_crate'),
    step('river_quais_fanfare_signal', 'item_score_page_mooring_rope'),
    step('river_quais_fanfare_signal', 'item_score_page_cyclist_lane'),
    step('river_quais_fanfare_signal', 'prop_bateau_mouche_horn_mark'),
    step('river_quais_fanfare_signal', 'npc_quais_trumpet_player'),
    step('stalingrad_crumb_constitution', 'npc_stalingrad_debate_court'),
    step('stalingrad_crumb_constitution', 'prop_stalingrad_cleaner_spray'),
    step('stalingrad_crumb_constitution', 'item_stalingrad_route_scrap'),
    step('stalingrad_crumb_constitution', 'prop_stalingrad_controller_stamp'),
    step('stalingrad_crumb_constitution', 'prop_stalingrad_crumb_constitution'),
    step('ratp_controller_checkpoint', 'prop_checkpoint_validator_button'),
    step('ratp_controller_checkpoint', 'item_metro_decoy_ticket'),
    step('ratp_controller_checkpoint', 'prop_inspection_cone_lane'),
    step('ratp_controller_checkpoint', 'prop_inspection_cone_lane'),
    step('ratp_controller_checkpoint', 'item_confiscated_route_tags'),
    step('ratp_controller_checkpoint', 'prop_republique_clipboard'),
    step('republique_president_strike', 'prop_republique_signal_cart'),
    step('republique_president_strike', 'npc_republique_chant_caller'),
    step('republique_president_strike', 'prop_republique_banner_rope'),
    step('republique_president_strike', 'prop_republique_crowd_opening'),
    {
        expectedStatus: 'completed',
        kind: 'reach-zone',
        questId: 'republique_president_strike',
        targetZoneId: 'future_clean_city_order_route',
    },
] as const satisfies readonly RouteStep[];

test.describe.configure({ mode: 'serial' });

test('completes the full quest-bible route without debug shortcuts', async ({
    page,
}) => {
    test.setTimeout(540_000);
    const browserErrors = collectBrowserErrors(page);

    await loadFreshNormalGame(page);
    await focusGameCanvas(page);

    await interactWithTarget(page, 'npc_cafe_owner');
    await waitForSavedQuestStatus(page, 'crumb_courier', 'active');
    await interactWithTarget(page, 'item_chalk_tag');
    await interactWithTarget(page, 'npc_cafe_owner');
    await waitForSavedQuestStatus(page, 'crumb_courier', 'completed');

    for (const targetId of [
        'item_fanfare_stamped_score',
        'prop_chalkboard_table_12',
        'prop_umbrella_cover',
        'npc_strike_steward',
    ] as const) {
        await interactWithTarget(page, targetId);
    }
    await waitForSavedQuestStatus(
        page,
        'street_terrasses_table_republic',
        'completed',
    );

    await completeQuestBibleRoute(page, ROUTE_STEPS.slice(0, 7));
    await reloadMidRoute(page);
    await completeQuestBibleRoute(page, ROUTE_STEPS.slice(7));

    for (const questId of QUEST_BIBLE_ROUTE_QUEST_IDS) {
        await waitForSavedQuestStatus(page, questId, 'completed');
    }
    await expect(
        page.locator('[data-testid="accessibility-objective"]'),
    ).toContainText('Paris has accepted the pigeon route network');
    expect(new URL(page.url()).search).toBe('');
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

async function loadFreshNormalGame(page: Page): Promise<void> {
    await page.goto('/');
    await page.evaluate((saveKey) => {
        window.localStorage.removeItem(saveKey);
    }, SAVE_STORAGE_KEY);
    await page.reload();
    await expect(page.locator('#game canvas')).toBeVisible();
    await expect(
        page.locator('[data-testid="accessibility-mirror"]'),
    ).toBeAttached();
}

async function reloadMidRoute(page: Page): Promise<void> {
    await page.reload();
    await expect(page.locator('#game canvas')).toBeVisible();
    await focusGameCanvas(page);
    await expect
        .poll(
            async () => Boolean((await readSavedGameState(page))?.player?.zoneId),
            {
                message: 'expected save state to survive a mid-route reload',
                timeout: 5_000,
            },
        )
        .toBe(true);
}

async function completeQuestBibleRoute(
    page: Page,
    routeSteps: readonly RouteStep[],
): Promise<void> {
    for (const routeStep of routeSteps) {
        const previousSignature = await readSavedQuestSignature(page);

        if (routeStep.kind === 'reach-zone') {
            await navigateToZone(page, routeStep.targetZoneId);
            await waitForSavedQuestStatus(
                page,
                routeStep.questId,
                routeStep.expectedStatus,
            );
            continue;
        }

        await interactWithTarget(page, routeStep.targetId);
        await waitForQuestProgress(
            page,
            routeStep.questId,
            previousSignature,
        );
    }
}

async function navigateToZone(page: Page, targetZoneId: string): Promise<void> {
    for (let hop = 0; hop < 10; hop += 1) {
        const currentZoneId =
            (await readSavedGameState(page))?.player?.zoneId ?? START_ZONE_ID;

        if (currentZoneId === targetZoneId) {
            return;
        }

        const exitTarget = findNextExit(currentZoneId, targetZoneId);
        await interactWithExit(page, exitTarget);
        await expect
            .poll(async () => (await readSavedGameState(page))?.player?.zoneId, {
                message: `expected exit '${exitTarget.id}' to move to '${exitTarget.targetZoneId}'`,
                timeout: 8_000,
            })
            .toBe(exitTarget.targetZoneId);
    }

    throw new Error(`Could not navigate to zone '${targetZoneId}'.`);
}

async function interactWithTarget(page: Page, targetId: string): Promise<void> {
    const target = getInteractable(targetId);

    await dismissDialogue(page);
    await navigateToZone(page, target.zoneId);
    await moveAlongRoute(
        page,
        target.waypoints ?? [],
        target.position,
        target.radius,
        INTERACTION_APPROACH_RADIUS,
    );
    await waitForInteractionPrompt(page, target.id, target.position);
    await page.keyboard.press('E');
}

async function interactWithExit(page: Page, exitTarget: TestExit): Promise<void> {
    await dismissDialogue(page);
    await moveAlongRoute(
        page,
        exitTarget.waypoints ?? [],
        exitTarget.position,
        exitTarget.radius,
        WAYPOINT_RADIUS,
    );
    await waitForInteractionPrompt(page, exitTarget.id, exitTarget.position);
    await page.keyboard.press('E');
}

async function moveAlongRoute(
    page: Page,
    waypoints: readonly TestPoint[],
    target: TestPoint,
    radius: number,
    maxFinalRadius: number,
): Promise<void> {
    for (const waypoint of waypoints) {
        await moveWithinRange(page, waypoint, WAYPOINT_RADIUS);
    }

    await moveWithinRange(page, target, Math.min(radius, maxFinalRadius), true);
}

async function waitForInteractionPrompt(
    page: Page,
    targetId: string,
    targetPosition: TestPoint,
): Promise<void> {
    if (await hasInteractionPrompt(page)) {
        return;
    }

    for (const movementKeys of PROMPT_NUDGE_PATTERNS) {
        await tapMovementKeys(page, movementKeys, 160);

        if (await hasInteractionPrompt(page)) {
            return;
        }
    }

    for (let attempt = 0; attempt < 30; attempt += 1) {
        if (await hasInteractionPrompt(page)) {
            return;
        }

        await page.waitForTimeout(100);
    }

    const save = await readSavedGameState(page);
    const player = save?.player?.position;
    const promptText = await getPromptText(page);

    throw new Error(
        [
            `Expected an interaction prompt for '${targetId}' before pressing E.`,
            `Target approach: ${targetPosition.x}, ${targetPosition.y}.`,
            player
                ? `Saved player: ${Math.round(player.x)}, ${Math.round(player.y)}.`
                : 'Saved player: unknown.',
            `Prompt text: ${promptText ?? 'missing'}.`,
        ].join(' '),
    );
}

async function hasInteractionPrompt(page: Page): Promise<boolean> {
    const promptText = await getPromptText(page);

    return promptText?.includes('No prompt.') === false;
}

async function getPromptText(page: Page): Promise<string | null> {
    return page
        .locator('[data-testid="accessibility-prompt"]')
        .textContent();
}

async function tapMovementKeys(
    page: Page,
    movementKeys: readonly string[],
    durationMs: number,
): Promise<void> {
    try {
        for (const movementKey of movementKeys) {
            await page.keyboard.down(movementKey);
        }

        await page.waitForTimeout(durationMs);
    } finally {
        for (const movementKey of movementKeys) {
            await page.keyboard.up(movementKey);
        }
    }
}

async function dismissDialogue(page: Page): Promise<void> {
    await expect
        .poll(
            async () => {
                const dialogueText = await page
                    .locator('[data-testid="accessibility-dialogue"]')
                    .textContent();

                return dialogueText?.includes('No dialogue.') === true;
            },
            {
                message: 'expected dialogue to close before the next interaction',
                timeout: 12_000,
            },
        )
        .toBe(true);
}

async function moveWithinRange(
    page: Page,
    target: TestPoint,
    radius: number,
    allowPromptFallback = false,
): Promise<void> {
    const heldKeys = new Set<string>();

    try {
        for (let attempt = 0; attempt < 180; attempt += 1) {
            const player = await readPlayerPosition(page);
            const dx = target.x - player.x;
            const dy = target.y - player.y;

            if (Math.hypot(dx, dy) <= radius) {
                await updateHeldKeys(page, heldKeys, []);
                await page.waitForTimeout(600);

                const settledPlayer = await readPlayerPosition(page);
                const settledDx = target.x - settledPlayer.x;
                const settledDy = target.y - settledPlayer.y;

                if (Math.hypot(settledDx, settledDy) <= radius) {
                    return;
                }

                if (
                    allowPromptFallback &&
                    Math.hypot(settledDx, settledDy) <= Math.max(radius * 4, 120) &&
                    (await hasInteractionPrompt(page))
                ) {
                    return;
                }

                continue;
            }

            await updateHeldKeys(page, heldKeys, keysForMovement(dx, dy));
            await page.waitForTimeout(80);
        }
    } finally {
        await updateHeldKeys(page, heldKeys, []);
    }

    const player = await readPlayerPosition(page);
    const dx = target.x - player.x;
    const dy = target.y - player.y;

    if (
        allowPromptFallback &&
        Math.hypot(dx, dy) <= Math.max(radius * 4, 120) &&
        (await hasInteractionPrompt(page))
    ) {
        return;
    }

    throw new Error(`Could not move within range of ${target.x}, ${target.y}.`);
}

async function readPlayerPosition(page: Page): Promise<TestPoint> {
    const position = (await readSavedGameState(page))?.player?.position;

    if (position) {
        return position;
    }

    return START_POSITION;
}

function keysForMovement(dx: number, dy: number): string[] {
    const keys: string[] = [];

    if (Math.abs(dx) > 8) {
        keys.push(dx > 0 ? 'ArrowRight' : 'ArrowLeft');
    }

    if (Math.abs(dy) > 8) {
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

async function waitForSavedQuestStatus(
    page: Page,
    questId: string,
    expectedStatus: string,
): Promise<void> {
    await expect
        .poll(
            async () => getSavedQuestStatus(await readSavedGameState(page), questId),
            {
                message: `expected quest '${questId}' to be '${expectedStatus}'`,
                timeout: 8_000,
            },
        )
        .toBe(expectedStatus);
}

async function waitForQuestProgress(
    page: Page,
    questId: string,
    previousSignature: string,
): Promise<void> {
    await expect
        .poll(
            async () => {
                const save = await readSavedGameState(page);

                return (
                    getSavedQuestStatus(save, questId) === 'completed' ||
                    readSavedQuestSignatureValue(save) !== previousSignature
                );
            },
            {
                message: `expected quest '${questId}' to advance`,
                timeout: 8_000,
            },
        )
        .toBe(true);
}

async function readSavedQuestSignature(page: Page): Promise<string> {
    return readSavedQuestSignatureValue(await readSavedGameState(page));
}

function readSavedQuestSignatureValue(save: SavedGameState | undefined): string {
    return JSON.stringify(save?.quests ?? []);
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

function getSavedQuestStatus(
    save: SavedGameState | undefined,
    questId: string,
): string | undefined {
    return save?.quests?.find((quest) => quest.questId === questId)?.status;
}

function getInteractable(targetId: string): TestInteractable {
    const target = INTERACTABLES.find(
        (interactableTarget) => interactableTarget.id === targetId,
    );

    if (!target) {
        throw new Error(`Missing interactable '${targetId}'.`);
    }

    return target;
}

function findNextExit(currentZoneId: string, targetZoneId: string): TestExit {
    const path = findZonePath(currentZoneId, targetZoneId);
    const nextZoneId = path[1];
    const exitTarget = getZone(currentZoneId).exits.find(
        (candidate) => candidate.targetZoneId === nextZoneId,
    );

    if (!exitTarget) {
        throw new Error(`Missing exit from '${currentZoneId}' to '${nextZoneId}'.`);
    }

    return exitTarget;
}

function findZonePath(fromZoneId: string, toZoneId: string): readonly string[] {
    const queue: string[][] = [[fromZoneId]];
    const visited = new Set<string>([fromZoneId]);

    while (queue.length > 0) {
        const path = queue.shift()!;
        const zoneId = path[path.length - 1];

        if (zoneId === toZoneId) {
            return path;
        }

        for (const exitTarget of getZone(zoneId).exits) {
            if (visited.has(exitTarget.targetZoneId)) {
                continue;
            }

            visited.add(exitTarget.targetZoneId);
            queue.push([...path, exitTarget.targetZoneId]);
        }
    }

    throw new Error(`Missing route from '${fromZoneId}' to '${toZoneId}'.`);
}

function getZone(zoneId: string): TestZone {
    const targetZone = ZONES.find((candidate) => candidate.id === zoneId);

    if (!targetZone) {
        throw new Error(`Missing zone '${zoneId}'.`);
    }

    return targetZone;
}

function interactable(
    id: string,
    zoneId: string,
    x: number,
    y: number,
    radius: number,
    waypoints?: readonly TestPoint[],
): TestInteractable {
    return {
        id,
        position: { x, y },
        radius,
        waypoints,
        zoneId,
    };
}

function zone(id: string, exits: readonly TestExit[]): TestZone {
    return {
        exits,
        id,
    };
}

function exit(
    id: string,
    x: number,
    y: number,
    radius: number,
    targetZoneId: string,
    waypoints?: readonly TestPoint[],
): TestExit {
    return {
        id,
        position: { x, y },
        radius,
        targetZoneId,
        waypoints,
    };
}

function step(questId: string, targetId: string): RouteInteractionStep {
    return {
        kind: 'interact',
        questId,
        targetId,
    };
}

async function focusGameCanvas(page: Page): Promise<void> {
    await page.bringToFront();
    await page.locator('#game canvas').click();
}
