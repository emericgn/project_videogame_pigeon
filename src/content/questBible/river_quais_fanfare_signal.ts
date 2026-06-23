import type {
  ContentPackZone,
  DialogueLine,
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../contentPack';

const RIVER_QUAIS_QUEST_ID = 'river_quais_fanfare_signal';
const CAFE_MARAIS_QUEST_ID = 'cafe_marais_gallery_gaze';
const CAFE_MARAIS_REWARD_ID = 'reward_red_invitation_ribbon';
const RIVER_QUAIS_ZONE_ID = 'zone_quais_fanfare_bouquinistes';
const FANFARE_DRUMMER_ID = 'npc_quais_fanfare_drummer';
const TRUMPET_PLAYER_ID = 'npc_quais_trumpet_player';
const BOOK_CRATE_SCORE_ID = 'item_score_page_book_crate';
const MOORING_ROPE_SCORE_ID = 'item_score_page_mooring_rope';
const CYCLIST_LANE_SCORE_ID = 'item_score_page_cyclist_lane';
const HORN_TIMING_MARK_ID = 'prop_bateau_mouche_horn_mark';
const FANFARE_SIGNAL_REWARD_ID = 'reward_fanfare_public_signal';
const FANFARE_SIGNAL_FLAG_ID = 'quais_fanfare_signal_played';

export const riverQuaisFanfareSignalSlice = {
  quest: {
    id: RIVER_QUAIS_QUEST_ID,
    kind: 'generic',
    title: 'Fanfare Signal',
    premise:
      'The red invitation ribbon points to a soggy fanfare score on les quais de Seine, where a scattered brass band needs a pigeon-sized conductor before the boat horn swallows the protest melody.',
    storyArcId: 'the_great_signal_mix_up',
    prerequisiteQuestIds: [CAFE_MARAIS_QUEST_ID],
    initialStatus: 'locked',
    actors: {
      drummer: FANFARE_DRUMMER_ID,
      trumpetPlayer: TRUMPET_PLAYER_ID,
      bookCrateScore: BOOK_CRATE_SCORE_ID,
      mooringRopeScore: MOORING_ROPE_SCORE_ID,
      cyclistLaneScore: CYCLIST_LANE_SCORE_ID,
      hornTimingMark: HORN_TIMING_MARK_ID,
    },
    statusObjectives: [
      {
        status: 'locked',
        text:
          'Recover the red invitation ribbon so the river-line mark can lead you to the fanfare.',
      },
      {
        status: 'available',
        text:
          'Peck loose the scattered score pages before the Seine wind edits the melody.',
      },
      {
        status: 'pages_gathered',
        text:
          'Read the drummer\'s short-short-long crate rhythm and match it to the boat horn delay.',
      },
      {
        status: 'rhythm_cued',
        text:
          'Cue the trumpet player so the fanfare signal carries past the bridge.',
      },
      {
        status: 'completed',
        text:
          'The public signal is clear, and the riverside has joined the anti-decree route.',
      },
    ],
    objectives: [
      {
        id: 'unlock_quais_fanfare_signal',
        kind: 'custom',
        text:
          'Use the ribbon\'s river-line mark to identify the fanfare score drifting near the bouquinistes.',
        targetId: FANFARE_DRUMMER_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'gather_scattered_score_pages',
        kind: 'collect',
        text:
          'Recover score pages from the book crate, mooring rope, and cyclist lane.',
        targetId: BOOK_CRATE_SCORE_ID,
        initialStatus: 'inactive',
        targetCount: 3,
      },
      {
        id: 'mark_bateau_horn_timing',
        kind: 'interact',
        text:
          'Tap the short-short-long timing mark when the bateau-mouche horn echoes under the bridge.',
        targetId: HORN_TIMING_MARK_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'cue_public_fanfare_signal',
        kind: 'interact',
        text:
          'Cue the trumpet player in rhythm so the band turns a private clue into a public signal.',
        targetId: TRUMPET_PLAYER_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
    ],
    transitions: [
      {
        id: 'unlock_after_marais_ribbon',
        eventType: 'unlock_quais_fanfare',
        fromStatus: 'locked',
        toStatus: 'available',
        conditions: [
          {
            type: 'reward_granted',
            questId: CAFE_MARAIS_QUEST_ID,
            rewardId: CAFE_MARAIS_REWARD_ID,
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'unlock_quais_fanfare_signal',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'gather_scattered_score_pages',
            status: 'active',
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'start-quest',
              id: RIVER_QUAIS_QUEST_ID,
              params: {
                sourceQuestId: CAFE_MARAIS_QUEST_ID,
                sourceRewardId: CAFE_MARAIS_REWARD_ID,
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_quais_fanfare_unlocked',
            },
          },
        ],
      },
      {
        id: 'collect_book_crate_score_page',
        eventType: 'collect_book_crate_score',
        fromStatus: 'available',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'gather_scattered_score_pages',
            amount: 1,
            targetCount: 3,
            completeWhenTargetReached: false,
          },
          {
            type: 'set_quest_flag',
            flagId: BOOK_CRATE_SCORE_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_quais_score_page_crate',
            },
          },
        ],
      },
      {
        id: 'collect_mooring_rope_score_page',
        eventType: 'collect_mooring_rope_score',
        fromStatus: 'available',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'gather_scattered_score_pages',
            amount: 1,
            targetCount: 3,
            completeWhenTargetReached: false,
          },
          {
            type: 'set_quest_flag',
            flagId: MOORING_ROPE_SCORE_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_quais_mooring_rope_page_freed',
              params: {
                ropeId: MOORING_ROPE_SCORE_ID,
              },
            },
          },
        ],
      },
      {
        id: 'collect_cyclist_lane_score_page',
        eventType: 'collect_cyclist_lane_score',
        fromStatus: 'available',
        toStatus: 'pages_gathered',
        conditions: [
          {
            type: 'objective_progress_at_least',
            objectiveId: 'gather_scattered_score_pages',
            count: 2,
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'gather_scattered_score_pages',
            amount: 1,
            targetCount: 3,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'mark_bateau_horn_timing',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: CYCLIST_LANE_SCORE_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_quais_score_pages_gathered',
            },
          },
        ],
      },
      {
        id: 'mark_horn_delay_rhythm',
        eventType: 'mark_horn_timing',
        fromStatus: 'pages_gathered',
        toStatus: 'rhythm_cued',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'mark_bateau_horn_timing',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'cue_public_fanfare_signal',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: HORN_TIMING_MARK_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_quais_short_short_long_timing',
              params: {
                rhythm: 'short-short-long',
                bridgeDelay: true,
              },
            },
          },
        ],
      },
      {
        id: 'cue_trumpet_public_signal',
        eventType: 'cue_trumpet_signal',
        fromStatus: 'rhythm_cued',
        toStatus: 'completed',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'cue_public_fanfare_signal',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'grant_reward',
            rewardId: FANFARE_SIGNAL_REWARD_ID,
            payload: {
              worldFlagId: FANFARE_SIGNAL_FLAG_ID,
              nextQuestId: 'street_terrasses_table_republic',
            },
          },
          {
            type: 'set_runtime_flag',
            flagId: FANFARE_SIGNAL_FLAG_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: FANFARE_SIGNAL_FLAG_ID,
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
              id: 'cue_quais_public_fanfare_signal',
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_quais_crowd_drawn_to_signal',
              params: {
                cafeWorkers: true,
                diners: true,
                streetRegulars: true,
                nextRoute: 'terrasses',
              },
            },
          },
        ],
      },
    ],
    dialogue: {
      locked: {
        speakerId: FANFARE_DRUMMER_ID,
        lines: [
          'No river mark, no melody. Bring the red ribbon clue and I will stop arguing with my own snare.',
        ],
      },
      available: {
        speakerId: FANFARE_DRUMMER_ID,
        lines: [
          'The pages ran off like they had rent due. Book crate, rope, cyclist lane. Peck with tempo.',
        ],
      },
      pages_gathered: {
        speakerId: FANFARE_DRUMMER_ID,
        lines: [
          'Short-short-long. The bridge gives the horn back late, like every official answer.',
        ],
      },
      rhythm_cued: {
        speakerId: TRUMPET_PLAYER_ID,
        lines: [
          'Point your beak on the long beat. Success is not being loud; it is making everyone enter together.',
        ],
      },
      completed: {
        speakerId: TRUMPET_PLAYER_ID,
        lines: [
          'The signal reached the terrasses. Follow the brass before the inspectors count silence as order.',
        ],
      },
    },
    rewards: [
      {
        id: FANFARE_SIGNAL_REWARD_ID,
        kind: 'world_state',
        name: 'Public Fanfare Signal',
        effectIds: [FANFARE_SIGNAL_FLAG_ID],
        params: {
          worldFlagId: FANFARE_SIGNAL_FLAG_ID,
          nextQuestId: 'street_terrasses_table_republic',
        },
      },
    ],
  } satisfies GenericAuthoredQuestDefinition,
  zones: [
    {
      id: RIVER_QUAIS_ZONE_ID,
      title: 'Quais de Seine Fanfare',
      kind: 'city',
      size: {
        width: 1440,
        height: 860,
      },
      spawnPoints: [
        {
          id: 'quais_fanfare_arrival',
          position: { x: 164, y: 548, z: 0 },
          facing: 'east',
        },
      ],
      exits: [
        {
          id: 'to_stalingrad_ticket_court',
          label: 'Stalingrad signal route',
          position: { x: 1318, y: 548 },
          radius: 86,
          targetZoneId: 'stalingrad_ticket_court',
          targetSpawnPointId: 'from_terrace_route',
        },
      ],
      blockers: [
        {
          id: 'seine_water_edge',
          label: 'Seine Edge',
          x: 0,
          y: 686,
          width: 1440,
          height: 96,
          color: 0x315f78,
          strokeColor: 0x9cc8d8,
          depthY: 782,
        },
        {
          id: 'bouquiniste_boxes',
          label: 'Bouquiniste Boxes',
          x: 250,
          y: 230,
          width: 330,
          height: 78,
          color: 0x235f54,
          strokeColor: 0xd6c58a,
          depthY: 308,
        },
      ],
      decorativeRects: [
        {
          id: 'moored_boat_shadow',
          label: 'Moored Boat',
          x: 900,
          y: 604,
          width: 260,
          height: 54,
          color: 0x463d56,
          strokeColor: 0xc8b875,
          depthY: 658,
        },
        {
          id: 'bench_row',
          label: 'Bench Row',
          x: 620,
          y: 444,
          width: 250,
          height: 38,
          color: 0x7b4f35,
          strokeColor: 0xf0d09c,
          depthY: 482,
        },
        {
          id: 'instrument_cases',
          label: 'Instrument Cases',
          x: 996,
          y: 426,
          width: 210,
          height: 68,
          color: 0x2d2b35,
          strokeColor: 0xd0bf88,
          depthY: 494,
        },
      ],
    },
  ] satisfies readonly ContentPackZone[],
  interactables: [
    {
      id: FANFARE_DRUMMER_ID,
      kind: 'npc',
      name: 'Momo Caisse Claire',
      zoneId: RIVER_QUAIS_ZONE_ID,
      position: { x: 512, y: 402 },
      radius: 76,
      promptByStatus: {
        default: 'ask about the missing rhythm',
        locked: 'show the river-line ribbon',
        available: 'hear where the pages scattered',
        pages_gathered: 'learn short-short-long',
        rhythm_cued: 'confirm horn timing',
        completed: 'replay the public signal',
      },
      dialogueByStatus: {
        default: 'quaisDrummerLocked',
        locked: 'quaisDrummerLocked',
        available: 'quaisDrummerPages',
        pages_gathered: 'quaisDrummerRhythm',
        rhythm_cued: 'quaisDrummerReady',
        completed: 'quaisDrummerAfter',
      },
    },
    {
      id: TRUMPET_PLAYER_ID,
      kind: 'npc',
      name: 'Lina Trompette',
      zoneId: RIVER_QUAIS_ZONE_ID,
      position: { x: 1110, y: 430 },
      radius: 76,
      promptByStatus: {
        default: 'ask for a brass opinion',
        available: 'wait for the full score',
        pages_gathered: 'warn about the horn delay',
        rhythm_cued: 'cue trumpet signal',
        completed: 'follow the terrace hook',
      },
      dialogueByStatus: {
        default: 'quaisTrumpetDefault',
        available: 'quaisTrumpetNeedsPages',
        pages_gathered: 'quaisTrumpetNeedsTiming',
        rhythm_cued: 'quaisTrumpetCue',
        completed: 'quaisTrumpetAfter',
      },
    },
    {
      id: BOOK_CRATE_SCORE_ID,
      kind: 'pickup',
      name: 'Book Crate Score Page',
      zoneId: RIVER_QUAIS_ZONE_ID,
      position: { x: 360, y: 322 },
      radius: 54,
      promptByStatus: {
        default: 'inspect trapped score page',
        available: 'peck page from book crate',
        pages_gathered: 'smooth the recovered page',
        completed: 'remember the book-crate verse',
      },
      dialogueByStatus: {
        default: 'quaisBookCrateDefault',
        available: 'quaisBookCratePickup',
        pages_gathered: 'quaisBookCrateAfter',
        completed: 'quaisBookCrateAfter',
      },
    },
    {
      id: MOORING_ROPE_SCORE_ID,
      kind: 'pickup',
      name: 'Mooring Rope Score Page',
      zoneId: RIVER_QUAIS_ZONE_ID,
      position: { x: 942, y: 596 },
      radius: 56,
      promptByStatus: {
        default: 'inspect soggy score page',
        available: 'peck page from mooring rope',
        pages_gathered: 'check the rope crease',
        completed: 'remember the rope rhythm',
      },
      dialogueByStatus: {
        default: 'quaisRopeDefault',
        available: 'quaisRopePickup',
        pages_gathered: 'quaisRopeAfter',
        completed: 'quaisRopeAfter',
      },
    },
    {
      id: CYCLIST_LANE_SCORE_ID,
      kind: 'pickup',
      name: 'Cyclist Lane Score Page',
      zoneId: RIVER_QUAIS_ZONE_ID,
      position: { x: 742, y: 536 },
      radius: 54,
      promptByStatus: {
        default: 'watch the page flutter',
        available: 'time a peck between cyclists',
        pages_gathered: 'guard the final page',
        completed: 'respect the lane tempo',
      },
      dialogueByStatus: {
        default: 'quaisCyclistLaneDefault',
        available: 'quaisCyclistLanePickup',
        pages_gathered: 'quaisCyclistLaneAfter',
        completed: 'quaisCyclistLaneAfter',
      },
    },
    {
      id: HORN_TIMING_MARK_ID,
      kind: 'flavor',
      name: 'Bateau-Mouche Horn Timing Mark',
      zoneId: RIVER_QUAIS_ZONE_ID,
      position: { x: 840, y: 474 },
      radius: 62,
      promptByStatus: {
        default: 'listen under the bridge',
        available: 'wait for all score pages',
        pages_gathered: 'mark horn timing',
        rhythm_cued: 'keep the long beat',
        completed: 'hear the echo behave',
      },
      dialogueByStatus: {
        default: 'quaisHornDefault',
        available: 'quaisHornNeedsPages',
        pages_gathered: 'quaisHornTiming',
        rhythm_cued: 'quaisHornMarked',
        completed: 'quaisHornAfter',
      },
    },
  ] satisfies readonly StreetInteractable[],
  ambientActors: [
    {
      id: 'ambient_quais_grouse_auditor',
      zoneId: RIVER_QUAIS_ZONE_ID,
      position: {
        x: 620,
        y: 444,
      },
      animationId: 'flutter',
      depthY: 444,
    },
  ],
  dialogue: {
    quaisDrummerLocked: [
      {
        speaker: 'Momo Caisse Claire',
        text:
          'The river has been coughing up official stamps all morning. Show me the ribbon mark and I will believe the puddle.',
      },
    ],
    quaisDrummerPages: [
      {
        speaker: 'Momo Caisse Claire',
        text:
          'Three pages escaped: one under old books, one on a rope, one flirting with bicycle law.',
      },
    ],
    quaisDrummerRhythm: [
      {
        speaker: 'Momo Caisse Claire',
        text:
          'Short-short-long. The horn answers late under the bridge. Play with the echo, not against it.',
      },
    ],
    quaisDrummerReady: [
      {
        speaker: 'Momo Caisse Claire',
        text:
          'You have the delay. Give Lina the long beat and pretend you invented conducting.',
      },
    ],
    quaisDrummerAfter: [
      {
        speaker: 'Momo Caisse Claire',
        text:
          'The terrasses heard us. Brass travels better when a pigeon files the paperwork.',
      },
    ],
    quaisTrumpetDefault: [
      {
        speaker: 'Lina Trompette',
        text:
          'I can play loud. Today we need useful, which is much more difficult and annoyingly social.',
      },
    ],
    quaisTrumpetNeedsPages: [
      {
        speaker: 'Lina Trompette',
        text:
          'Bring the pages back before I improvise something legally unrecognizable.',
      },
    ],
    quaisTrumpetNeedsTiming: [
      {
        speaker: 'Lina Trompette',
        text:
          'The notes are here, but the bridge keeps borrowing the beat.',
      },
    ],
    quaisTrumpetCue: [
      {
        speaker: 'Lina Trompette',
        text:
          'Beak up on the long beat. Success is not being heard first; it is helping everyone enter together.',
      },
    ],
    quaisTrumpetAfter: [
      {
        speaker: 'Lina Trompette',
        text:
          'The signal points to blocked restaurant terrasses. Inspectors are counting crumbs as public disorder.',
      },
    ],
    quaisBookCrateDefault: [
      {
        speaker: 'Narrator',
        text:
          'A score page is pinned under travel guides that all claim to know the real Paris.',
      },
    ],
    quaisBookCratePickup: [
      {
        speaker: 'Narrator',
        text:
          'You free the page. A bouquiniste nods as if this was a legitimate literary method.',
      },
    ],
    quaisBookCrateAfter: [
      {
        speaker: 'Narrator',
        text:
          'The recovered page smells like river paper, dust, and brass panic.',
      },
    ],
    quaisRopeDefault: [
      {
        speaker: 'Narrator',
        text:
          'A wet score page clings to the mooring rope with dramatic commitment.',
      },
    ],
    quaisRopePickup: [
      {
        speaker: 'Narrator',
        text:
          'One careful peck frees the page without unmooring anything important.',
      },
    ],
    quaisRopeAfter: [
      {
        speaker: 'Narrator',
        text:
          'The rope crease lines up with the ribbon mark from Le Marais.',
      },
    ],
    quaisCyclistLaneDefault: [
      {
        speaker: 'Narrator',
        text:
          'The last page shivers beside the cyclist lane, where timing has consequences.',
      },
    ],
    quaisCyclistLanePickup: [
      {
        speaker: 'Narrator',
        text:
          'You peck between wheels and return with the dignity of a very small traffic engineer.',
      },
    ],
    quaisCyclistLaneAfter: [
      {
        speaker: 'Narrator',
        text:
          'Three pages together become a melody instead of expensive confetti.',
      },
    ],
    quaisHornDefault: [
      {
        speaker: 'Narrator',
        text:
          'The bridge throws every horn note back a little late, like a bureaucrat discovering rhythm.',
      },
    ],
    quaisHornNeedsPages: [
      {
        speaker: 'Narrator',
        text:
          'The echo is clear, but the score still has holes big enough for a scooter.',
      },
    ],
    quaisHornTiming: [
      {
        speaker: 'Narrator',
        text:
          'Short-short-long. The long beat lands exactly where the horn returns from under the bridge.',
      },
    ],
    quaisHornMarked: [
      {
        speaker: 'Narrator',
        text:
          'The timing mark waits for a beak to become a baton.',
      },
    ],
    quaisHornAfter: [
      {
        speaker: 'Narrator',
        text:
          'The echo now sounds less like noise and more like directions.',
      },
    ],
  } satisfies Record<string, readonly DialogueLine[]>,
};
