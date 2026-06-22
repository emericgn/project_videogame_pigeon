import { FIRST_PLAYABLE_CONTENT_PACK_ID } from '../content/firstPlayableIds';
import { loadAudioTheme, type AudioThemeManifest } from './audioTheme';

export const DEFAULT_AUDIO_THEME_ID = 'paris_cafe_noop_audio';

export const audioEventIds = {
  zoneEnterRueDesMiettes: 'zone.enter.rue_des_miettes',
  interactionPrompt: 'ui.interaction_prompt',
  chalkTagCollected: 'quest.crumb_courier.chalk_tag_collected',
  crumbCourierCompleted: 'quest.crumb_courier.completed',
} as const;

export const defaultAudioThemeManifest = {
  schemaVersion: '0.1.0',
  kind: 'audio-theme',
  id: DEFAULT_AUDIO_THEME_ID,
  version: '0.1.0',
  displayName: 'Paris Cafe No-op Audio',
  assetRoot: 'audio/paris-cafe-noop',
  supportedContentPackIds: [FIRST_PLAYABLE_CONTENT_PACK_ID],
  buses: [
    {
      id: 'music',
      kind: 'music',
      defaultVolume: 0.7,
    },
    {
      id: 'ambience',
      kind: 'ambience',
      defaultVolume: 0.55,
    },
    {
      id: 'sfx',
      kind: 'sfx',
      defaultVolume: 0.8,
    },
    {
      id: 'ui',
      kind: 'ui',
      defaultVolume: 0.65,
    },
  ],
  cues: [
    {
      id: 'music_rue_des_miettes',
      kind: 'music',
      busId: 'music',
      sources: [{ path: 'music/rue-des-miettes.ogg', mimeType: 'audio/ogg' }],
      loop: true,
      volume: 0.6,
      caption: 'Light cafe accordion theme',
    },
    {
      id: 'ambience_cafe_terrace',
      kind: 'ambience',
      busId: 'ambience',
      sources: [{ path: 'ambience/cafe-terrace.ogg', mimeType: 'audio/ogg' }],
      loop: true,
      volume: 0.5,
      caption: 'Terrace chatter and distant traffic',
    },
    {
      id: 'sfx_prompt_chirp',
      kind: 'ui',
      busId: 'ui',
      sources: [{ path: 'ui/prompt-chirp.ogg', mimeType: 'audio/ogg' }],
      volume: 0.45,
      caption: 'Soft prompt chirp',
    },
    {
      id: 'sfx_chalk_pickup',
      kind: 'sfx',
      busId: 'sfx',
      sources: [{ path: 'sfx/chalk-pickup.ogg', mimeType: 'audio/ogg' }],
      volume: 0.75,
      caption: 'Tiny chalk pickup tap',
    },
    {
      id: 'stinger_quest_complete',
      kind: 'stinger',
      busId: 'sfx',
      sources: [{ path: 'stingers/quest-complete.ogg', mimeType: 'audio/ogg' }],
      volume: 0.85,
      caption: 'Quest complete flourish',
    },
  ],
  eventMappings: [
    {
      eventId: audioEventIds.zoneEnterRueDesMiettes,
      cueId: 'music_rue_des_miettes',
      priority: 10,
    },
    {
      eventId: audioEventIds.zoneEnterRueDesMiettes,
      cueId: 'ambience_cafe_terrace',
      priority: 5,
    },
    {
      eventId: audioEventIds.interactionPrompt,
      cueId: 'sfx_prompt_chirp',
    },
    {
      eventId: audioEventIds.chalkTagCollected,
      cueId: 'sfx_chalk_pickup',
    },
    {
      eventId: audioEventIds.crumbCourierCompleted,
      cueId: 'stinger_quest_complete',
    },
  ],
} as const satisfies AudioThemeManifest;

export const defaultAudioTheme = loadAudioTheme(defaultAudioThemeManifest);
