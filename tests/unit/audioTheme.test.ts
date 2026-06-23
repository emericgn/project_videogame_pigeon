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
    expect(theme.buses.get('music')?.defaultVolume).toBe(0.68);
    expect(theme.cues.get('music_main_theme')?.tags).toContain('main-theme');
    expect(theme.cues.get('stinger_quest_complete')?.kind).toBe('stinger');
  });

  it('resolves logical zone events to music and ambience cues', () => {
    const runtime = createAudioThemeRuntime(
      loadAudioTheme(defaultAudioThemeManifest),
    );

    const resolved = runtime.dispatchEvent(audioEventIds.zoneEnterRueDesMiettes);

    expect(resolved.map((event) => event.cue.id)).toEqual([
      'music_main_theme',
      'ambience_rue_des_miettes',
    ]);
    expect(resolved.map((event) => event.playbackIntent)).toEqual([
      'ensure-loop',
      'ensure-loop',
    ]);
    expect(runtime.getCaptionsForEvent(audioEventIds.zoneEnterRueDesMiettes)).toEqual(
      [
        'Main theme with jaunty accordion, brushed snare, and tiny heroic energy',
        'Rue des Miettes ambience with terrace chatter, cups, scooters, and distant traffic',
      ],
    );
    expect(runtime.getDispatchedEvents()).toHaveLength(2);
    expect(runtime.getState().activeLoops.map((loop) => loop.cueId)).toEqual([
      'music_main_theme',
      'ambience_rue_des_miettes',
    ]);
  });

  it('resolves interaction sounds and quest stingers without loop state', () => {
    const runtime = createAudioThemeRuntime(
      loadAudioTheme(defaultAudioThemeManifest),
    );

    const resolved = runtime.dispatchEvent(audioEventIds.chalkTagCollected);

    expect(resolved.map((event) => event.cue.id)).toEqual([
      'sfx_chalk_pickup',
      'stinger_quest_progress',
    ]);
    expect(resolved.map((event) => event.playbackIntent)).toEqual([
      'play-once',
      'play-once',
    ]);
    expect(resolved.map((event) => event.caption)).toEqual([
      'Dry chalk tap as the pigeon grabs the tag',
      'Short progress flourish for finding the objective',
    ]);
    expect(runtime.getState().activeLoops).toEqual([]);
  });

  it('resolves authored quest-bible play-cue ids as logical audio events', () => {
    const runtime = createAudioThemeRuntime(
      loadAudioTheme(defaultAudioThemeManifest),
    );

    const resolved = runtime.dispatchEvent(
      audioEventIds.boisBassHeardFromParkGate,
    );

    expect(resolved.map((event) => event.eventId)).toEqual([
      'cue_bois_bass_heard_from_park_gate',
    ]);
    expect(resolved.map((event) => event.cue.id)).toEqual([
      'stinger_quest_accept',
    ]);
    expect(defaultAudioThemeManifest.cues.map((cue) => cue.id)).not.toContain(
      'cue_bois_bass_heard_from_park_gate',
    );
  });

  it('applies master, bus, cue, and mute state to effective volume', () => {
    const runtime = createAudioThemeRuntime(
      loadAudioTheme(defaultAudioThemeManifest),
      {
        busVolumes: { music: 0.4 },
        masterVolume: 0.5,
      },
    );

    const music = runtime.resolveCueForEvent(
      audioEventIds.zoneEnterRueDesMiettes,
    );

    expect(music?.effectiveVolume).toBeCloseTo(0.5 * 0.4 * 0.72);
    expect(music?.muted).toBe(false);

    runtime.dispatchEvent(audioEventIds.zoneEnterRueDesMiettes);
    runtime.setMuted(true);

    expect(
      runtime.resolveCueForEvent(audioEventIds.zoneEnterRueDesMiettes)
        ?.effectiveVolume,
    ).toBe(0);
    expect(
      runtime
        .getState()
        .activeLoops.find((loop) => loop.cueId === 'music_main_theme')
        ?.effectiveVolume,
    ).toBe(0);

    runtime.setMuted(false);
    expect(runtime.setMasterVolume(2).masterVolume).toBe(1);
    expect(runtime.setBusVolume('music', -0.5).busVolumes.music).toBe(0);
    expect(() => runtime.setBusVolume('missing', 0.5)).toThrow(
      "Unknown audio bus 'missing'.",
    );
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
          fadeIn: -1,
          sources: [{ path: '../outside.ogg' }],
        },
      ],
      eventMappings: [
        {
          eventId: 'Invalid Event',
          cueId: 'missing_cue',
          priority: -1,
        },
      ],
    } satisfies AudioThemeManifest;

    expect(validateAudioThemeManifest(malformed).errors).toEqual(
      expect.arrayContaining([
        "Audio cue 'music_main_theme' references missing bus 'missing_bus'.",
        "Audio cue 'music_main_theme' fade in must be 0 or greater.",
        "Audio cue 'music_main_theme' has an unsafe source path.",
        "Audio event id 'Invalid Event' is not a valid resource id.",
        "Audio event 'Invalid Event' references missing cue 'missing_cue'.",
        "Audio event 'Invalid Event' priority must be 0 or greater.",
      ]),
    );
    expect(() => loadAudioTheme(malformed)).toThrow(
      `Invalid audio theme '${DEFAULT_AUDIO_THEME_ID}'`,
    );
  });
});
