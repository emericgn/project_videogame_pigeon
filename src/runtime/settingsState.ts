import {
  defaultKeyboardControls,
  normalizeKeyboardCode,
  playerInputActions,
  type KeyboardControlMap,
  type PlayerInputAction,
} from './inputMapping';

export const SETTINGS_SCHEMA_VERSION = '0.1.0';
export const SETTINGS_KIND = 'settings';
export const SETTINGS_STORAGE_KEY = 'paris-pigeon-adventure:settings';

export const supportedSettingsLanguages = ['en', 'fr'] as const;
export const settingsVolumeChannels = [
  'master',
  'music',
  'ambience',
  'sfx',
  'ui',
  'voice',
] as const;

export type SettingsLanguage = (typeof supportedSettingsLanguages)[number];
export type SettingsVolumeChannel = (typeof settingsVolumeChannels)[number];

export interface ControlsSettings {
  readonly keyboard: KeyboardControlMap;
}

export interface VolumeSettings {
  readonly master: number;
  readonly music: number;
  readonly ambience: number;
  readonly sfx: number;
  readonly ui: number;
  readonly voice: number;
  readonly muted: boolean;
}

export interface GameSettings {
  readonly schemaVersion: typeof SETTINGS_SCHEMA_VERSION;
  readonly kind: typeof SETTINGS_KIND;
  readonly controls: ControlsSettings;
  readonly volume: VolumeSettings;
  readonly subtitles: boolean;
  readonly language: SettingsLanguage;
  readonly reducedMotion: boolean;
}

export interface GameSettingsStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const defaultVolume = {
  master: 1,
  music: 1,
  ambience: 1,
  sfx: 1,
  ui: 1,
  voice: 1,
  muted: false,
} as const satisfies VolumeSettings;

export function createDefaultGameSettings(): GameSettings {
  return {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    kind: SETTINGS_KIND,
    controls: {
      keyboard: cloneKeyboardControlMap(defaultKeyboardControls),
    },
    volume: cloneVolume(defaultVolume),
    subtitles: true,
    language: 'en',
    reducedMotion: false,
  };
}

export function serializeGameSettings(settings: GameSettings): string {
  return JSON.stringify(normalizeGameSettings(settings));
}

export function parseGameSettings(
  rawSettings: string | null | undefined,
): GameSettings {
  if (!rawSettings) {
    return createDefaultGameSettings();
  }

  try {
    return normalizeGameSettings(JSON.parse(rawSettings) as unknown);
  } catch {
    return createDefaultGameSettings();
  }
}

export function normalizeGameSettings(value: unknown): GameSettings {
  if (
    !isRecord(value) ||
    value.schemaVersion !== SETTINGS_SCHEMA_VERSION ||
    value.kind !== SETTINGS_KIND
  ) {
    return createDefaultGameSettings();
  }

  const defaults = createDefaultGameSettings();

  return {
    schemaVersion: SETTINGS_SCHEMA_VERSION,
    kind: SETTINGS_KIND,
    controls: normalizeControls(value.controls),
    volume: normalizeVolume(value.volume),
    subtitles: normalizeBoolean(value.subtitles, defaults.subtitles),
    language: normalizeLanguage(value.language ?? value.locale),
    reducedMotion: normalizeBoolean(
      value.reducedMotion,
      defaults.reducedMotion,
    ),
  };
}

export function loadGameSettings(
  storage = getLocalStorage(),
): GameSettings {
  return parseGameSettings(safelyGetItem(storage, SETTINGS_STORAGE_KEY));
}

export function saveGameSettings(
  settings: GameSettings,
  storage = getLocalStorage(),
): GameSettings {
  const normalizedSettings = normalizeGameSettings(settings);

  safelySetItem(
    storage,
    SETTINGS_STORAGE_KEY,
    serializeGameSettings(normalizedSettings),
  );

  return normalizedSettings;
}

export function clearGameSettings(storage = getLocalStorage()): void {
  safelyRemoveItem(storage, SETTINGS_STORAGE_KEY);
}

export function setSettingsVolume(
  settings: GameSettings,
  channel: SettingsVolumeChannel,
  volume: number,
): GameSettings {
  const normalized = normalizeGameSettings(settings);

  return normalizeGameSettings({
    ...normalized,
    volume: {
      ...normalized.volume,
      [channel]: volume,
    },
  });
}

export function adjustSettingsVolume(
  settings: GameSettings,
  channel: SettingsVolumeChannel,
  delta: number,
): GameSettings {
  const normalized = normalizeGameSettings(settings);

  return setSettingsVolume(
    normalized,
    channel,
    normalized.volume[channel] + delta,
  );
}

export function toggleSettingsMuted(settings: GameSettings): GameSettings {
  const normalized = normalizeGameSettings(settings);

  return normalizeGameSettings({
    ...normalized,
    volume: {
      ...normalized.volume,
      muted: !normalized.volume.muted,
    },
  });
}

export function toggleSettingsSubtitles(settings: GameSettings): GameSettings {
  const normalized = normalizeGameSettings(settings);

  return normalizeGameSettings({
    ...normalized,
    subtitles: !normalized.subtitles,
  });
}

