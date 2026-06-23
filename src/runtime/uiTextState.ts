import type { ZoneKind } from '../content/firstPlayableContent';

export type UiTextPanelId =
    | 'none'
    | 'questLog'
    | 'inventory'
    | 'map'
    | 'pause'
    | 'settings';

export interface UiTextZoneState {
    readonly id: string;
    readonly kind?: ZoneKind;
    readonly title: string;
}

export interface UiTextObjectiveState {
    readonly questId?: string;
    readonly status?: string;
    readonly text: string;
    readonly title?: string;
}

export interface UiTextPromptState {
    readonly targetId?: string;
    readonly text: string;
}

export interface UiTextDialogueState {
    readonly dialogueId?: string;
    readonly lineIndex?: number;
    readonly speaker?: string;
    readonly text: string;
}

export interface UiTextInventoryState {
    readonly equipment: string;
    readonly items: readonly string[];
    readonly text: string;
}

export interface UiTextPanelState {
    readonly id: UiTextPanelId;
    readonly text: string;
    readonly title: string;
}

export interface UiTextQuestSummary {
    readonly completed: boolean;
    readonly objective: string;
    readonly questId: string;
    readonly status: string;
    readonly statusLabel: string;
    readonly title: string;
}

export interface UiTextAudioCaptionState {
    readonly caption?: string;
    readonly eventId?: string;
    readonly text: string;
}

export interface UiTextState {
    readonly activeObjective: UiTextObjectiveState;
    readonly activePanel: UiTextPanelState;
    readonly activePrompt: UiTextPromptState | null;
    readonly currentZone: UiTextZoneState;
    readonly dialogue: UiTextDialogueState | null;
    readonly inventorySummary: UiTextInventoryState;
    readonly mapText: UiTextPanelState;
    readonly pauseText: UiTextPanelState;
    readonly questSummaries: readonly UiTextQuestSummary[];
    readonly recentAudioCaption?: UiTextAudioCaptionState;
    readonly settingsText: string;
    readonly updatedAt: number;
}

export type UiTextStatePatch = Partial<Omit<UiTextState, 'updatedAt'>>;
export type UiTextStateSubscriber = (state: UiTextState) => void;

export const defaultUiTextState: UiTextState = createUiTextState({
    activeObjective: {
        text: 'Loading current objective.',
    },
    activePanel: {
        id: 'none',
        text: '',
        title: '',
    },
    activePrompt: null,
    currentZone: {
        id: 'loading',
        title: 'Loading Paris Pigeon Adventure.',
    },
    dialogue: null,
    inventorySummary: {
        equipment: '',
        items: [],
        text: 'Inventory loading.',
    },
    mapText: {
        id: 'map',
        text: '',
        title: 'Map',
    },
    pauseText: {
        id: 'pause',
        text: '',
        title: 'Pause',
    },
    questSummaries: [],
    settingsText: '',
    updatedAt: 0,
});

let currentUiTextState = defaultUiTextState;
let currentUiTextStateKey = getUiTextStateContentKey(currentUiTextState);
const subscribers = new Set<UiTextStateSubscriber>();

export function getUiTextState(): UiTextState {
    return currentUiTextState;
}

export function publishUiTextState(patch: UiTextStatePatch): UiTextState {
    const nextStateWithoutTimestamp = createUiTextState({
        ...currentUiTextState,
        ...patch,
        updatedAt: currentUiTextState.updatedAt,
    });
    const nextStateKey = getUiTextStateContentKey(nextStateWithoutTimestamp);

    if (nextStateKey === currentUiTextStateKey) {
        return currentUiTextState;
    }

    currentUiTextState = createUiTextState({
        ...nextStateWithoutTimestamp,
        updatedAt: getTimestamp(),
    });
    currentUiTextStateKey = nextStateKey;

    subscribers.forEach((subscriber) => subscriber(currentUiTextState));

    return currentUiTextState;
}

export function resetUiTextState(): UiTextState {
    currentUiTextState = defaultUiTextState;
    currentUiTextStateKey = getUiTextStateContentKey(currentUiTextState);
    subscribers.forEach((subscriber) => subscriber(currentUiTextState));

    return currentUiTextState;
}

export function subscribeUiTextState(
    subscriber: UiTextStateSubscriber,
): () => void {
    subscribers.add(subscriber);
    subscriber(currentUiTextState);

    return () => {
        subscribers.delete(subscriber);
    };
}

export function createUiTextState(state: UiTextState): UiTextState {
    return Object.freeze({
        activeObjective: freezeObject(state.activeObjective),
        activePanel: freezeObject(state.activePanel),
        activePrompt: state.activePrompt ? freezeObject(state.activePrompt) : null,
        currentZone: freezeObject(state.currentZone),
        dialogue: state.dialogue ? freezeObject(state.dialogue) : null,
        inventorySummary: freezeObject({
            equipment: state.inventorySummary.equipment,
            items: freezeArray(state.inventorySummary.items),
            text: state.inventorySummary.text,
        }),
        mapText: freezeObject(state.mapText),
        pauseText: freezeObject(state.pauseText),
        questSummaries: freezeArray(
            state.questSummaries.map((summary) => freezeObject(summary)),
        ),
        ...(state.recentAudioCaption
            ? { recentAudioCaption: freezeObject(state.recentAudioCaption) }
            : {}),
        settingsText: state.settingsText,
        updatedAt: state.updatedAt,
    });
}

function getUiTextStateContentKey(state: UiTextState): string {
    return JSON.stringify({
        activeObjective: state.activeObjective,
        activePanel: state.activePanel,
        activePrompt: state.activePrompt,
        currentZone: state.currentZone,
        dialogue: state.dialogue,
        inventorySummary: state.inventorySummary,
        mapText: state.mapText,
        pauseText: state.pauseText,
        questSummaries: state.questSummaries,
        recentAudioCaption: state.recentAudioCaption,
        settingsText: state.settingsText,
    });
}

function freezeObject<T extends object>(value: T): Readonly<T> {
    return Object.freeze({ ...value });
}

function freezeArray<T>(value: readonly T[]): readonly T[] {
    return Object.freeze([...value]);
}

function getTimestamp(): number {
    return typeof performance === 'undefined' ? Date.now() : performance.now();
}
