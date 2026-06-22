import { describe, expect, it } from 'vitest';
import {
  SETTINGS_KIND,
  SETTINGS_SCHEMA_VERSION,
  SETTINGS_STORAGE_KEY,
  clearGameSettings,
  createDefaultGameSettings,
  getEffectiveAudioVolume,
  loadGameSettings,
  normalizeGameSettings,
  parseGameSettings,
  saveGameSettings,
  setSettingsVolume,
  toggleSettingsMuted,
  toggleSettingsReducedMotion,
  toggleSettingsSubtitles,
  type GameSettingsStorage,
} from '../../src/runtime/settingsState';

describe('game settings state', () => {
  it('normalizes malformed settings without throwing', () => {
    expect(parseGameSettings(null)).toEqual(createDefaultGameSettings());
    expect(parseGameSettings('{')).toEqual(createDefaultGameSettings());
    expect(
      parseGameSettings(
        JSON.stringify({
          schemaVersion: '9.9.9',
          kind: SETTINGS_KIND,
          volume: {
            master: 0,
          },
        }),
      ),
    ).toEqual(createDefaultGameSettings());

    const parsed = parseGameSettings(
      JSON.stringify({
        schemaVersion: SETTINGS_SCHEMA_VERSION,
        kind: SETTINGS_KIND,
        controls: {
          keyboard: {
            moveLeft: ['ArrowLeft', 'Q', 'Q', 'BAD_KEY'],
            moveRight: [],
            moveUp: 'w',
            moveDown: [12, 'ArrowDown'],
            interact: 'Space',
            hopFlap: ['Shift'],
            pause: ['Escape'],
            restart: ['R', 'R'],
            unknown: ['Z'],
          },
        },
        volume: {
          master: 1.4,
          music: -0.4,
          ambience: 0.55,
          sfx: 'loud',
          ui: null,
          voice: 0.333,
          muted: 'no',
        },
        subtitles: 'yes',
        language: 'fr-CH',
        reducedMotion: true,
      }),
    );

    expect(parsed.controls.keyboard).toMatchObject({
      moveLeft: ['LEFT', 'Q'],
      moveRight: ['D', 'RIGHT'],
      moveUp: ['W'],
      moveDown: ['DOWN'],
      interact: ['SPACE'],
      hopFlap: ['SHIFT'],
      pause: ['ESC'],
      restart: ['R'],
    });
    expect(parsed.volume).toEqual({
      master: 1,
      music: 0,
      ambience: 0.55,
      sfx: 1,
      ui: 1,
      voice: 0.33,
      muted: false,
    });
    expect(parsed.subtitles).toBe(true);
    expect(parsed.language).toBe('fr');
    expect(parsed.reducedMotion).toBe(true);
  });

  it('persists normalized settings through a localStorage-shaped adapter', () => {
    const storage = createMemoryStorage();
    const settings = normalizeGameSettings({
      ...toggleSettingsReducedMotion(
        toggleSettingsSubtitles(
          setSettingsVolume(createDefaultGameSettings(), 'master', 0.42),
        ),
      ),
      volume: {
        ...createDefaultGameSettings().volume,
        master: 0.42,
        sfx: 0.5,
      },
    });

    saveGameSettings(settings, storage);

    expect(storage.getItem(SETTINGS_STORAGE_KEY)).toBeTypeOf('string');
    expect(loadGameSettings(storage)).toEqual(settings);
    expect(getEffectiveAudioVolume(settings, 'sfx')).toBe(0.21);

    clearGameSettings(storage);

    expect(storage.getItem(SETTINGS_STORAGE_KEY)).toBeNull();
  });

  it('treats settings storage failures as non-blocking', () => {
    const storage = createThrowingStorage();
    const settings = toggleSettingsMuted(createDefaultGameSettings());

    expect(loadGameSettings(storage)).toEqual(createDefaultGameSettings());
    expect(() => saveGameSettings(settings, storage)).not.toThrow();
    expect(() => clearGameSettings(storage)).not.toThrow();
  });
});

function createMemoryStorage(): GameSettingsStorage {
  const values = new Map<string, string>();

  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
    removeItem(key) {
      values.delete(key);
    },
  };
}

function createThrowingStorage(): GameSettingsStorage {
  return {
    getItem() {
      throw new Error('getItem unavailable');
    },
    setItem() {
      throw new Error('setItem unavailable');
    },
    removeItem() {
      throw new Error('removeItem unavailable');
    },
  };
}