export function toggleSettingsReducedMotion(
  settings: GameSettings,
): GameSettings {
  const normalized = normalizeGameSettings(settings);

  return normalizeGameSettings({
    ...normalized,
    reducedMotion: !normalized.reducedMotion,
  });
}

export function cycleSettingsLanguage(settings: GameSettings): GameSettings {
  const normalized = normalizeGameSettings(settings);
  const languageIndex = supportedSettingsLanguages.indexOf(normalized.language);
  const nextLanguage =
    supportedSettingsLanguages[
      (languageIndex + 1) % supportedSettingsLanguages.length
    ];

  return normalizeGameSettings({
    ...normalized,
    language: nextLanguage,
  });
}

export function getEffectiveAudioVolume(
  settings: GameSettings,
  busKind: string,
): number {
  const normalized = normalizeGameSettings(settings);

  if (normalized.volume.muted) {
    return 0;
  }

  const channel = isSettingsVolumeChannel(busKind) ? busKind : 'master';
  const busVolume = channel === 'master' ? 1 : normalized.volume[channel];

  return roundVolume(normalized.volume.master * busVolume);
}

function normalizeControls(value: unknown): ControlsSettings {
  const keyboardValue = isRecord(value) && isRecord(value.keyboard)
    ? value.keyboard
    : value;

  return {
    keyboard: normalizeKeyboardControlMap(keyboardValue),
  };
}

function normalizeKeyboardControlMap(value: unknown): KeyboardControlMap {
  if (!isRecord(value)) {
    return cloneKeyboardControlMap(defaultKeyboardControls);
  }

  const normalizedControls = {} as Record<PlayerInputAction, readonly string[]>;

  for (const action of playerInputActions) {
    normalizedControls[action] = normalizeKeyboardCodes(
      value[action],
      defaultKeyboardControls[action],
    );
  }

  return normalizedControls;
}

function normalizeKeyboardCodes(
  value: unknown,
  fallback: readonly string[],
): readonly string[] {
  const rawCodes = typeof value === 'string'
    ? [value]
    : Array.isArray(value)
      ? value
      : fallback;
  const normalizedCodes = Array.from(
    new Set(rawCodes.map(normalizeKeyboardCode).filter(isDefined)),
  );

  return normalizedCodes.length > 0 ? normalizedCodes : [...fallback];
}

function normalizeVolume(value: unknown): VolumeSettings {
  const rawVolume = isRecord(value) ? value : {};

  return {
    master: normalizeVolumeLevel(rawVolume.master, defaultVolume.master),
    music: normalizeVolumeLevel(rawVolume.music, defaultVolume.music),
    ambience: normalizeVolumeLevel(rawVolume.ambience, defaultVolume.ambience),
    sfx: normalizeVolumeLevel(rawVolume.sfx, defaultVolume.sfx),
    ui: normalizeVolumeLevel(rawVolume.ui, defaultVolume.ui),
    voice: normalizeVolumeLevel(rawVolume.voice, defaultVolume.voice),
    muted: normalizeBoolean(rawVolume.muted, defaultVolume.muted),
  };
}

function normalizeVolumeLevel(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value)
    ? roundVolume(clamp(value, 0, 1))
    : fallback;
}

function normalizeLanguage(value: unknown): SettingsLanguage {
  if (typeof value !== 'string') {
    return 'en';
  }

  const language = value.trim().toLowerCase().split('-')[0];

  return supportedSettingsLanguages.includes(language as SettingsLanguage)
    ? (language as SettingsLanguage)
    : 'en';
}

function normalizeBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function cloneKeyboardControlMap(
  controls: KeyboardControlMap,
): KeyboardControlMap {
  const clonedControls = {} as Record<PlayerInputAction, readonly string[]>;

  for (const action of playerInputActions) {
    clonedControls[action] = [...controls[action]];
  }

  return clonedControls;
}

function cloneVolume(volume: VolumeSettings): VolumeSettings {
  return {
    ...volume,
  };
}

function isSettingsVolumeChannel(
  value: string,
): value is SettingsVolumeChannel {
  return settingsVolumeChannels.includes(value as SettingsVolumeChannel);
}

function safelyGetItem(
  storage: GameSettingsStorage | undefined,
  key: string,
): string | null {
  if (!storage) {
    return null;
  }

  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function safelySetItem(
  storage: GameSettingsStorage | undefined,
  key: string,
  value: string,
): void {
  try {
    storage?.setItem(key, value);
  } catch {
    // Settings are convenience state; storage failures should not block play.
  }
}

function safelyRemoveItem(
  storage: GameSettingsStorage | undefined,
  key: string,
): void {
  try {
    storage?.removeItem(key);
  } catch {
    // Settings are convenience state; storage failures should not block play.
  }
}

function getLocalStorage(): GameSettingsStorage | undefined {
  return typeof globalThis.localStorage === 'undefined'
    ? undefined
    : globalThis.localStorage;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundVolume(value: number): number {
  return Math.round(value * 100) / 100;
}

function isDefined<T>(value: T | undefined): value is T {
  return value !== undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
