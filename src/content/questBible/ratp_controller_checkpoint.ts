import type {
  AmbientActorDefinition,
  ContentPackZone,
  DialogueLine,
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../contentPack';

const QUEST_ID = 'ratp_controller_checkpoint';
const STALINGRAD_QUEST_ID = 'stalingrad_crumb_constitution';
const STALINGRAD_REWARD_ID = 'reward_stalingrad_hidden_corridor';
const CHECKPOINT_ZONE_ID = 'ratp_controller_corridor';
const CONTROLLER_SERGE_ID = 'npc_controller_serge';
const VALIDATOR_BUTTON_ID = 'prop_checkpoint_validator_button';
const DECOY_TICKET_ID = 'item_metro_decoy_ticket';
const CONFISCATED_TAGS_ID = 'item_confiscated_route_tags';
const INSPECTION_CONES_ID = 'prop_inspection_cone_lane';
const CLIPBOARD_ID = 'prop_republique_clipboard';
const REWARD_ID = 'reward_metro_decoy_ticket';
const ROUTE_TAGS_FLAG_ID = 'ratp_route_tags_recovered';
const PATROLS_THINNED_FLAG_ID = 'metro_controller_patrols_thinned';

export const ratpControllerCheckpointSlice: {
  readonly quest: GenericAuthoredQuestDefinition;
  readonly zones: readonly ContentPackZone[];
  readonly interactables: readonly StreetInteractable[];
  readonly ambientActors?: readonly AmbientActorDefinition[];
  readonly dialogue: Record<string, readonly DialogueLine[]>;
} = {
  quest: {
    id: QUEST_ID,
    kind: 'generic',
    title: 'Controller Checkpoint',
    premise:
      'In a narrow metro corridor, RATP controllers are validating tickets, stroller wheels, busker permits, and one suspiciously mobile pigeon category.',
    storyArcId: 'the_great_signal_mix_up',
    prerequisiteQuestIds: [STALINGRAD_QUEST_ID],
    initialStatus: 'locked',
    actors: {
      controller: CONTROLLER_SERGE_ID,
      validatorButton: VALIDATOR_BUTTON_ID,
      decoyTicket: DECOY_TICKET_ID,
      inspectionCones: INSPECTION_CONES_ID,
      confiscatedTags: CONFISCATED_TAGS_ID,
      clipboard: CLIPBOARD_ID,
    },
    statusObjectives: [
      {
        status: 'locked',
        text:
          'Reveal the hidden Stalingrad controller corridor before approaching the RATP checkpoint.',
      },
      {
        status: 'available',
        text:
          'Enter the checkpoint and learn which rule cannot classify a pigeon.',
      },
      {
        status: 'validator_pecked',
        text:
          'Create a decoy validation record with the bottle-cap ticket.',
      },
      {
        status: 'decoy_validated',
        text:
          'Shadow commuters through the cone lane and recover the confiscated route tags.',
      },
      {
        status: 'tags_recovered',
        text:
          'Read the reassignment clipboard to find the next pressure point.',
      },
      {
        status: 'completed',
        text:
          'Recovered route tags point above ground toward the Republique strike.',
      },
    ],
    objectives: [
      {
        id: 'press_validator_button',
        kind: 'interact',
        text:
          'Peck the validator button while the controllers debate whether beaks count as hands.',
        targetId: VALIDATOR_BUTTON_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'validate_decoy_ticket',
        kind: 'use-item',
        text:
          'Swap in the bottle-cap decoy ticket so the checkpoint validates an object with more bureaucracy than crumbs.',
        targetId: DECOY_TICKET_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'cross_inspection_cones',
        kind: 'interact',
        text:
          'Shadow a commuter group through the inspection cones without becoming an unvalidated passenger category.',
        targetId: INSPECTION_CONES_ID,
        initialStatus: 'inactive',
        targetCount: 2,
      },
      {
        id: 'recover_route_tags',
        kind: 'collect',
        text:
          'Recover the confiscated route tags from the checkpoint tray.',
        targetId: CONFISCATED_TAGS_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'read_republique_clipboard',
        kind: 'interact',
        text:
          'Read the controller reassignment clipboard and find where the rules are moving next.',
        targetId: CLIPBOARD_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
    ],
    transitions: [
      {
        id: 'unlock_after_stalingrad_corridor',
        eventType: 'unlock_ratp_checkpoint',
        fromStatus: 'locked',
        toStatus: 'available',
        conditions: [
          {
            type: 'reward_granted',
            questId: STALINGRAD_QUEST_ID,
            rewardId: STALINGRAD_REWARD_ID,
          },
        ],
        effects: [
          {
            type: 'set_objective_status',
            objectiveId: 'press_validator_button',
            status: 'active',
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'start-quest',
              id: QUEST_ID,
              params: {
                sourceQuestId: STALINGRAD_QUEST_ID,
                routeId: 'hidden_controller_corridor',
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_ratp_checkpoint_unlocked',
            },
          },
        ],
      },
      {
        id: 'press_validator_button',
        eventType: 'press_validator_button',
        fromStatus: 'available',
        toStatus: 'validator_pecked',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'press_validator_button',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'validate_decoy_ticket',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: VALIDATOR_BUTTON_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_validator_pecked',
            },
          },
        ],
      },
      {
        id: 'validate_decoy_ticket',
        eventType: 'validate_decoy_ticket',
        fromStatus: 'validator_pecked',
        toStatus: 'decoy_validated',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'validate_decoy_ticket',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'cross_inspection_cones',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: DECOY_TICKET_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'add-item',
              id: DECOY_TICKET_ID,
              quantity: 1,
            },
          },
        ],
      },
      {
        id: 'shadow_commuter_group',
        eventType: 'shadow_commuter_group',
        fromStatus: 'decoy_validated',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'cross_inspection_cones',
            amount: 1,
            targetCount: 2,
            completeWhenTargetReached: false,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_commuter_shadow_window',
              params: {
                coneLaneId: INSPECTION_CONES_ID,
              },
            },
          },
        ],
      },
      {
        id: 'cross_inspection_cones',
        eventType: 'cross_inspection_cones',
        fromStatus: 'decoy_validated',
        conditions: [
          {
            type: 'objective_progress_at_least',
            objectiveId: 'cross_inspection_cones',
            count: 1,
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'cross_inspection_cones',
            amount: 1,
            targetCount: 2,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'recover_route_tags',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: INSPECTION_CONES_ID,
            value: true,
          },
        ],
      },
      {
        id: 'recover_confiscated_route_tags',
        eventType: 'recover_route_tags',
        fromStatus: 'decoy_validated',
        toStatus: 'tags_recovered',
        conditions: [
          {
            type: 'objective_status',
            objectiveId: 'cross_inspection_cones',
            status: 'completed',
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'recover_route_tags',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'read_republique_clipboard',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: CONFISCATED_TAGS_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'add-item',
              id: CONFISCATED_TAGS_ID,
              quantity: 1,
            },
          },
        ],
      },
      {
        id: 'read_republique_clipboard',
        eventType: 'read_republique_clipboard',
        fromStatus: 'tags_recovered',
        toStatus: 'completed',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'read_republique_clipboard',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'grant_reward',
            rewardId: REWARD_ID,
            payload: {
              itemId: DECOY_TICKET_ID,
              worldFlagId: ROUTE_TAGS_FLAG_ID,
              nextQuestId: 'republique_president_strike',
            },
          },
          {
            type: 'set_runtime_flag',
            flagId: ROUTE_TAGS_FLAG_ID,
            value: true,
          },
          {
            type: 'set_runtime_flag',
            flagId: PATROLS_THINNED_FLAG_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: ROUTE_TAGS_FLAG_ID,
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
              id: 'effect_metro_controller_patrols_thinned',
              params: {
                patrolFlagId: PATROLS_THINNED_FLAG_ID,
                nextRoute: 'republique_president_strike',
              },
            },
          },
        ],
      },
    ],
    storyBeats: [
      {
        id: 'ratp_arrival_unvalidated_life',
        status: 'available',
        title: 'Unvalidated Passenger Category',
        summary:
          'The checkpoint can classify every ticket except the living thing carrying the route.',
        stakeId: 'justice_when_rules_cannot_recognize_life',
        dialogueIds: ['ratpCheckpointArrival'],
      },
      {
        id: 'ratp_reward_route_tags',
        status: 'completed',
        title: 'Rules Reassigned',
        summary:
          'Recovered route tags and a tired clipboard point to Republique.',
        stakeId: 'justice_when_rules_cannot_recognize_life',
        dialogueIds: ['ratpClipboardRepublique'],
      },
    ],
    dialogue: {
      locked: {
        speakerId: CONTROLLER_SERGE_ID,
        lines: [
          'This corridor is not open until Stalingrad produces the appropriate impossible stamp.',
        ],
      },
      available: {
        speakerId: CONTROLLER_SERGE_ID,
        lines: [
          'Ticket, pass, stroller wheel, busker permit... pigeon-shaped passenger category pending.',
        ],
      },
      validator_pecked: {
        speakerId: VALIDATOR_BUTTON_ID,
        lines: [
          'The validator accepts the peck with a beep that sounds legally uncertain.',
        ],
      },
      decoy_validated: {
        speakerId: DECOY_TICKET_ID,
        lines: [
          'The bottle cap now has more validation history than the average tourist.',
        ],
      },
      tags_recovered: {
        speakerId: CLIPBOARD_ID,
        lines: [
          'Extra staff reassigned to Republique. Bring cones, stamps, and patience.',
        ],
      },
      completed: {
        speakerId: CONTROLLER_SERGE_ID,
        lines: [
          'The rulebook cannot identify you, so it has decided you are someone else\'s problem.',
        ],
      },
    },
    rewards: [
      {
        id: REWARD_ID,
        kind: 'item',
        name: 'Metro Decoy Ticket',
        effectIds: [ROUTE_TAGS_FLAG_ID, PATROLS_THINNED_FLAG_ID],
        params: {
          itemId: DECOY_TICKET_ID,
          worldFlagId: ROUTE_TAGS_FLAG_ID,
          patrolFlagId: PATROLS_THINNED_FLAG_ID,
          nextQuestId: 'republique_president_strike',
        },
      },
    ],
  } satisfies GenericAuthoredQuestDefinition,
  zones: [
    {
      id: CHECKPOINT_ZONE_ID,
      title: 'RATP Controller Corridor',
      kind: 'metro',
      size: {
        width: 1240,
        height: 760,
      },
      spawnPoints: [
        {
          id: 'from_stalingrad',
          position: {
            x: 140,
            y: 542,
            z: 0,
          },
          facing: 'east',
        },
        {
          id: 'to_republique_route',
          position: {
            x: 1086,
            y: 342,
            z: 0,
          },
          facing: 'east',
        },
      ],
      exits: [
        {
          id: 'to_stalingrad_ticket_court',
          label: 'Back to Stalingrad',
          position: {
            x: 118,
            y: 542,
          },
          radius: 74,
          targetZoneId: 'stalingrad_ticket_court',
          targetSpawnPointId: 'from_controller_corridor',
        },
        {
          id: 'to_republique_strike_route',
          label: 'Republique route',
          position: {
            x: 1108,
            y: 342,
          },
          radius: 72,
          targetZoneId: 'place_republique_strike',
          targetSpawnPointId: 'from_metro_route_tags',
        },
      ],
      blockers: [
        {
          id: 'north_corridor_wall',
          x: 0,
          y: 0,
          width: 1240,
          height: 66,
          color: 0x1b2430,
          depthY: 66,
        },
        {
          id: 'south_corridor_wall',
          x: 0,
          y: 694,
          width: 1240,
          height: 66,
          color: 0x1b2430,
          depthY: 760,
        },
        {
          id: 'west_service_door',
          label: 'Stalingrad',
          x: 0,
          y: 0,
          width: 54,
          height: 760,
          color: 0x1b2430,
          depthY: 760,
        },
        {
          id: 'east_barrier_gate',
          label: 'Republique',
          x: 1186,
          y: 0,
          width: 54,
          height: 760,
          color: 0x1b2430,
          depthY: 760,
        },
        {
          id: 'checkpoint_table',
          label: 'Confiscated tags',
          x: 768,
          y: 274,
          width: 174,
          height: 84,
          color: 0x6d5b4a,
          strokeColor: 0x2c2520,
          depthY: 358,
        },
        {
          id: 'validator_pillar',
          label: 'Validator',
          x: 382,
          y: 366,
          width: 72,
          height: 116,
          color: 0x4a7588,
          strokeColor: 0xf0cf72,
          depthY: 482,
        },
        {
          id: 'inspection_cone_cluster',
          label: 'Inspection cones',
          x: 560,
          y: 458,
          width: 166,
          height: 78,
          color: 0xc95f35,
          strokeColor: 0x642d20,
          depthY: 536,
        },
      ],
      decorativeRects: [
        {
          id: 'corridor_floor',
          x: 54,
          y: 66,
          width: 1132,
          height: 628,
          color: 0x56606d,
          depthY: 1,
        },
        {
          id: 'inspection_lane',
          x: 248,
          y: 500,
          width: 650,
          height: 64,
          color: 0x39424d,
          strokeColor: 0xf0cf72,
          depthY: 564,
        },
        {
          id: 'controller_notice_board',
          label: 'CONTROLE',
          x: 216,
          y: 128,
          width: 210,
          height: 80,
          color: 0xe4d7b3,
          strokeColor: 0x293241,
          depthY: 208,
        },
        {
          id: 'republique_clipboard_glint',
          x: 948,
          y: 236,
          width: 52,
          height: 38,
          color: 0xf0cf72,
          strokeColor: 0x5f4c28,
          depthY: 274,
        },
        {
          id: 'checkpoint_exit_shadow',
          x: 1038,
          y: 278,
          width: 148,
          height: 132,
          color: 0x17202b,
          strokeColor: 0x4a5260,
          depthY: 410,
        },
      ],
    },
  ] satisfies readonly ContentPackZone[],
  interactables: [
    {
      id: CONTROLLER_SERGE_ID,
      kind: 'npc',
      name: 'Controller Serge',
      zoneId: CHECKPOINT_ZONE_ID,
      position: {
        x: 660,
        y: 334,
      },
      radius: 66,
      promptByStatus: {
        available: 'Approach the ticket inspection',
        completed: 'Ask about pigeon passenger categories',
      },
      dialogueByStatus: {
        available: 'ratpCheckpointArrival',
        completed: 'ratpControllerAftermath',
      },
    },
    {
      id: VALIDATOR_BUTTON_ID,
      kind: 'flavor',
      name: 'Validator Button',
      zoneId: CHECKPOINT_ZONE_ID,
      position: {
        x: 418,
        y: 356,
      },
      radius: 48,
      promptByStatus: {
        available: 'Peck the validator button',
      },
      dialogueByStatus: {
        available: 'ratpValidatorButton',
      },
    },
    {
      id: DECOY_TICKET_ID,
      kind: 'pickup',
      name: 'Bottle-Cap Decoy Ticket',
      zoneId: CHECKPOINT_ZONE_ID,
      position: {
        x: 512,
        y: 588,
      },
      radius: 42,
      promptByStatus: {
        validator_pecked: 'Validate the decoy ticket',
      },
      dialogueByStatus: {
        validator_pecked: 'ratpDecoyTicket',
      },
    },
    {
      id: INSPECTION_CONES_ID,
      kind: 'flavor',
      name: 'Inspection Cone Lane',
      zoneId: CHECKPOINT_ZONE_ID,
      position: {
        x: 646,
        y: 552,
      },
      radius: 76,
      promptByStatus: {
        decoy_validated: 'Shadow commuters through the cones',
      },
      dialogueByStatus: {
        decoy_validated: 'ratpInspectionCones',
      },
    },
    {
      id: CONFISCATED_TAGS_ID,
      kind: 'pickup',
      name: 'Confiscated Route Tags',
      zoneId: CHECKPOINT_ZONE_ID,
      position: {
        x: 840,
        y: 254,
      },
      radius: 48,
      promptByStatus: {
        decoy_validated: 'Recover the route tags',
      },
      dialogueByStatus: {
        decoy_validated: 'ratpRouteTags',
      },
    },
    {
      id: CLIPBOARD_ID,
      kind: 'flavor',
      name: 'Republique Reassignment Clipboard',
      zoneId: CHECKPOINT_ZONE_ID,
      position: {
        x: 970,
        y: 250,
      },
      radius: 48,
      promptByStatus: {
        tags_recovered: 'Read the reassignment clipboard',
      },
      dialogueByStatus: {
        tags_recovered: 'ratpClipboardRepublique',
      },
    },
  ] satisfies readonly StreetInteractable[],
  ambientActors: [
    {
      id: 'ambient_ratp_checkpoint_rat',
      zoneId: CHECKPOINT_ZONE_ID,
      position: {
        x: 970,
        y: 250,
      },
      animationId: 'walk',
      depthY: 250,
    },
  ],
  dialogue: {
    ratpCheckpointArrival: [
      {
        speaker: 'Controller Serge',
        text:
          'Ticket, pass, stroller wheel, busker permit. Pigeon... one moment, the category table is loading emotionally.',
      },
      {
        speaker: 'Commuter',
        text:
          'Let the bird through. It has made better eye contact with the validator than most of us.',
      },
    ],
    ratpValidatorButton: [
      {
        speaker: 'Validator',
        text:
          'Beep. The machine accepts the peck and refuses to explain its legal theory.',
      },
    ],
    ratpDecoyTicket: [
      {
        speaker: 'Narrator',
        text:
          'The bottle cap receives a validation sound and immediately develops institutional confidence.',
      },
    ],
    ratpInspectionCones: [
      {
        speaker: 'Tired Controller',
        text:
          'If it moves with the commuter group, validate the group. I have been standing since Nation.',
      },
    ],
    ratpRouteTags: [
      {
        speaker: 'Narrator',
        text:
          'The confiscated tags smell like ink, protest dust, and a route nobody wanted pigeons to know.',
      },
    ],
    ratpClipboardRepublique: [
      {
        speaker: 'Clipboard',
        text:
          'Extra staff reassigned to Republique strike route. Reason: civic noise, route tags, suspicious bird logistics.',
      },
    ],
    ratpControllerAftermath: [
      {
        speaker: 'Controller Serge',
        text:
          'The rules did not recognize you. This is not permission, but it is administratively similar.',
      },
    ],
  } satisfies Record<string, readonly DialogueLine[]>,
};
