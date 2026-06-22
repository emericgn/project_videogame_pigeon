import { FIRST_PLAYABLE_CONTENT_PACK_ID } from '../content/firstPlayableIds';
import { loadAudioTheme, type AudioThemeManifest } from './audioTheme';

export const DEFAULT_AUDIO_THEME_ID = 'paris_cafe_noop_audio';

export const audioEventIds = {
  zoneEnterRueDesMiettes: 'zone.enter.rue_des_miettes',
  interactionPrompt: 'ui.interaction_prompt',
  interactionConfirm: 'interaction.confirm',
  dialogueOpen: 'dialogue.open',
  pauseOpened: 'ui.pause.opened',
  pauseClosed: 'ui.pause.closed',
  fountainInspected: 'interaction.fountain.inspected',
  crumbCourierAccepted: 'quest.crumb_courier.accepted',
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
      defaultVolume: 0.68,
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
      id: 'music_main_theme',
      kind: 'music',
      busId: 'music',
      sources: [{ path: 'music/main-theme.ogg', mimeType: 'audio/ogg' }],
      loop: true,
      volume: 0.72,
      fadeIn: 1.2,
      fadeOut: 1,
      caption: 'Main theme with jaunty accordion, brushed snare, and tiny heroic energy',
      tags: ['main-theme', 'city', 'quest-led'],
    },
    {
      id: 'ambience_rue_des_miettes',
      kind: 'ambience',
      busId: 'ambience',
      sources: [{ path: 'ambience/rue-des-miettes.ogg', mimeType: 'audio/ogg' }],
      loop: true,
      volume: 0.5,
      fadeIn: 0.8,
      fadeOut: 1.2,
      caption: 'Rue des Miettes ambience with terrace chatter, cups, scooters, and distant traffic',
      tags: ['zone', 'city', 'cafe-terrace'],
    },
    {
      id: 'ui_prompt_chirp',
      kind: 'ui',
      busId: 'ui',
      sources: [{ path: 'ui/prompt-chirp.ogg', mimeType: 'audio/ogg' }],
      volume: 0.42,
      caption: 'Soft prompt chirp when something can be inspected',
      tags: ['interaction', 'prompt'],
    },
    {
      id: 'ui_dialogue_pop',
      kind: 'ui',
      busId: 'ui',
      sources: [{ path: 'ui/dialogue-pop.ogg', mimeType: 'audio/ogg' }],
      volume: 0.36,
      caption: 'Small paper-pop when dialogue appears',
      tags: ['dialogue', 'ui'],
    },
    {
      id: 'ui_pause_toggle',
      kind: 'ui',
      busId: 'ui',
      sources: [{ path: 'ui/pause-toggle.ogg', mimeType: 'audio/ogg' }],
      volume: 0.34,
      caption: 'Muted menu tick for pause toggles',
      tags: ['pause', 'ui'],
    },
    {
      id: 'sfx_interaction_peck',
      kind: 'sfx',
      busId: 'sfx',
      sources: [{ path: 'sfx/interaction-peck.ogg', mimeType: 'audio/ogg' }],
      volume: 0.48,
      caption: 'Tiny confirming peck for direct interactions',
      tags: ['interaction'],
    },
    {
      id: 'sfx_chalk_pickup',
      kind: 'sfx',
      busId: 'sfx',
      sources: [{ path: 'sfx/chalk-pickup.ogg', mimeType: 'audio/ogg' }],
      volume: 0.75,
      caption: 'Dry chalk tap as the pigeon grabs the tag',
      tags: ['pickup', 'quest'],
    },
    {
      id: 'sfx_fountain_glint',
      kind: 'sfx',
      busId: 'sfx',
      sources: [{ path: 'sfx/fountain-glint.ogg', mimeType: 'audio/ogg' }],
      volume: 0.5,
      caption: 'Bright coin glint under fountain water',
      tags: ['flavor', 'interaction'],
    },
    {
      id: 'stinger_quest_accept',
      kind: 'stinger',
      busId: 'sfx',
      sources: [{ path: 'stingers/quest-accept.ogg', mimeType: 'audio/ogg' }],
      volume: 0.68,
      caption: 'Brief quest accepted lift',
      tags: ['quest', 'stinger'],
    },
    {
      id: 'stinger_quest_progress',
      kind: 'stinger',
      busId: 'sfx',
      sources: [{ path: 'stingers/quest-progress.ogg', mimeType: 'audio/ogg' }],
      volume: 0.72,
      caption: 'Short progress flourish for finding the objective',
      tags: ['quest', 'stinger'],
    },
    {
      id: 'stinger_quest_complete',
      kind: 'stinger',
      busId: 'sfx',
      sources: [{ path: 'stingers/quest-complete.ogg', mimeType: 'audio/ogg' }],
      volume: 0.85,
      caption: 'Quest complete flourish with proud cafe-table finale',
      tags: ['quest', 'completion', 'stinger'],
    },
  ],
  eventMappings: [
    {
      eventId: audioEventIds.zoneEnterRueDesMiettes,
      cueId: 'music_main_theme',
      priority: 10,
    },
    {
      eventId: audioEventIds.zoneEnterRueDesMiettes,
      cueId: 'ambience_rue_des_miettes',
      priority: 5,
    },
    {
      eventId: audioEventIds.interactionPrompt,
      cueId: 'ui_prompt_chirp',
    },
    {
      eventId: audioEventIds.interactionConfirm,
      cueId: 'sfx_interaction_peck',
    },
    {
      eventId: audioEventIds.dialogueOpen,
      cueId: 'ui_dialogue_pop',
    },
    {
      eventId: audioEventIds.pauseOpened,
      cueId: 'ui_pause_toggle',
    },
    {
      eventId: audioEventIds.pauseClosed,
      cueId: 'ui_pause_toggle',
    },
    {
      eventId: audioEventIds.fountainInspected,
      cueId: 'sfx_fountain_glint',
    },
    {
      eventId: audioEventIds.crumbCourierAccepted,
      cueId: 'stinger_quest_accept',
    },
    {
      eventId: audioEventIds.chalkTagCollected,
      cueId: 'sfx_chalk_pickup',
      priority: 10,
    },
    {
      eventId: audioEventIds.chalkTagCollected,
      cueId: 'stinger_quest_progress',
      priority: 5,
    },
    {
      eventId: audioEventIds.crumbCourierCompleted,
      cueId: 'stinger_quest_complete',
    },
  ],
} as const satisfies AudioThemeManifest;

export const defaultAudioTheme = loadAudioTheme(defaultAudioThemeManifest);
