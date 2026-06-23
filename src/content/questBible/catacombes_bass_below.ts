import type {
  ContentPackZone,
  DialogueLine,
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../contentPack';

const CATACOMBES_QUEST_ID = 'catacombes_bass_below';
const CATACOMBES_ZONE_ID = 'catacombes_service_tunnels';
const ECHO_ALCOVE_ID = 'prop_catacombes_echo_skull_alcove';
const CANDLE_LINE_ID = 'prop_catacombes_loose_candles';
const SIGNBOARD_ID = 'prop_catacombes_rotating_warning_sign';
const PERMIT_FRAGMENT_ID = 'item_bone_permit_fragment';
const MUNICIPAL_WORKER_ID = 'npc_catacombes_municipal_worker';
const BONE_PERMIT_REWARD_ID = 'reward_bone_permit_fragment';
const BONE_PERMIT_FLAG_ID = 'has_bone_permit_fragment';
const SCRAMBLED_ROUTES_FLAG_ID = 'official_routes_scrambled_revealed';

export const catacombesBassBelowSlice = {
  quest: {
    id: CATACOMBES_QUEST_ID,
    kind: 'generic',
    title: 'Bass Below',
    premise:
      'The Bois bass pattern ends beneath southern Paris, where warning signs move faster than truth and an ossuary shadow can reveal the clean-city route scam.',
    storyArcId: 'the_great_signal_mix_up',
    prerequisiteQuestIds: ['bois_de_vincennes_free_party'],
    initialStatus: 'locked',
    actors: {
      municipalWorker: MUNICIPAL_WORKER_ID,
      echoAlcove: ECHO_ALCOVE_ID,
      candleLine: CANDLE_LINE_ID,
      warningSign: SIGNBOARD_ID,
      permitFragment: PERMIT_FRAGMENT_ID,
    },
    statusObjectives: [
      {
        status: 'locked',
        text:
          'Recover the bass crumb map from Bois de Vincennes so the skull sticker grate starts pulsing.',
      },
      {
        status: 'available',
        text:
          'Follow the bass vibrations into the service tunnels beneath southern Paris.',
      },
      {
        status: 'echo_matched',
        text:
          'Set the loose candles so the skull plaque shadow points somewhere useful.',
      },
      {
        status: 'shadow_arrow_lit',
        text:
          'Rotate the warning signboards to open the quiet perch route.',
      },
      {
        status: 'passage_open',
        text:
          'Recover the bone permit fragment before the municipal paperwork reburies itself.',
      },
      {
        status: 'completed',
        text:
          'The fragment proves official routes were scrambled and points toward a Le Marais cafe receipt.',
      },
    ],
    objectives: [
      {
        id: 'match_echo_pattern',
        kind: 'interact',
        text:
          'Match the bass echo pattern from the skull alcove without stepping into loose gravel.',
        targetId: ECHO_ALCOVE_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'light_shadow_arrow',
        kind: 'interact',
        text:
          'Push the loose candles into a safe line so the wrong plaque casts the right arrow.',
        targetId: CANDLE_LINE_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'rotate_warning_signs',
        kind: 'interact',
        text:
          'Rotate the warning signboards until the municipal maze admits its own shortcut.',
        targetId: SIGNBOARD_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'collect_bone_permit_fragment',
        kind: 'collect',
        text:
          'Recover the bone permit fragment from the opened passage.',
        targetId: PERMIT_FRAGMENT_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
    ],
    transitions: [
      {
        id: 'unlock_after_bois_bass_map',
        eventType: 'unlock_catacombes_bass_below',
        fromStatus: 'locked',
        toStatus: 'available',
        conditions: [
          {
            type: 'reward_granted',
            questId: 'bois_de_vincennes_free_party',
            rewardId: 'reward_bass_crumb_map',
          },
        ],
        effects: [
          {
            type: 'set_objective_status',
            objectiveId: 'match_echo_pattern',
            status: 'active',
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'start-quest',
              id: CATACOMBES_QUEST_ID,
              params: {
                sourceQuestId: 'bois_de_vincennes_free_party',
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_catacombes_grate_bass_pulse',
            },
          },
        ],
      },
      {
        id: 'match_echo_pattern',
        eventType: 'match_echo_pattern',
        fromStatus: 'available',
        toStatus: 'echo_matched',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'match_echo_pattern',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'light_shadow_arrow',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'catacombes_echo_matched',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_catacombes_echo_answered',
            },
          },
        ],
      },
      {
        id: 'light_shadow_arrow',
        eventType: 'light_shadow_arrow',
        fromStatus: 'echo_matched',
        toStatus: 'shadow_arrow_lit',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'light_shadow_arrow',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'rotate_warning_signs',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'catacombes_shadow_arrow_lit',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_catacombes_shadow_arrow',
              params: {
                candleTargetId: CANDLE_LINE_ID,
                arrowSourceId: ECHO_ALCOVE_ID,
              },
            },
          },
        ],
      },
      {
        id: 'rotate_warning_signs',
        eventType: 'rotate_warning_signs',
        fromStatus: 'shadow_arrow_lit',
        toStatus: 'passage_open',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'rotate_warning_signs',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'collect_bone_permit_fragment',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'catacombes_quiet_passage_open',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_catacombes_warning_sign_shortcut',
              params: {
                signboardId: SIGNBOARD_ID,
                route: 'quiet_perch_route',
              },
            },
          },
        ],
      },
      {
        id: 'collect_bone_permit_fragment',
        eventType: 'collect_bone_permit_fragment',
        fromStatus: 'passage_open',
        toStatus: 'completed',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'collect_bone_permit_fragment',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_quest_flag',
            flagId: BONE_PERMIT_FLAG_ID,
            value: true,
          },
          {
            type: 'set_runtime_flag',
            flagId: SCRAMBLED_ROUTES_FLAG_ID,
            value: true,
          },
          {
            type: 'grant_reward',
            rewardId: BONE_PERMIT_REWARD_ID,
            payload: {
              worldFlagId: SCRAMBLED_ROUTES_FLAG_ID,
              itemFlagId: BONE_PERMIT_FLAG_ID,
              nextQuestId: 'cafe_marais_gallery_gaze',
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: BONE_PERMIT_FLAG_ID,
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
              id: SCRAMBLED_ROUTES_FLAG_ID,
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
              id: 'cue_catacombes_permit_fragment_found',
            },
          },
        ],
      },
    ],
    dialogue: {
      locked: {
        speakerId: MUNICIPAL_WORKER_ID,
        lines: [
          'No bass map, no tunnel. That is not law, but it is the closest sign I still trust.',
        ],
      },
      available: {
        speakerId: ECHO_ALCOVE_ID,
        lines: [
          'The alcove answers the Bois bass with a hollow knock, like memory learning to keep time.',
        ],
      },
      echo_matched: {
        speakerId: CANDLE_LINE_ID,
        lines: [
          'The plaque points wrong, but the shadow has better manners.',
        ],
      },
      shadow_arrow_lit: {
        speakerId: SIGNBOARD_ID,
        lines: [
          'Danger, detour, authorized personnel only. Rotate enough warnings and one of them becomes an invitation.',
        ],
      },
      passage_open: {
        speakerId: PERMIT_FRAGMENT_ID,
        lines: [
          'The fragment bears a clean-city stamp, a route correction, and a cafe receipt from Le Marais.',
        ],
      },
      completed: {
        speakerId: MUNICIPAL_WORKER_ID,
        lines: [
          'If the dead are infrastructure, little bird, maybe the living should stop filing them under shortcuts.',
        ],
      },
    },
    rewards: [
      {
        id: BONE_PERMIT_REWARD_ID,
        kind: 'item',
        name: 'Bone Permit Fragment',
        effectIds: [BONE_PERMIT_FLAG_ID, SCRAMBLED_ROUTES_FLAG_ID],
        params: {
          worldFlagId: SCRAMBLED_ROUTES_FLAG_ID,
          nextQuestId: 'cafe_marais_gallery_gaze',
        },
      },
    ],
  } satisfies GenericAuthoredQuestDefinition,
  zones: [
    {
      id: CATACOMBES_ZONE_ID,
      title: 'Catacombes Service Tunnels',
      kind: 'interior',
      size: {
        width: 1360,
        height: 880,
      },
      spawnPoints: [
        {
          id: 'from_bois_grate',
          position: { x: 142, y: 704, z: 0 },
          facing: 'east',
        },
        {
          id: 'toward_marais_receipt',
          position: { x: 1192, y: 226, z: 0 },
          facing: 'west',
        },
      ],
      exits: [
        {
          id: 'to_bois_grate',
          label: 'Skull sticker ladder',
          position: { x: 112, y: 704 },
          radius: 78,
          targetZoneId: 'bois_vincennes_night_clearing',
          targetSpawnPointId: 'from_catacombes_grate',
        },
        {
          id: 'to_marais_receipt_tunnel',
          label: 'Marais receipt tunnel',
          position: { x: 1216, y: 226 },
          radius: 82,
          targetZoneId: 'zone_marais_gallery_terrasse',
          targetSpawnPointId: 'marais_gallery_arrival',
        },
      ],
      blockers: [
        {
          id: 'catacombes_north_wall',
          x: 0,
          y: 0,
          width: 1360,
          height: 70,
          color: 0x211f24,
          depthY: 70,
        },
        {
          id: 'catacombes_south_wall',
          x: 0,
          y: 814,
          width: 1360,
          height: 66,
          color: 0x211f24,
          depthY: 880,
        },
        {
          id: 'catacombes_west_wall',
          x: 0,
          y: 0,
          width: 58,
          height: 880,
          color: 0x211f24,
          depthY: 880,
        },
        {
          id: 'catacombes_east_wall',
          x: 1304,
          y: 0,
          width: 56,
          height: 880,
          color: 0x211f24,
          depthY: 880,
        },
        {
          id: 'catacombes_bone_wall_left',
          label: 'Ossuary Wall',
          x: 346,
          y: 166,
          width: 114,
          height: 402,
          color: 0xbcb4a0,
          strokeColor: 0x5d584f,
          depthY: 568,
        },
        {
          id: 'catacombes_bone_wall_right',
          label: 'Ossuary Wall',
          x: 902,
          y: 244,
          width: 128,
          height: 374,
          color: 0xbcb4a0,
          strokeColor: 0x5d584f,
          depthY: 618,
        },
        {
          id: 'catacombes_gravel_pile',
          label: 'Loose Gravel',
          x: 584,
          y: 612,
          width: 206,
          height: 76,
          color: 0x58545a,
          strokeColor: 0x2e2d33,
          depthY: 688,
        },
      ],
      decorativeRects: [
        {
          id: 'catacombes_floor',
          x: 58,
          y: 70,
          width: 1246,
          height: 744,
          color: 0x3c3940,
          depthY: 1,
        },
        {
          id: 'catacombes_main_tunnel',
          x: 108,
          y: 668,
          width: 1050,
          height: 76,
          color: 0x514d55,
          strokeColor: 0x28272d,
          depthY: 744,
        },
        {
          id: 'catacombes_side_passage',
          x: 744,
          y: 188,
          width: 88,
          height: 556,
          color: 0x514d55,
          strokeColor: 0x28272d,
          depthY: 744,
        },
        {
          id: 'catacombes_candle_glow',
          x: 526,
          y: 380,
          width: 286,
          height: 82,
          color: 0xd7b45f,
          strokeColor: 0x7f683a,
          depthY: 462,
        },
        {
          id: 'catacombes_wrong_arrow_shadow',
          label: 'Shadow Arrow',
          x: 736,
          y: 336,
          width: 178,
          height: 42,
          color: 0x17161b,
          depthY: 378,
        },
        {
          id: 'catacombes_clean_city_stamp',
          label: 'Clean-City Stamp',
          x: 1100,
          y: 224,
          width: 124,
          height: 54,
          color: 0xd8d2ba,
          strokeColor: 0x4c4a43,
          depthY: 278,
        },
      ],
    },
  ] satisfies readonly ContentPackZone[],
  interactables: [
    {
      id: MUNICIPAL_WORKER_ID,
      kind: 'npc',
      name: 'Gilles Lampe',
      zoneId: CATACOMBES_ZONE_ID,
      position: { x: 420, y: 650 },
      radius: 72,
      promptByStatus: {
        default: 'ask why the signs keep moving',
        locked: 'request tunnel access',
        available: 'ask about the echo route',
        echo_matched: 'ask about safe candle lines',
        shadow_arrow_lit: 'ask about official warnings',
        passage_open: 'ask about the fragment',
        completed: 'share posture notes with the skull rows',
      },
      dialogueByStatus: {
        default: 'catacombesWorkerAvailable',
        locked: 'catacombesWorkerLocked',
        available: 'catacombesWorkerAvailable',
        echo_matched: 'catacombesWorkerEchoMatched',
        shadow_arrow_lit: 'catacombesWorkerShadowLit',
        passage_open: 'catacombesWorkerPassageOpen',
        completed: 'catacombesWorkerCompleted',
      },
    },
    {
      id: ECHO_ALCOVE_ID,
      kind: 'flavor',
      name: 'Echo Skull Alcove',
      zoneId: CATACOMBES_ZONE_ID,
      position: { x: 660, y: 354 },
      radius: 66,
      promptByStatus: {
        default: 'listen to the skull alcove',
        locked: 'hear a sealed echo',
        available: 'match echo pattern',
        echo_matched: 'listen to the answered echo',
        shadow_arrow_lit: 'compare echo and shadow',
        passage_open: 'thank the posture judges',
        completed: 'hear the quiet route',
      },
      dialogueByStatus: {
        default: 'catacombesEchoLocked',
        locked: 'catacombesEchoLocked',
        available: 'catacombesEchoMatch',
        echo_matched: 'catacombesEchoMatched',
        shadow_arrow_lit: 'catacombesEchoShadowLit',
        passage_open: 'catacombesEchoPassageOpen',
        completed: 'catacombesEchoCompleted',
      },
    },
    {
      id: CANDLE_LINE_ID,
      kind: 'flavor',
      name: 'Loose Candle Line',
      zoneId: CATACOMBES_ZONE_ID,
      position: { x: 594, y: 438 },
      radius: 60,
      promptByStatus: {
        default: 'inspect loose candles',
        available: 'wait for the echo answer',
        echo_matched: 'light shadow arrow',
        shadow_arrow_lit: 'guard the useful shadow',
        passage_open: 'admire safe sightlines',
        completed: 'snuff nothing important',
      },
      dialogueByStatus: {
        default: 'catacombesCandlesBeforeEcho',
        available: 'catacombesCandlesBeforeEcho',
        echo_matched: 'catacombesCandlesLight',
        shadow_arrow_lit: 'catacombesCandlesLit',
        passage_open: 'catacombesCandlesPassageOpen',
        completed: 'catacombesCandlesCompleted',
      },
    },
    {
      id: SIGNBOARD_ID,
      kind: 'flavor',
      name: 'Rotating Warning Sign',
      zoneId: CATACOMBES_ZONE_ID,
      position: { x: 864, y: 558 },
      radius: 64,
      promptByStatus: {
        default: 'read contradictory warnings',
        echo_matched: 'wait for the shadow arrow',
        shadow_arrow_lit: 'rotate warning signs',
        passage_open: 'inspect opened perch route',
        completed: 'file a complaint with nobody',
      },
      dialogueByStatus: {
        default: 'catacombesSignsDormant',
        echo_matched: 'catacombesSignsNeedShadow',
        shadow_arrow_lit: 'catacombesSignsRotate',
        passage_open: 'catacombesSignsPassageOpen',
        completed: 'catacombesSignsCompleted',
      },
    },
    {
      id: PERMIT_FRAGMENT_ID,
      kind: 'pickup',
      name: 'Bone Permit Fragment',
      zoneId: CATACOMBES_ZONE_ID,
      position: { x: 1112, y: 294 },
      radius: 56,
      promptByStatus: {
        default: 'inspect buried paperwork',
        shadow_arrow_lit: 'find the quiet passage',
        passage_open: 'collect bone permit fragment',
        completed: 'read the Le Marais receipt',
      },
      dialogueByStatus: {
        default: 'catacombesPermitHidden',
        shadow_arrow_lit: 'catacombesPermitStillHidden',
        passage_open: 'catacombesPermitCollect',
        completed: 'catacombesPermitCompleted',
      },
    },
  ] satisfies readonly StreetInteractable[],
  ambientActors: [
    {
      id: 'ambient_catacombes_tunnel_rat',
      zoneId: CATACOMBES_ZONE_ID,
      position: {
        x: 584,
        y: 688,
      },
      animationId: 'walk',
      depthY: 688,
    },
  ],
  dialogue: {
    catacombesWorkerLocked: [
      {
        speaker: 'Gilles Lampe',
        text:
          'No bass map, no tunnel. I rearrange signs professionally, not magically.',
      },
    ],
    catacombesWorkerAvailable: [
      {
        speaker: 'Gilles Lampe',
        text:
          'If a plaque points wrong, trust the echo. If the echo points wrong, trust lunch. I have no better system.',
      },
    ],
    catacombesWorkerEchoMatched: [
      {
        speaker: 'Gilles Lampe',
        text:
          'The skulls answered you. That is either history or excellent acoustics.',
      },
    ],
    catacombesWorkerShadowLit: [
      {
        speaker: 'Gilles Lampe',
        text:
          'Official warning signs are never wrong. They are just sometimes rotated away from being useful.',
      },
    ],
    catacombesWorkerPassageOpen: [
      {
        speaker: 'Gilles Lampe',
        text:
          'That fragment was not lost. It was stored in the ancient Parisian category called inconvenient.',
      },
    ],
    catacombesWorkerCompleted: [
      {
        speaker: 'Gilles Lampe',
        text:
          'The cafe receipt says Le Marais. Even underground, paperwork wants a terrasse.',
      },
    ],
    catacombesEchoLocked: [
      {
        speaker: 'Echo Skull Alcove',
        text:
          'The alcove gives back a dull knock. Without the Bois rhythm, it is only stone judging your posture.',
      },
    ],
    catacombesEchoMatch: [
      {
        speaker: 'Narrator',
        text:
          'You tap the bass pattern with tiny feet. The alcove answers from somewhere that used to be someone.',
      },
    ],
    catacombesEchoMatched: [
      {
        speaker: 'Echo Skull Alcove',
        text:
          'A wrong-way plaque rattles. Its shadow waits for candlelight.',
      },
    ],
    catacombesEchoShadowLit: [
      {
        speaker: 'Echo Skull Alcove',
        text:
          'The skull rows keep their opinion of your posture private, which is merciful.',
      },
    ],
    catacombesEchoPassageOpen: [
      {
        speaker: 'Echo Skull Alcove',
        text:
          'The opened passage carries a dry paper smell and a very official lie.',
      },
    ],
    catacombesEchoCompleted: [
      {
        speaker: 'Echo Skull Alcove',
        text:
          'The echo fades into the tunnel, leaving only the route correction behind.',
      },
    ],
    catacombesCandlesBeforeEcho: [
      {
        speaker: 'Loose Candle Line',
        text:
          'The candles wobble in a heap. Lighting them now would make a dramatic mess, not a clue.',
      },
    ],
    catacombesCandlesLight: [
      {
        speaker: 'Narrator',
        text:
          'You nudge three candles into line. The wrong plaque throws the right arrow across the floor.',
      },
    ],
    catacombesCandlesLit: [
      {
        speaker: 'Loose Candle Line',
        text:
          'The shadow arrow points past the warning signs, which seem offended by evidence.',
      },
    ],
    catacombesCandlesPassageOpen: [
      {
        speaker: 'Loose Candle Line',
        text:
          'The candles hold the path in warm light, careful not to become a lecture about death.',
      },
    ],
    catacombesCandlesCompleted: [
      {
        speaker: 'Loose Candle Line',
        text:
          'The light has done its work. Memory, like wax, is mostly maintenance.',
      },
    ],
    catacombesSignsDormant: [
      {
        speaker: 'Rotating Warning Sign',
        text:
          'Three arrows disagree with each other in the confident tone of administration.',
      },
    ],
    catacombesSignsNeedShadow: [
      {
        speaker: 'Rotating Warning Sign',
        text:
          'The signs refuse to rotate for mere echoes. They demand visible paperwork from a shadow.',
      },
    ],
    catacombesSignsRotate: [
      {
        speaker: 'Narrator',
        text:
          'You peck the sign hinge. Danger becomes detour, detour becomes exit, and exit becomes suspiciously useful.',
      },
    ],
    catacombesSignsPassageOpen: [
      {
        speaker: 'Rotating Warning Sign',
        text:
          'The quiet perch route is open. The sign insists this was always its plan.',
      },
    ],
    catacombesSignsCompleted: [
      {
        speaker: 'Rotating Warning Sign',
        text:
          'Authorized personnel now includes one pigeon with excellent procedural timing.',
      },
    ],
    catacombesPermitHidden: [
      {
        speaker: 'Bone Permit Fragment',
        text:
          'A corner of stamped paper peeks from the sealed passage, pretending not to be evidence.',
      },
    ],
    catacombesPermitStillHidden: [
      {
        speaker: 'Bone Permit Fragment',
        text:
          'The fragment waits beyond the signs. The route is close enough to smell like dust and ink.',
      },
    ],
    catacombesPermitCollect: [
      {
        speaker: 'Narrator',
        text:
          'You pull the fragment free. The clean-city stamp marks deliberate route scrambling below Paris.',
      },
    ],
    catacombesPermitCompleted: [
      {
        speaker: 'Bone Permit Fragment',
        text:
          'On the back: a Le Marais cafe receipt, espresso stain, and the next official lie.',
      },
    ],
  } satisfies Record<string, readonly DialogueLine[]>,
};
