import type {
  ContentPackZone,
  DialogueLine,
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../contentPack';

const BOIS_QUEST_ID = 'bois_de_vincennes_free_party';
const BOIS_ZONE_ID = 'bois_vincennes_night_clearing';
const BASS_SPEAKER_ID = 'prop_bois_wobbling_bass_speaker';
const LOOSE_CABLE_ID = 'prop_bois_loose_audio_cable';
const FLOUR_MARKS_ID = 'prop_bois_spilled_flour_marks';
const DUB_MC_ID = 'npc_bois_dub_mc';
const BASS_MAP_REWARD_ID = 'reward_bass_crumb_map';
const BASS_MAP_FLAG_ID = 'has_bass_crumb_map';
const UNDERGROUND_PULSE_FLAG_ID = 'night_underground_entrances_pulse';

export const boisDeVincennesFreePartySlice = {
  quest: {
    id: BOIS_QUEST_ID,
    kind: 'generic',
    title: 'Bass in the Leaves',
    premise:
      'A hidden Bois de Vincennes free party turns cables, boots, crates, and dub etiquette into a night maze where bass vibrations can reveal a buried route map.',
    storyArcId: 'the_great_signal_mix_up',
    prerequisiteQuestIds: ['crumb_courier'],
    initialStatus: 'locked',
    actors: {
      dubMc: DUB_MC_ID,
      bassSpeaker: BASS_SPEAKER_ID,
      looseCable: LOOSE_CABLE_ID,
      flourMarks: FLOUR_MARKS_ID,
    },
    statusObjectives: [
      {
        status: 'locked',
        text:
          'Complete Crumb Courier so the night crowd accepts your delivery credentials.',
      },
      {
        status: 'available',
        text:
          'Find the free party clearing and listen for the bass route hidden under the lake path.',
      },
      {
        status: 'speaker_aligned',
        text:
          'Tug the loose audio cable so the bass speaker stops wobbling off the clue.',
      },
      {
        status: 'flour_marked',
        text:
          'Read the spilled flour marks while the crowd follows the same beat.',
      },
      {
        status: 'completed',
        text:
          'The bass crumb map is yours, and night entrances now pulse toward the underground.',
      },
    ],
    objectives: [
      {
        id: 'align_bass_speaker',
        kind: 'interact',
        text:
          'Redirect the wobbling bass speaker so its vibration crosses the flour spill.',
        targetId: BASS_SPEAKER_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'tug_loose_audio_cable',
        kind: 'interact',
        text:
          'Tug the loose audio cable without becoming part of the sound system.',
        targetId: LOOSE_CABLE_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'collect_bass_crumb_map',
        kind: 'collect',
        text:
          'Collect the bass crumb map from the flour markings before the dancers redraw it with shoes.',
        targetId: FLOUR_MARKS_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
    ],
    transitions: [
      {
        id: 'unlock_after_crumb_courier',
        eventType: 'unlock_bois_free_party',
        fromStatus: 'locked',
        toStatus: 'available',
        conditions: [
          {
            type: 'reward_granted',
            questId: 'crumb_courier',
            rewardId: 'reward_tiny_beret',
          },
        ],
        effects: [
          {
            type: 'set_objective_status',
            objectiveId: 'align_bass_speaker',
            status: 'active',
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'start-quest',
              id: BOIS_QUEST_ID,
              params: {
                sourceQuestId: 'crumb_courier',
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_bois_bass_heard_from_park_gate',
            },
          },
        ],
      },
      {
        id: 'align_bass_speaker',
        eventType: 'redirect_bass_speaker',
        fromStatus: 'available',
        toStatus: 'speaker_aligned',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'align_bass_speaker',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'tug_loose_audio_cable',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'bass_speaker_aligned',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_bois_speaker_finds_flour',
            },
          },
        ],
      },
      {
        id: 'tug_loose_audio_cable',
        eventType: 'tug_party_cable',
        fromStatus: 'speaker_aligned',
        toStatus: 'flour_marked',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'tug_loose_audio_cable',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'collect_bass_crumb_map',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'flour_vibrations_revealed',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_bois_flour_breadcrumb_pattern',
              params: {
                sourceSpeakerId: BASS_SPEAKER_ID,
                clueTargetId: FLOUR_MARKS_ID,
              },
            },
          },
        ],
      },
      {
        id: 'collect_bass_crumb_map',
        eventType: 'collect_bass_crumb_map',
        fromStatus: 'flour_marked',
        toStatus: 'completed',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'collect_bass_crumb_map',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_quest_flag',
            flagId: BASS_MAP_FLAG_ID,
            value: true,
          },
          {
            type: 'set_runtime_flag',
            flagId: UNDERGROUND_PULSE_FLAG_ID,
            value: true,
          },
          {
            type: 'grant_reward',
            rewardId: BASS_MAP_REWARD_ID,
            payload: {
              worldFlagId: UNDERGROUND_PULSE_FLAG_ID,
              itemFlagId: BASS_MAP_FLAG_ID,
              nextQuestId: 'catacombes_bass_below',
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: BASS_MAP_FLAG_ID,
              params: {
                scope: 'quest',
                value: true,
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: UNDERGROUND_PULSE_FLAG_ID,
              params: {
                scope: 'world',
                value: true,
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_bois_bass_crumb_map_revealed',
            },
          },
        ],
      },
    ],
    dialogue: {
      locked: {
        speakerId: DUB_MC_ID,
        lines: [
          'The night list is strict, tiny courier. Bring proof that you can deliver more than opinions.',
        ],
      },
      available: {
        speakerId: DUB_MC_ID,
        lines: [
          'The city has two hearts: one above ground for tourists, one below ground for people who know where to knock.',
        ],
      },
      speaker_aligned: {
        speakerId: LOOSE_CABLE_ID,
        lines: [
          'The cable hums like a queue with no bouncer. One gentle tug could make everyone free in exactly the same rhythm.',
        ],
      },
      flour_marked: {
        speakerId: FLOUR_MARKS_ID,
        lines: [
          'The flour jumps into dots and dashes. Freedom, apparently, can be very well synchronized.',
        ],
      },
      completed: {
        speakerId: DUB_MC_ID,
        lines: [
          'Follow the skull sticker, wing diplomat. The bass knows a door that daylight pretends not to see.',
        ],
      },
    },
    rewards: [
      {
        id: BASS_MAP_REWARD_ID,
        kind: 'item',
        name: 'Bass Crumb Map',
        effectIds: [BASS_MAP_FLAG_ID, UNDERGROUND_PULSE_FLAG_ID],
        params: {
          worldFlagId: UNDERGROUND_PULSE_FLAG_ID,
          nextQuestId: 'catacombes_bass_below',
        },
      },
    ],
  } satisfies GenericAuthoredQuestDefinition,
  zones: [
    {
      id: BOIS_ZONE_ID,
      title: 'Bois de Vincennes Night Clearing',
      kind: 'nature',
      size: {
        width: 1480,
        height: 940,
      },
      spawnPoints: [
        {
          id: 'from_park_service_path',
          position: { x: 156, y: 742, z: 0 },
          facing: 'east',
        },
        {
          id: 'from_catacombes_grate',
          position: { x: 1266, y: 248, z: 0 },
          facing: 'west',
        },
      ],
      exits: [
        {
          id: 'to_catacombes_grate',
          label: 'Skull sticker grate',
          position: { x: 1298, y: 230 },
          radius: 78,
          targetZoneId: 'catacombes_service_tunnels',
          targetSpawnPointId: 'from_bois_grate',
        },
      ],
      blockers: [
        {
          id: 'bois_north_tree_line',
          x: 0,
          y: 0,
          width: 1480,
          height: 72,
          color: 0x17281f,
          depthY: 72,
        },
        {
          id: 'bois_south_tree_line',
          x: 0,
          y: 872,
          width: 1480,
          height: 68,
          color: 0x17281f,
          depthY: 940,
        },
        {
          id: 'bois_west_tree_line',
          x: 0,
          y: 0,
          width: 60,
          height: 940,
          color: 0x17281f,
          depthY: 940,
        },
        {
          id: 'bois_east_service_fence',
          x: 1424,
          y: 0,
          width: 56,
          height: 940,
          color: 0x2c2f38,
          depthY: 940,
        },
        {
          id: 'bois_speaker_stack_blocker',
          label: 'Speaker Stack',
          x: 846,
          y: 302,
          width: 152,
          height: 116,
          color: 0x20222b,
          strokeColor: 0x596070,
          depthY: 418,
        },
        {
          id: 'bois_battery_crates',
          label: 'Borrowed Batteries',
          x: 618,
          y: 548,
          width: 184,
          height: 92,
          color: 0x596070,
          strokeColor: 0x242834,
          depthY: 640,
        },
        {
          id: 'bois_dog_blanket',
          label: 'Sleeping Dog Blanket',
          x: 376,
          y: 356,
          width: 142,
          height: 82,
          color: 0x8f5140,
          strokeColor: 0x3b2a2d,
          depthY: 438,
        },
      ],
      decorativeRects: [
        {
          id: 'bois_night_grass',
          x: 60,
          y: 72,
          width: 1364,
          height: 800,
          color: 0x2f6b43,
          depthY: 1,
        },
        {
          id: 'bois_lake_glint',
          x: 982,
          y: 650,
          width: 332,
          height: 94,
          color: 0x3b7890,
          strokeColor: 0x143442,
          depthY: 744,
        },
        {
          id: 'bois_service_path',
          x: 84,
          y: 696,
          width: 1230,
          height: 74,
          color: 0x887b62,
          strokeColor: 0x4d463b,
          depthY: 770,
        },
        {
          id: 'bois_dance_floor_patch',
          x: 402,
          y: 254,
          width: 538,
          height: 252,
          color: 0x3b3f50,
          strokeColor: 0x6f768a,
          depthY: 506,
        },
        {
          id: 'bois_flour_spill',
          label: 'Flour Marks',
          x: 730,
          y: 442,
          width: 214,
          height: 44,
          color: 0xe8e2c2,
          strokeColor: 0xa69b75,
          depthY: 486,
        },
        {
          id: 'bois_skull_sticker_grate',
          label: 'Tiny Skull Sticker',
          x: 1254,
          y: 192,
          width: 90,
          height: 58,
          color: 0x252a31,
          strokeColor: 0xd8d2ba,
          depthY: 250,
        },
      ],
    },
  ] satisfies readonly ContentPackZone[],
  interactables: [
    {
      id: DUB_MC_ID,
      kind: 'npc',
      name: 'MC Roucoule',
      zoneId: BOIS_ZONE_ID,
      position: { x: 566, y: 316 },
      radius: 74,
      promptByStatus: {
        default: 'ask about the hidden bass route',
        locked: 'request night-list judgment',
        available: 'ask how to read the bass',
        speaker_aligned: 'ask about the cable hum',
        flour_marked: 'ask where the pattern ends',
        completed: 'trade wing-bob etiquette',
      },
      dialogueByStatus: {
        default: 'boisMcAvailable',
        locked: 'boisMcLocked',
        available: 'boisMcAvailable',
        speaker_aligned: 'boisMcSpeakerAligned',
        flour_marked: 'boisMcFlourMarked',
        completed: 'boisMcCompleted',
      },
    },
    {
      id: BASS_SPEAKER_ID,
      kind: 'flavor',
      name: 'Wobbling Bass Speaker',
      zoneId: BOIS_ZONE_ID,
      position: { x: 838, y: 432 },
      radius: 68,
      promptByStatus: {
        default: 'inspect wobbling bass speaker',
        locked: 'listen from outside the crowd',
        available: 'redirect bass speaker',
        speaker_aligned: 'feel the aligned bass',
        flour_marked: 'guard the speaker angle',
        completed: 'remember the first beat',
      },
      dialogueByStatus: {
        default: 'boisSpeakerLocked',
        locked: 'boisSpeakerLocked',
        available: 'boisSpeakerRedirect',
        speaker_aligned: 'boisSpeakerAligned',
        flour_marked: 'boisSpeakerFlourMarked',
        completed: 'boisSpeakerCompleted',
      },
    },
    {
      id: LOOSE_CABLE_ID,
      kind: 'flavor',
      name: 'Loose Audio Cable',
      zoneId: BOIS_ZONE_ID,
      position: { x: 680, y: 510 },
      radius: 62,
      promptByStatus: {
        default: 'inspect forbidden spaghetti',
        available: 'avoid the cable etiquette',
        speaker_aligned: 'tug loose audio cable',
        flour_marked: 'check the tightened cable',
        completed: 'respect the cable union',
      },
      dialogueByStatus: {
        default: 'boisCableBeforeSpeaker',
        available: 'boisCableBeforeSpeaker',
        speaker_aligned: 'boisCableTug',
        flour_marked: 'boisCableTightened',
        completed: 'boisCableCompleted',
      },
    },
    {
      id: FLOUR_MARKS_ID,
      kind: 'pickup',
      name: 'Bass Crumb Map',
      zoneId: BOIS_ZONE_ID,
      position: { x: 876, y: 492 },
      radius: 58,
      promptByStatus: {
        default: 'inspect spilled flour',
        available: 'watch unreadable flour',
        speaker_aligned: 'wait for the cable beat',
        flour_marked: 'collect bass crumb map',
        completed: 'trace the vanished map',
      },
      dialogueByStatus: {
        default: 'boisFlourDormant',
        available: 'boisFlourDormant',
        speaker_aligned: 'boisFlourNeedsCable',
        flour_marked: 'boisFlourMapReady',
        completed: 'boisFlourCompleted',
      },
    },
  ] satisfies readonly StreetInteractable[],
  ambientActors: [
    {
      id: 'ambient_bois_night_hare',
      zoneId: BOIS_ZONE_ID,
      position: {
        x: 536,
        y: 706,
      },
      animationId: 'walk',
      depthY: 706,
    },
  ],
  dialogue: {
    boisMcLocked: [
      {
        speaker: 'MC Roucoule',
        text:
          'Guest list says: one stamped courier, one wing-bob, zero speeches about freedom until the bass starts.',
      },
    ],
    boisMcAvailable: [
      {
        speaker: 'MC Roucoule',
        text:
          'The city has two hearts: one above ground for tourists, one below ground for people who know where to knock.',
      },
    ],
    boisMcSpeakerAligned: [
      {
        speaker: 'MC Roucoule',
        text:
          'Good angle. Now make the cable behave. Freedom loves improvisation but hates loose signal.',
      },
    ],
    boisMcFlourMarked: [
      {
        speaker: 'MC Roucoule',
        text:
          'See? Everyone follows the same beat, and somehow the map appears. Very suspicious liberty.',
      },
    ],
    boisMcCompleted: [
      {
        speaker: 'MC Roucoule',
        text:
          'Skull sticker by the grate. Knock with your feet, not your doubts.',
      },
    ],
    boisSpeakerLocked: [
      {
        speaker: 'Wobbling Bass Speaker',
        text:
          'The speaker thumps into the wrong patch of grass. The flour remains philosophically unimpressed.',
      },
    ],
    boisSpeakerRedirect: [
      {
        speaker: 'Narrator',
        text:
          'You shove the speaker with your shoulder. The crowd mistakes it for advanced dub engineering.',
      },
    ],
    boisSpeakerAligned: [
      {
        speaker: 'Wobbling Bass Speaker',
        text:
          'The bass crosses the flour spill in tidy waves. One cable still jitters like a nervous worm.',
      },
    ],
    boisSpeakerFlourMarked: [
      {
        speaker: 'Wobbling Bass Speaker',
        text:
          'The speaker holds the angle. The night clearing briefly becomes a compass.',
      },
    ],
    boisSpeakerCompleted: [
      {
        speaker: 'Wobbling Bass Speaker',
        text:
          'The last bass pulse points toward the skull sticker grate.',
      },
    ],
    boisCableBeforeSpeaker: [
      {
        speaker: 'Loose Audio Cable',
        text:
          'The cable coils across the path, socially important and physically unreasonable.',
      },
    ],
    boisCableTug: [
      {
        speaker: 'Narrator',
        text:
          'You tug once. The sound tightens, the flour jumps, and three dancers salute your mixing credentials.',
      },
    ],
    boisCableTightened: [
      {
        speaker: 'Loose Audio Cable',
        text:
          'The cable now hums in a straight line, which is rare for nightlife and bureaucracy.',
      },
    ],
    boisCableCompleted: [
      {
        speaker: 'Loose Audio Cable',
        text:
          'The cable rests. Its contribution to liberty will be exaggerated later.',
      },
    ],
    boisFlourDormant: [
      {
        speaker: 'Spilled Flour',
        text:
          'The flour lies in pale dust, waiting for bass or a very confident pastry.',
      },
    ],
    boisFlourNeedsCable: [
      {
        speaker: 'Spilled Flour',
        text:
          'The dots almost form a route, then collapse when the cable coughs.',
      },
    ],
    boisFlourMapReady: [
      {
        speaker: 'Narrator',
        text:
          'The flour trembles into a crumb map: lake path, service grate, tiny skull sticker.',
      },
    ],
    boisFlourCompleted: [
      {
        speaker: 'Bass Crumb Map',
        text:
          'The map smells like flour, batteries, and a door the city forgot to mention.',
      },
    ],
  } satisfies Record<string, readonly DialogueLine[]>,
};
