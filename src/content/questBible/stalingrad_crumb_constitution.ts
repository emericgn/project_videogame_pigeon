import type {
  AmbientActorDefinition,
  ContentPackZone,
  DialogueLine,
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../contentPack';

const QUEST_ID = 'stalingrad_crumb_constitution';
const TERRACE_QUEST_ID = 'street_terrasses_table_republic';
const TERRACE_REWARD_ID = 'reward_terrace_support_route';
const ROUTE_SCRAP_ID = 'item_stalingrad_route_scrap';
const DEBATE_COURT_ID = 'npc_stalingrad_debate_court';
const CLEANER_SPRAY_ID = 'prop_stalingrad_cleaner_spray';
const CONTROLLER_STAMP_ID = 'prop_stalingrad_controller_stamp';
const CRUMB_CONSTITUTION_ID = 'prop_stalingrad_crumb_constitution';
const STATION_ZONE_ID = 'stalingrad_ticket_court';
const REWARD_ID = 'reward_stalingrad_hidden_corridor';
const HIDDEN_CORRIDOR_FLAG_ID = 'stalingrad_hidden_controller_corridor_open';

export const stalingradCrumbConstitutionSlice: {
  readonly quest: GenericAuthoredQuestDefinition;
  readonly zones: readonly ContentPackZone[];
  readonly interactables: readonly StreetInteractable[];
  readonly ambientActors?: readonly AmbientActorDefinition[];
  readonly dialogue: Record<string, readonly DialogueLine[]>;
} = {
  quest: {
    id: QUEST_ID,
    kind: 'generic',
    title: 'Crumb Constitution',
    premise:
      'At Stalingrad, a broken ticket-machine screen has become a public court where commuters, station regulars, confused tourists, and crackheads argue over which stamp proves a route is real.',
    storyArcId: 'the_great_signal_mix_up',
    prerequisiteQuestIds: [TERRACE_QUEST_ID],
    initialStatus: 'locked',
    actors: {
      debateCourt: DEBATE_COURT_ID,
      routeScrap: ROUTE_SCRAP_ID,
      cleanerSpray: CLEANER_SPRAY_ID,
      controllerStamp: CONTROLLER_STAMP_ID,
      crumbConstitution: CRUMB_CONSTITUTION_ID,
    },
    statusObjectives: [
      {
        status: 'locked',
        text:
          'Open the terrace support route before following its stamp toward Stalingrad.',
      },
      {
        status: 'available',
        text:
          'Enter the improvised debate court and learn which broken sign still tells the truth.',
      },
      {
        status: 'court_heard',
        text:
          'Dodge the cleaner spray and recover the torn metro-route scrap from the ticket-machine area.',
      },
      {
        status: 'scrap_recovered',
        text:
          'Compare the scrap with the dropped RATP controller stamp.',
      },
      {
        status: 'stamp_matched',
        text:
          'Declare the crumb constitution so the station map reveals the hidden controller corridor.',
      },
      {
        status: 'completed',
        text:
          'The Stalingrad map now points toward the controller checkpoint in Le Metro.',
      },
    ],
    objectives: [
      {
        id: 'hear_broken_sign_debate',
        kind: 'interact',
        text:
          'Eavesdrop on the debate around the hors service screen without accepting any human timetable as final truth.',
        targetId: DEBATE_COURT_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'recover_route_scrap',
        kind: 'collect',
        text:
          'Slip past the cleaner spray and grab the torn route scrap before the mop classifies it as disorder.',
        targetId: ROUTE_SCRAP_ID,
        initialStatus: 'inactive',
        targetCount: 2,
      },
      {
        id: 'match_controller_stamp',
        kind: 'interact',
        text:
          'Compare the route scrap with the dropped controller stamp to find the corridor mark.',
        targetId: CONTROLLER_STAMP_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'declare_crumb_constitution',
        kind: 'deliver',
        text:
          'Present the lawful crumb constitution to the ticket-machine court so everyone argues in the same direction.',
        targetId: CRUMB_CONSTITUTION_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
    ],
    transitions: [
      {
        id: 'unlock_after_terrace_support',
        eventType: 'unlock_stalingrad_route',
        fromStatus: 'locked',
        toStatus: 'available',
        conditions: [
          {
            type: 'reward_granted',
            questId: TERRACE_QUEST_ID,
            rewardId: TERRACE_REWARD_ID,
          },
        ],
        effects: [
          {
            type: 'set_objective_status',
            objectiveId: 'hear_broken_sign_debate',
            status: 'active',
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'start-quest',
              id: QUEST_ID,
              params: {
                sourceQuestId: TERRACE_QUEST_ID,
                routeId: 'route_stalingrad_support',
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_stalingrad_ticket_court_unlocked',
            },
          },
        ],
      },
      {
        id: 'hear_broken_sign_debate',
        eventType: 'hear_stalingrad_debate',
        fromStatus: 'available',
        toStatus: 'court_heard',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'hear_broken_sign_debate',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'recover_route_scrap',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'stalingrad_truth_is_stamped_clue',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_truth_is_stamped_clue',
            },
          },
        ],
      },
      {
        id: 'dodge_cleaner_spray',
        eventType: 'dodge_cleaner_spray',
        fromStatus: 'court_heard',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'recover_route_scrap',
            amount: 1,
            targetCount: 2,
            completeWhenTargetReached: false,
          },
          {
            type: 'set_quest_flag',
            flagId: CLEANER_SPRAY_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_stalingrad_cleaner_spray_timed',
              params: {
                hazardId: CLEANER_SPRAY_ID,
              },
            },
          },
        ],
      },
      {
        id: 'collect_route_scrap',
        eventType: 'collect_route_scrap',
        fromStatus: 'court_heard',
        toStatus: 'scrap_recovered',
        conditions: [
          {
            type: 'objective_progress_at_least',
            objectiveId: 'recover_route_scrap',
            count: 1,
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'recover_route_scrap',
            amount: 1,
            targetCount: 2,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'match_controller_stamp',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: ROUTE_SCRAP_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'add-item',
              id: ROUTE_SCRAP_ID,
              quantity: 1,
            },
          },
        ],
      },
      {
        id: 'match_controller_stamp',
        eventType: 'match_controller_stamp',
        fromStatus: 'scrap_recovered',
        toStatus: 'stamp_matched',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'match_controller_stamp',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'declare_crumb_constitution',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: CONTROLLER_STAMP_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_stalingrad_stamp_matched',
            },
          },
        ],
      },
      {
        id: 'declare_crumb_constitution',
        eventType: 'declare_crumb_constitution',
        fromStatus: 'stamp_matched',
        toStatus: 'completed',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'declare_crumb_constitution',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'grant_reward',
            rewardId: REWARD_ID,
            payload: {
              worldFlagId: HIDDEN_CORRIDOR_FLAG_ID,
              nextQuestId: 'ratp_controller_checkpoint',
            },
          },
          {
            type: 'set_runtime_flag',
            flagId: HIDDEN_CORRIDOR_FLAG_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: HIDDEN_CORRIDOR_FLAG_ID,
              params: {
                scope: 'world',
                value: true,
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_stalingrad_map_reveals_controller_corridor',
              params: {
                stationMap: 'hidden_controller_corridor',
                npcState: 'arguing_over_crumb_constitution',
              },
            },
          },
        ],
      },
    ],
    storyBeats: [
      {
        id: 'stalingrad_arrival_broken_signs',
        status: 'available',
        title: 'Broken Signs, Loud Certainty',
        summary:
          'The pigeon arrives where every screen is wrong and every person is sure.',
        stakeId: 'knowledge_when_maps_disagree',
        dialogueIds: ['stalingradDebateCourt'],
      },
      {
        id: 'stalingrad_reward_hidden_corridor',
        status: 'completed',
        title: 'The Stamp Points Elsewhere',
        summary:
          'A ridiculous crumb constitution makes the hidden controller corridor visible.',
        stakeId: 'knowledge_when_maps_disagree',
        dialogueIds: ['stalingradConstitutionDeclared'],
      },
    ],
    dialogue: {
      locked: {
        speakerId: DEBATE_COURT_ID,
        lines: [
          'The Stalingrad court refuses to convene until the terrace stamp arrives with proper crumb precedent.',
        ],
      },
      available: {
        speakerId: DEBATE_COURT_ID,
        lines: [
          'The screen says hors service, the tourists say north, and three regulars say the machine is lying in a regional accent.',
        ],
      },
      court_heard: {
        speakerId: DEBATE_COURT_ID,
        lines: [
          'A crackhead studies two ticket stamps and whispers, "Truth is stamped, never spoken." The pigeon hears: peck the stamp.',
        ],
      },
      scrap_recovered: {
        speakerId: CONTROLLER_STAMP_ID,
        lines: [
          'The torn scrap and the controller mark share one tiny corridor notch. Official truth has terrible handwriting.',
        ],
      },
      stamp_matched: {
        speakerId: CRUMB_CONSTITUTION_ID,
        lines: [
          'By crumb, by rail, and by bench jurisdiction, this route scrap is recognized as almost official.',
        ],
      },
      completed: {
        speakerId: DEBATE_COURT_ID,
        lines: [
          'The machine is still broken, but everyone now agrees it is broken in the direction of the controller corridor.',
        ],
      },
    },
    rewards: [
      {
        id: REWARD_ID,
        kind: 'route',
        name: 'Hidden Controller Corridor',
        effectIds: [HIDDEN_CORRIDOR_FLAG_ID],
        params: {
          worldFlagId: HIDDEN_CORRIDOR_FLAG_ID,
          nextQuestId: 'ratp_controller_checkpoint',
        },
      },
    ],
  } satisfies GenericAuthoredQuestDefinition,
  zones: [
    {
      id: STATION_ZONE_ID,
      title: 'Stalingrad Ticket Court',
      kind: 'metro',
      size: {
        width: 1340,
        height: 820,
      },
      spawnPoints: [
        {
          id: 'from_terrace_route',
          position: {
            x: 150,
            y: 610,
            z: 0,
          },
          facing: 'east',
        },
        {
          id: 'from_controller_corridor',
          position: {
            x: 1168,
            y: 318,
            z: 0,
          },
          facing: 'west',
        },
      ],
      exits: [
        {
          id: 'to_controller_corridor',
          label: 'Controller corridor',
          position: {
            x: 1198,
            y: 300,
          },
          radius: 72,
          targetZoneId: 'ratp_controller_corridor',
          targetSpawnPointId: 'from_stalingrad',
        },
      ],
      blockers: [
        {
          id: 'north_tile_wall',
          x: 0,
          y: 0,
          width: 1340,
          height: 70,
          color: 0x1d2530,
          depthY: 70,
        },
        {
          id: 'south_platform_edge',
          x: 0,
          y: 744,
          width: 1340,
          height: 76,
          color: 0x202832,
          depthY: 820,
        },
        {
          id: 'west_service_wall',
          x: 0,
          y: 0,
          width: 58,
          height: 820,
          color: 0x1d2530,
          depthY: 820,
        },
        {
          id: 'east_service_wall',
          x: 1282,
          y: 0,
          width: 58,
          height: 820,
          color: 0x1d2530,
          depthY: 820,
        },
        {
          id: 'ticket_machine_bank',
          label: 'Hors service',
          x: 420,
          y: 176,
          width: 254,
          height: 150,
          color: 0x425568,
          strokeColor: 0xf1d36d,
          depthY: 326,
        },
        {
          id: 'debate_bench_cluster',
          label: 'Debate court',
          x: 516,
          y: 460,
          width: 326,
          height: 72,
          color: 0x5b6370,
          strokeColor: 0x252b34,
          depthY: 532,
        },
        {
          id: 'cleaner_cart',
          label: 'Cleaner spray',
          x: 842,
          y: 284,
          width: 112,
          height: 90,
          color: 0x88a6a8,
          strokeColor: 0x2f4d52,
          depthY: 374,
        },
      ],
      decorativeRects: [
        {
          id: 'station_floor',
          x: 58,
          y: 70,
          width: 1224,
          height: 674,
          color: 0x58616d,
          depthY: 1,
        },
        {
          id: 'broken_screen_glow',
          label: 'HORS SERVICE',
          x: 458,
          y: 116,
          width: 178,
          height: 48,
          color: 0xb84d45,
          strokeColor: 0x2c1920,
          depthY: 164,
        },
        {
          id: 'route_scrap_glint',
          x: 794,
          y: 410,
          width: 46,
          height: 22,
          color: 0xf0cf72,
          strokeColor: 0x6e5a2a,
          depthY: 432,
        },
        {
          id: 'corridor_shadow',
          x: 1126,
          y: 232,
          width: 166,
          height: 140,
          color: 0x18202a,
          strokeColor: 0x4a5260,
          depthY: 372,
        },
        {
          id: 'platform_yellow_line',
          x: 130,
          y: 674,
          width: 1040,
          height: 18,
          color: 0xf1d36d,
          depthY: 692,
        },
      ],
    },
  ] satisfies readonly ContentPackZone[],
  interactables: [
    {
      id: DEBATE_COURT_ID,
      kind: 'npc',
      name: 'Stalingrad Debate Court',
      zoneId: STATION_ZONE_ID,
      position: {
        x: 604,
        y: 430,
      },
      radius: 78,
      promptByStatus: {
        available: 'Eavesdrop on the broken-sign court',
        completed: 'Review the crumb constitution precedent',
      },
      dialogueByStatus: {
        available: 'stalingradDebateCourt',
        court_heard: 'stalingradTruthStampedClue',
        completed: 'stalingradConstitutionDeclared',
      },
    },
    {
      id: CLEANER_SPRAY_ID,
      kind: 'flavor',
      name: 'Cleaner Spray Arc',
      zoneId: STATION_ZONE_ID,
      position: {
        x: 884,
        y: 406,
      },
      radius: 54,
      promptByStatus: {
        court_heard: 'Time the cleaner spray',
      },
      dialogueByStatus: {
        court_heard: 'stalingradCleanerSpray',
      },
    },
    {
      id: ROUTE_SCRAP_ID,
      kind: 'pickup',
      name: 'Torn Metro-Route Scrap',
      zoneId: STATION_ZONE_ID,
      position: {
        x: 820,
        y: 424,
      },
      radius: 44,
      promptByStatus: {
        court_heard: 'Collect the route scrap',
      },
      dialogueByStatus: {
        court_heard: 'stalingradRouteScrap',
      },
    },
    {
      id: CONTROLLER_STAMP_ID,
      kind: 'flavor',
      name: 'Dropped Controller Stamp',
      zoneId: STATION_ZONE_ID,
      position: {
        x: 1010,
        y: 356,
      },
      radius: 48,
      promptByStatus: {
        scrap_recovered: 'Match the stamp to the scrap',
      },
      dialogueByStatus: {
        scrap_recovered: 'stalingradControllerStamp',
      },
    },
    {
      id: CRUMB_CONSTITUTION_ID,
      kind: 'npc',
      name: 'Crumb Constitution Bench',
      zoneId: STATION_ZONE_ID,
      position: {
        x: 682,
        y: 560,
      },
      radius: 64,
      promptByStatus: {
        stamp_matched: 'Declare the crumb constitution',
      },
      dialogueByStatus: {
        stamp_matched: 'stalingradCrumbConstitution',
        completed: 'stalingradConstitutionDeclared',
      },
    },
  ] satisfies readonly StreetInteractable[],
  ambientActors: [
    {
      id: 'ambient_stalingrad_station_regular',
      zoneId: STATION_ZONE_ID,
      position: {
        x: 604,
        y: 430,
      },
      animationId: 'idle',
      depthY: 430,
    },
  ],
  dialogue: {
    stalingradDebateCourt: [
      {
        speaker: 'Station Regular',
        text:
          'If the screen is broken, the delay is honest. If the screen works, that is when you worry.',
      },
      {
        speaker: 'Confused Tourist',
        text:
          'The map says change here, but the machine says nothing and the pigeon looks promoted.',
      },
    ],
    stalingradTruthStampedClue: [
      {
        speaker: 'Crackhead With Ticket Stamps',
        text:
          'Truth is stamped, never spoken. Spoken truth gets delayed between platforms.',
      },
      {
        speaker: 'Pigeon Thought',
        text:
          'Stamped truth must be edible-adjacent. Investigate the official-smelling rectangle.',
      },
    ],
    stalingradCleanerSpray: [
      {
        speaker: 'Cleaner',
        text:
          'Everything not behind the yellow line is disorder until the mop says otherwise.',
      },
    ],
    stalingradRouteScrap: [
      {
        speaker: 'Narrator',
        text:
          'The torn scrap shows a corridor that no public map admits exists.',
      },
    ],
    stalingradControllerStamp: [
      {
        speaker: 'Dropped Stamp',
        text:
          'The ink mark matches the scrap. Official certainty has been leaking from someone\'s pocket.',
      },
    ],
    stalingradCrumbConstitution: [
      {
        speaker: 'Pigeon',
        text:
          'Coo. Coo-coo. Peck. By article one, crumbs are evidence when presented on a bench.',
      },
      {
        speaker: 'Station Regular',
        text:
          'I object, but only to admire the procedure.',
      },
    ],
    stalingradConstitutionDeclared: [
      {
        speaker: 'Narrator',
        text:
          'The station map blinks once, embarrassed, and reveals the hidden controller corridor.',
      },
    ],
  } satisfies Record<string, readonly DialogueLine[]>,
};
