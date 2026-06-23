import type {
  ContentPackZone,
  DialogueLine,
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../contentPack';

const QUEST_ID = 'republique_president_strike';
const PREREQUISITE_QUEST_ID = 'ratp_controller_checkpoint';
const PREREQUISITE_REWARD_ID = 'reward_metro_decoy_ticket';
const ZONE_ID = 'place_republique_strike';
const SPAWN_ID = 'from_metro_route_tags';
const FUTURE_ROUTE_ZONE_ID = 'future_clean_city_order_route';
const FUTURE_ROUTE_SPAWN_ID = 'from_republique_civic_route';
const SIGNAL_CART_ID = 'prop_republique_signal_cart';
const BANNER_ROPE_ID = 'prop_republique_banner_rope';
const CHANT_RHYTHM_ID = 'npc_republique_chant_caller';
const CROWD_OPENING_ID = 'prop_republique_crowd_opening';
const SNACK_STAND_ID = 'npc_republique_revolutionary_snack_stand';
const CIVIC_ROUTE_ID = 'exit_republique_civic_route';
const REWARD_ID = 'reward_republique_civic_route';
const CIVIC_ROUTE_OPEN_FLAG_ID = 'republique_civic_route_open';
const PROTEST_AMBIENCE_FLAG_ID = 'republique_protest_ambience_active';

export const republiquePresidentStrikeSlice = {
  quest: {
    id: QUEST_ID,
    kind: 'generic',
    title: 'Tiny Logistics Committee',
    premise:
      'Recovered metro route tags point to Place de la Republique, where banners, drums, police barriers, scooters, union balloons, and a temporarily revolutionary snack stand block the boulevard until the pigeon can make the march move together.',
    prerequisiteQuestIds: [PREREQUISITE_QUEST_ID],
    initialStatus: 'locked',
    actors: {
      signalCart: SIGNAL_CART_ID,
      bannerRope: BANNER_ROPE_ID,
      chantCaller: CHANT_RHYTHM_ID,
      crowdOpening: CROWD_OPENING_ID,
      snackStand: SNACK_STAND_ID,
      civicRoute: CIVIC_ROUTE_ID,
    },
    statusObjectives: [
      {
        status: 'locked',
        text:
          'Recover the RATP route tags so Place de la Republique can read the hidden civic route.',
      },
      {
        status: 'available',
        text:
          'Reach the strike signal cart and show the recovered route tags to the march.',
      },
      {
        status: 'tags_delivered',
        text:
          'Follow the call-and-response chant to find where the boulevard can breathe.',
      },
      {
        status: 'rhythm_found',
        text:
          'Redirect the banner rope so the march opens a nonviolent crossing.',
      },
      {
        status: 'crossing_open',
        text:
          'Lead the tiny logistics committee through the new civic route.',
      },
      {
        status: 'completed',
        text:
          'A civic route now links metro, street, river, and future Paris zones.',
      },
    ],
    objectives: [
      {
        id: 'deliver_route_tags_to_signal_cart',
        kind: 'deliver',
        text:
          'Drop the recovered route tags onto the signal cart before the president-sized banner blocks the drums.',
        targetId: SIGNAL_CART_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'read_chant_rhythm',
        kind: 'interact',
        text:
          'Perch near the chant caller and answer the rhythm so the crowd moves as one timetable.',
        targetId: CHANT_RHYTHM_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'redirect_banner_rope',
        kind: 'interact',
        text:
          'Tug the banner rope away from the police barrier without turning the march into a scooter ballet.',
        targetId: BANNER_ROPE_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'trigger_crowd_opening',
        kind: 'interact',
        text:
          'Signal the temporary crowd opening while the snack stand guards the lawful crumbs.',
        targetId: CROWD_OPENING_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'reach_civic_route',
        kind: 'reach-zone',
        text:
          'Cross into the reopened civic route before traffic remembers it was supposed to be in charge.',
        targetId: FUTURE_ROUTE_ZONE_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
    ],
    dialogue: {
      arrival: {
        speakerId: SIGNAL_CART_ID,
        lines: [
          'Route tags on the cart, petit comite. The square is loud, but it can still listen.',
          'Freedom alone is just flapping. Freedom together needs timing.',
        ],
      },
      chantRhythm: {
        speakerId: CHANT_RHYTHM_ID,
        lines: [
          'Call, response, tiny wings. When we answer together, the boulevard makes room.',
        ],
      },
      bannerRope: {
        speakerId: BANNER_ROPE_ID,
        lines: [
          'The banner rope is caught on a barrier and one heroic scooter mirror.',
        ],
      },
      snackStand: {
        speakerId: SNACK_STAND_ID,
        lines: [
          'My merguez is temporarily revolutionary. Your crumbs are lawful if they serve the crossing.',
        ],
      },
      completed: {
        speakerId: SIGNAL_CART_ID,
        lines: [
          'The route is open. Metro, street, river, and whatever nonsense comes next can breathe.',
          'Comrades, salute the tiny logistics committee.',
        ],
      },
    },
    rewards: [
      {
        id: REWARD_ID,
        kind: 'route',
        name: 'Republique Civic Route',
        effectIds: [CIVIC_ROUTE_OPEN_FLAG_ID, PROTEST_AMBIENCE_FLAG_ID],
        params: {
          worldFlagId: CIVIC_ROUTE_OPEN_FLAG_ID,
          routeId: 'route_republique_civic_crossing',
          unlocksZoneId: FUTURE_ROUTE_ZONE_ID,
        },
      },
    ],
    transitions: [
      {
        id: 'unlock_after_ratp_reward',
        eventType: 'unlock_republique_strike',
        fromStatus: 'locked',
        toStatus: 'available',
        conditions: [
          {
            type: 'reward_granted',
            questId: PREREQUISITE_QUEST_ID,
            rewardId: PREREQUISITE_REWARD_ID,
          },
        ],
        effects: [
          {
            type: 'set_objective_status',
            objectiveId: 'deliver_route_tags_to_signal_cart',
            status: 'active',
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'start-quest',
              id: QUEST_ID,
              params: {
                sourceQuestId: PREREQUISITE_QUEST_ID,
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_republique_strike_unlocked',
            },
          },
        ],
      },
      {
        id: 'deliver_route_tags_to_signal_cart',
        eventType: 'deliver_route_tags',
        fromStatus: 'available',
        toStatus: 'tags_delivered',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'deliver_route_tags_to_signal_cart',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'read_chant_rhythm',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'recovered_route_tags_delivered',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_republique_route_tags_on_cart',
            },
          },
        ],
      },
      {
        id: 'read_chant_rhythm',
        eventType: 'read_chant_rhythm',
        fromStatus: 'tags_delivered',
        toStatus: 'rhythm_found',
        conditions: [
          {
            type: 'quest_flag',
            flagId: 'recovered_route_tags_delivered',
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'read_chant_rhythm',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'redirect_banner_rope',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'chant_route_aligned',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_republique_chant_route_alignment',
              params: {
                chantPattern: 'call_response_short_short_long',
                sourceId: CHANT_RHYTHM_ID,
              },
            },
          },
        ],
      },
      {
        id: 'redirect_banner_rope',
        eventType: 'redirect_banner_rope',
        fromStatus: 'rhythm_found',
        toStatus: 'crossing_open',
        conditions: [
          {
            type: 'quest_flag',
            flagId: 'chant_route_aligned',
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'redirect_banner_rope',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'trigger_crowd_opening',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'banner_rope_redirected',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_republique_banner_lane_open',
              params: {
                bannerRopeId: BANNER_ROPE_ID,
                crowdOpeningId: CROWD_OPENING_ID,
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_republique_crowd_parts',
            },
          },
        ],
      },
      {
        id: 'trigger_crowd_opening',
        eventType: 'trigger_crowd_opening',
        fromStatus: 'crossing_open',
        conditions: [
          {
            type: 'quest_flag',
            flagId: 'banner_rope_redirected',
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'trigger_crowd_opening',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'reach_civic_route',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'crowd_opening_signaled',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: 'republique_crowd_opening_visible',
              params: {
                value: true,
                zoneId: ZONE_ID,
              },
            },
          },
        ],
      },
      {
        id: 'reach_republique_civic_route',
        eventType: 'reach_civic_route',
        fromStatus: 'crossing_open',
        toStatus: 'completed',
        conditions: [
          {
            type: 'quest_flag',
            flagId: 'crowd_opening_signaled',
          },
          {
            type: 'objective_status',
            objectiveId: 'reach_civic_route',
            status: 'active',
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'reach_civic_route',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'grant_reward',
            rewardId: REWARD_ID,
            payload: {
              worldFlagId: CIVIC_ROUTE_OPEN_FLAG_ID,
              routeId: 'route_republique_civic_crossing',
              unlocksZoneId: FUTURE_ROUTE_ZONE_ID,
            },
          },
          {
            type: 'set_runtime_flag',
            flagId: CIVIC_ROUTE_OPEN_FLAG_ID,
            value: true,
          },
          {
            type: 'set_runtime_flag',
            flagId: PROTEST_AMBIENCE_FLAG_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: CIVIC_ROUTE_OPEN_FLAG_ID,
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
              id: 'cue_republique_civic_route_open',
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_republique_protest_ambience_replaces_traffic',
              params: {
                ambienceFlagId: PROTEST_AMBIENCE_FLAG_ID,
              },
            },
          },
        ],
      },
    ],
  } satisfies GenericAuthoredQuestDefinition,
  zones: [
    {
      id: ZONE_ID,
      title: 'Place de la Republique Strike',
      kind: 'city',
      size: {
        width: 1760,
        height: 1040,
      },
      spawnPoints: [
        {
          id: SPAWN_ID,
          position: {
            x: 168,
            y: 740,
            z: 0,
          },
          facing: 'east',
        },
        {
          id: 'from_civic_route',
          position: {
            x: 1540,
            y: 572,
            z: 0,
          },
          facing: 'west',
        },
      ],
      exits: [
        {
          id: 'to_future_civic_route',
          label: 'Civic route',
          position: {
            x: 1608,
            y: 560,
          },
          radius: 86,
          targetZoneId: FUTURE_ROUTE_ZONE_ID,
          targetSpawnPointId: FUTURE_ROUTE_SPAWN_ID,
        },
      ],
      blockers: [
        {
          id: 'north_crowd_barrier',
          x: 0,
          y: 0,
          width: 1760,
          height: 72,
          color: 0x28313d,
          depthY: 72,
        },
        {
          id: 'south_crowd_barrier',
          x: 0,
          y: 968,
          width: 1760,
          height: 72,
          color: 0x28313d,
          depthY: 1040,
        },
        {
          id: 'west_police_barrier',
          label: 'Police barrier',
          x: 0,
          y: 0,
          width: 58,
          height: 1040,
          color: 0x3f4856,
          strokeColor: 0xe8e1c4,
          depthY: 1040,
        },
        {
          id: 'east_banner_wall',
          label: 'Banner wall',
          x: 1702,
          y: 0,
          width: 58,
          height: 1040,
          color: 0x8e2f3f,
          strokeColor: 0xf3d55b,
          depthY: 1040,
        },
        {
          id: 'statue_plinth',
          label: 'Republique plinth',
          x: 760,
          y: 308,
          width: 220,
          height: 184,
          color: 0xb9aa86,
          strokeColor: 0x6f654b,
          depthY: 492,
        },
        {
          id: 'drum_cluster',
          label: 'Drums',
          x: 1030,
          y: 620,
          width: 144,
          height: 86,
          color: 0x5b3b4a,
          strokeColor: 0xd7be67,
          depthY: 706,
        },
        {
          id: 'scooter_tangle',
          label: 'Scooter tangle',
          x: 490,
          y: 690,
          width: 150,
          height: 70,
          color: 0x4f7594,
          strokeColor: 0x1f2f3d,
          depthY: 760,
        },
      ],
      decorativeRects: [
        {
          id: 'boulevard_asphalt',
          x: 0,
          y: 506,
          width: 1760,
          height: 262,
          color: 0x676b73,
          depthY: 2,
        },
        {
          id: 'square_paving',
          x: 0,
          y: 72,
          width: 1760,
          height: 896,
          color: 0xa99f8b,
          depthY: 1,
        },
        {
          id: 'march_lane_left',
          x: 168,
          y: 528,
          width: 430,
          height: 52,
          color: 0xd9d0b1,
          depthY: 580,
        },
        {
          id: 'march_lane_right',
          x: 1152,
          y: 528,
          width: 456,
          height: 52,
          color: 0xd9d0b1,
          depthY: 580,
        },
        {
          id: 'red_union_banner',
          x: 578,
          y: 220,
          width: 354,
          height: 42,
          color: 0xc9444b,
          strokeColor: 0x6d2432,
          depthY: 262,
        },
        {
          id: 'yellow_union_balloon_cluster',
          x: 1210,
          y: 212,
          width: 126,
          height: 92,
          color: 0xf1ce61,
          strokeColor: 0xa26a2e,
          depthY: 304,
        },
        {
          id: 'snack_stand_awning',
          x: 286,
          y: 318,
          width: 190,
          height: 44,
          color: 0x2d8f7a,
          strokeColor: 0xf3d55b,
          depthY: 362,
        },
        {
          id: 'signal_cart_flags',
          x: 888,
          y: 522,
          width: 146,
          height: 38,
          color: 0x385f86,
          strokeColor: 0xf3d55b,
          depthY: 560,
        },
        {
          id: 'chalk_chant_marks',
          x: 1012,
          y: 792,
          width: 238,
          height: 34,
          color: 0xeee8cf,
          depthY: 826,
        },
      ],
    },
    {
      id: FUTURE_ROUTE_ZONE_ID,
      title: 'Future Clean-City Order Route',
      kind: 'custom',
      size: {
        width: 720,
        height: 520,
      },
      spawnPoints: [
        {
          id: FUTURE_ROUTE_SPAWN_ID,
          position: {
            x: 112,
            y: 284,
            z: 0,
          },
          facing: 'east',
        },
      ],
      exits: [
        {
          id: 'back_to_republique',
          label: 'Back to Republique',
          position: {
            x: 88,
            y: 284,
          },
          radius: 72,
          targetZoneId: ZONE_ID,
          targetSpawnPointId: 'from_civic_route',
        },
      ],
      blockers: [
        {
          id: 'future_route_north_wall',
          x: 0,
          y: 0,
          width: 720,
          height: 56,
          color: 0x28313d,
          depthY: 56,
        },
        {
          id: 'future_route_south_wall',
          x: 0,
          y: 464,
          width: 720,
          height: 56,
          color: 0x28313d,
          depthY: 520,
        },
      ],
      decorativeRects: [
        {
          id: 'future_route_floor',
          x: 0,
          y: 56,
          width: 720,
          height: 408,
          color: 0x5f7f72,
          depthY: 1,
        },
        {
          id: 'clean_city_order_shadow',
          label: 'Clean-city order shadow',
          x: 386,
          y: 154,
          width: 138,
          height: 186,
          color: 0x4b4750,
          strokeColor: 0xd9d0b1,
          depthY: 340,
        },
      ],
    },
  ] satisfies readonly ContentPackZone[],
  interactables: [
    {
      id: SIGNAL_CART_ID,
      kind: 'npc',
      name: 'Strike signal cart',
      zoneId: ZONE_ID,
      position: {
        x: 948,
        y: 592,
      },
      radius: 74,
      promptByStatus: {
        available: 'Deliver route tags',
        tags_delivered: 'Signal cart aligned',
        completed: 'Tiny logistics committee',
      },
      dialogueByStatus: {
        available: 'republique_signal_cart_arrival',
        completed: 'republique_civic_route_opened',
      },
    },
    {
      id: CHANT_RHYTHM_ID,
      kind: 'npc',
      name: 'Chant caller',
      zoneId: ZONE_ID,
      position: {
        x: 1152,
        y: 792,
      },
      radius: 66,
      promptByStatus: {
        tags_delivered: 'Read chant rhythm',
        rhythm_found: 'Chant route found',
      },
      dialogueByStatus: {
        tags_delivered: 'republique_chant_rhythm',
      },
    },
    {
      id: BANNER_ROPE_ID,
      kind: 'flavor',
      name: 'Caught banner rope',
      zoneId: ZONE_ID,
      position: {
        x: 696,
        y: 404,
      },
      radius: 58,
      promptByStatus: {
        rhythm_found: 'Redirect banner rope',
        crossing_open: 'Banner lane open',
      },
      dialogueByStatus: {
        rhythm_found: 'republique_banner_rope',
      },
    },
    {
      id: CROWD_OPENING_ID,
      kind: 'flavor',
      name: 'Living timetable opening',
      zoneId: ZONE_ID,
      position: {
        x: 1362,
        y: 564,
      },
      radius: 82,
      promptByStatus: {
        crossing_open: 'Signal crowd opening',
        completed: 'Civic crossing open',
      },
      dialogueByStatus: {
        crossing_open: 'republique_crowd_opening',
      },
    },
    {
      id: SNACK_STAND_ID,
      kind: 'npc',
      name: 'Temporarily revolutionary snack stand',
      zoneId: ZONE_ID,
      position: {
        x: 382,
        y: 414,
      },
      radius: 64,
      promptByStatus: {
        available: 'Request lawful crumbs',
        crossing_open: 'Guard lawful crumbs',
        completed: 'Revolutionary crumbs',
      },
      dialogueByStatus: {
        available: 'republique_snack_stand',
        crossing_open: 'republique_snack_stand',
        completed: 'republique_snack_stand_completed',
      },
    },
    {
      id: CIVIC_ROUTE_ID,
      kind: 'flavor',
      name: 'Reopened civic route',
      zoneId: ZONE_ID,
      position: {
        x: 1608,
        y: 560,
      },
      radius: 86,
      promptByStatus: {
        crossing_open: 'Enter civic route',
        completed: 'Route open',
      },
      dialogueByStatus: {
        crossing_open: 'republique_civic_route_hint',
        completed: 'republique_civic_route_opened',
      },
    },
  ] satisfies readonly StreetInteractable[],
  ambientActors: [
    {
      id: 'ambient_republique_route_dog',
      zoneId: ZONE_ID,
      position: {
        x: 696,
        y: 404,
      },
      animationId: 'walk',
      depthY: 404,
    },
  ],
  dialogue: {
    republique_signal_cart_arrival: [
      {
        speaker: 'Strike signal cart',
        text:
          'Route tags on the cart, petit comite. The square is loud, but it can still listen.',
      },
      {
        speaker: 'Strike signal cart',
        text:
          'Freedom alone is just flapping. Freedom together needs timing.',
      },
    ],
    republique_chant_rhythm: [
      {
        speaker: 'Chant caller',
        text:
          'Call, response, tiny wings. When we answer together, the boulevard makes room.',
      },
      {
        speaker: 'Chant caller',
        text:
          'Short, short, long. The metro tags knew the chant before the mayor did.',
      },
    ],
    republique_banner_rope: [
      {
        speaker: 'Caught banner rope',
        text:
          'The banner rope is caught on a barrier and one heroic scooter mirror.',
      },
    ],
    republique_crowd_opening: [
      {
        speaker: 'Marcher with balloon',
        text:
          'The pigeon has the rhythm. Open left, keep the drums, protect the snack stand.',
      },
    ],
    republique_snack_stand: [
      {
        speaker: 'Snack stand',
        text:
          'My merguez is temporarily revolutionary. Your crumbs are lawful if they serve the crossing.',
      },
    ],
    republique_snack_stand_completed: [
      {
        speaker: 'Snack stand',
        text:
          'The committee has eaten exactly three crumbs and improved public logistics by nine percent.',
      },
    ],
    republique_civic_route_hint: [
      {
        speaker: 'Route steward',
        text:
          'When the chant lands, cross with it. A crowd can be a wall or a doorway.',
      },
    ],
    republique_civic_route_opened: [
      {
        speaker: 'Strike signal cart',
        text:
          'The route is open. Metro, street, river, and whatever nonsense comes next can breathe.',
      },
      {
        speaker: 'Strike signal cart',
        text:
          'Comrades, salute the tiny logistics committee.',
      },
    ],
  } satisfies Record<string, readonly DialogueLine[]>,
};
