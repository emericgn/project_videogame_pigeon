import { describe, expect, it } from 'vitest';
import {
  DEFAULT_AUDIO_THEME_ID,
  audioEventIds,
  defaultAudioThemeManifest,
} from '../../src/audio/defaultAudioTheme';
import {
  createAudioThemeRuntime,
  loadAudioTheme,
  validateAudioThemeManifest,
  type AudioThemeManifest,
} from '../../src/audio/audioTheme';

describe('audio theme mappings', () => {
  it('loads the default audio theme manifest into event mappings', () => {
    const theme = loadAudioTheme(defaultAudioThemeManifest);

    expect(theme.id).toBe(DEFAULT_AUDIO_THEME_ID);
    expect(theme.buses.get('music')?.defaultVolume).toBe(0.7);
    expect(theme.cues.get('stinger_quest_complete')?.kind).toBe('stinger');
  });

  it('resolves logical zone events to music and ambience cues', () => {
    const runtime = createAudioThemeRuntime(
      loadAudioTheme(defaultAudioThemeManifest),
    );

    const resolved = runtime.dispatchEvent(audioEventIds.zoneEnterRueDesMiettes);

    expect(resolved.map((event) => event.cue.id)).toEqual([
      'music_rue_des_miettes',
      'ambience_cafe_terrace',
    ]);
    expect(runtime.getDispatchedEvents()).toHaveLength(2);
  });

  it('validates the committed default audio theme manifest', () => {
    expect(validateAudioThemeManifest(defaultAudioThemeManifest)).toEqual({
      ok: true,
      errors: [],
    });
  });

  it('rejects missing bus and cue references before runtime use', () => {
    const malformed = {
      ...defaultAudioThemeManifest,
      cues: [
        {
          ...defaultAudioThemeManifest.cues[0],
          busId: 'missing_bus',
          sources: [{ path: '../outside.ogg' }],
        },
      ],
      eventMappings: [
        {
          eventId: audioEventIds.crumbCourierCompleted,
          cueId: 'missing_cue',
        },
      ],
    } satisfies AudioThemeManifest;

    expect(validateAudioThemeManifest(malformed).errors).toEqual(
      expect.arrayContaining([
        "Audio cue 'music_rue_des_miettes' references missing bus 'missing_bus'.",
        "Audio cue 'music_rue_des_miettes' has an unsafe source path.",
        "Audio event 'quest.crumb_courier.completed' references missing cue 'missing_cue'.",
      ]),
    );
    expect(() => loadAudioTheme(malformed)).toThrow(
      `Invalid audio theme '${DEFAULT_AUDIO_THEME_ID}'`,
    );
  });
});
