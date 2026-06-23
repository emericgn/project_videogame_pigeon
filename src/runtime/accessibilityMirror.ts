import {
    subscribeUiTextState,
    type UiTextPanelState,
    type UiTextState,
} from './uiTextState';

export interface AccessibilityMirrorInstallation {
    readonly element: HTMLElement;
    destroy(): void;
}

export interface AccessibilityMirrorOptions {
    readonly document?: Document;
    readonly parent?: HTMLElement;
}

const mirrorTestId = 'accessibility-mirror';

export function installAccessibilityMirror(
    options: AccessibilityMirrorOptions = {},
): AccessibilityMirrorInstallation {
    const ownerDocument = options.document ?? document;
    const parent = options.parent ?? ownerDocument.body;
    const existingMirror = parent.querySelector<HTMLElement>(
        `[data-testid="${mirrorTestId}"]`,
    );

    existingMirror?.remove();

    const element = ownerDocument.createElement('section');
    element.className = 'accessibility-mirror';
    element.dataset.testid = mirrorTestId;
    element.setAttribute('aria-label', 'Paris Pigeon Adventure text mirror');
    element.setAttribute('role', 'region');

    element.append(
        createHeading(ownerDocument, 'Game text'),
        createMirrorSection(ownerDocument, {
            label: 'Current zone',
            testId: 'accessibility-zone',
        }),
        createMirrorSection(ownerDocument, {
            ariaLive: 'polite',
            label: 'Current objective',
            role: 'status',
            testId: 'accessibility-objective',
        }),
        createMirrorSection(ownerDocument, {
            ariaLive: 'polite',
            label: 'Interaction prompt',
            role: 'status',
            testId: 'accessibility-prompt',
        }),
        createMirrorSection(ownerDocument, {
            ariaLive: 'polite',
            label: 'Dialogue',
            role: 'status',
            testId: 'accessibility-dialogue',
        }),
        createMirrorSection(ownerDocument, {
            label: 'Inventory',
            testId: 'accessibility-inventory',
        }),
        createMirrorSection(ownerDocument, {
            ariaLive: 'polite',
            label: 'Active panel',
            role: 'status',
            testId: 'accessibility-panel',
        }),
        createMirrorSection(ownerDocument, {
            label: 'Map',
            testId: 'accessibility-map',
        }),
        createMirrorSection(ownerDocument, {
            label: 'Pause',
            testId: 'accessibility-pause',
        }),
        createMirrorSection(ownerDocument, {
            label: 'Settings',
            testId: 'accessibility-settings',
        }),
        createMirrorSection(ownerDocument, {
            label: 'Quests',
            testId: 'accessibility-quests',
        }),
        createMirrorSection(ownerDocument, {
            ariaLive: 'polite',
            label: 'Audio caption',
            role: 'status',
            testId: 'accessibility-audio',
        }),
    );

    parent.append(element);

    const unsubscribe = subscribeUiTextState((state) => {
        renderAccessibilityMirror(element, state);
    });

    return {
        destroy() {
            unsubscribe();
            element.remove();
        },
        element,
    };
}

function renderAccessibilityMirror(element: HTMLElement, state: UiTextState): void {
    setMirrorText(
        element,
        'accessibility-zone',
        formatLabeledText('Zone', state.currentZone.title),
    );
    setMirrorText(
        element,
        'accessibility-objective',
        formatLabeledText(
            'Objective',
            [
                state.activeObjective.title,
                state.activeObjective.status,
                state.activeObjective.text,
            ]
                .filter(Boolean)
                .join(' - '),
        ),
    );
    setMirrorText(
        element,
        'accessibility-prompt',
        formatLabeledText('Prompt', state.activePrompt?.text ?? 'No prompt.'),
    );
    setMirrorText(
        element,
        'accessibility-dialogue',
        formatLabeledText(
            'Dialogue',
            state.dialogue
                ? [state.dialogue.speaker, state.dialogue.text]
                    .filter(Boolean)
                    .join(': ')
                : 'No dialogue.',
        ),
    );
    setMirrorText(
        element,
        'accessibility-inventory',
        [
            formatLabeledText('Inventory', state.inventorySummary.text),
            state.inventorySummary.items.join(' '),
            state.inventorySummary.equipment,
        ]
            .filter(Boolean)
            .join(' '),
    );
    setMirrorText(
        element,
        'accessibility-panel',
        formatPanelText('Panel', state.activePanel),
    );
    setMirrorText(element, 'accessibility-map', formatPanelText('Map', state.mapText));
    setMirrorText(
        element,
        'accessibility-pause',
        formatPanelText('Pause', state.pauseText),
    );
    setMirrorText(
        element,
        'accessibility-settings',
        formatLabeledText('Settings', state.settingsText),
    );
    setMirrorText(
        element,
        'accessibility-quests',
        state.questSummaries
            .map((summary) =>
                [
                    summary.title,
                    summary.statusLabel,
                    summary.objective,
                    summary.completed ? 'Complete' : undefined,
                ]
                    .filter(Boolean)
                    .join(' - '),
            )
            .join(' '),
    );
    setMirrorText(
        element,
        'accessibility-audio',
        formatLabeledText('Audio', state.recentAudioCaption?.text ?? ''),
    );
}

function createHeading(ownerDocument: Document, text: string): HTMLHeadingElement {
    const heading = ownerDocument.createElement('h2');
    heading.className = 'accessibility-mirror__heading';
    heading.textContent = text;

    return heading;
}

function createMirrorSection(
    ownerDocument: Document,
    options: {
        readonly ariaLive?: 'polite' | 'assertive';
        readonly label: string;
        readonly role?: string;
        readonly testId: string;
    },
): HTMLElement {
    const section = ownerDocument.createElement('p');
    section.className = 'accessibility-mirror__section';
    section.dataset.testid = options.testId;
    section.setAttribute('aria-label', options.label);
    section.setAttribute('aria-atomic', 'true');

    if (options.ariaLive) {
        section.setAttribute('aria-live', options.ariaLive);
    }

    if (options.role) {
        section.setAttribute('role', options.role);
    }

    return section;
}

function setMirrorText(
    element: HTMLElement,
    testId: string,
    text: string,
): void {
    const target = element.querySelector<HTMLElement>(`[data-testid="${testId}"]`);

    if (target && target.textContent !== text) {
        target.textContent = text;
    }
}

function formatPanelText(label: string, panel: UiTextPanelState): string {
    const panelText = [panel.title, panel.text].filter(Boolean).join(': ');

    return formatLabeledText(label, panelText || 'None.');
}

function formatLabeledText(label: string, text: string): string {
    return `${label}: ${text}`.trim();
}
