import type {
  ContentPackZone,
  DialogueLine,
  GenericAuthoredQuestDefinition,
  StreetInteractable,
} from '../contentPack';

const CAFE_MARAIS_QUEST_ID = 'cafe_marais_gallery_gaze';
const CATACOMBES_QUEST_ID = 'catacombes_bass_below';
const CATACOMBES_REWARD_ID = 'reward_bone_permit_fragment';
const CAFE_MARAIS_ZONE_ID = 'zone_marais_gallery_terrasse';
const GALLERY_ASSISTANT_ID = 'npc_marais_gallery_assistant';
const FASHIONISTA_CROWD_ID = 'npc_marais_fashionista_crowd';
const ESPRESSO_MOUSTACHE_ID = 'prop_espresso_couture_moustache';
const GALLERY_PLINTH_ID = 'prop_gallery_living_art_plinth';
const RED_INVITATION_RIBBON_ID = 'item_red_invitation_ribbon';
const CAFE_MARAIS_REWARD_ID = 'reward_red_invitation_ribbon';
const CAFE_MARAIS_ROUTE_FLAG_ID = 'marais_gallery_route_open';

export const cafeMaraisGalleryGazeSlice = {
  quest: {
    id: CAFE_MARAIS_QUEST_ID,
    kind: 'generic',
    title: 'Gallery Gaze',
    premise:
      'A clean-city stamp from the Catacombes points to a Le Marais vernissage, but the gallery door accepts only taste, status, and one very convincing pigeon performance.',
    storyArcId: 'the_great_signal_mix_up',
    prerequisiteQuestIds: [CATACOMBES_QUEST_ID],
    initialStatus: 'locked',
    actors: {
      galleryAssistant: GALLERY_ASSISTANT_ID,
      fashionistaCrowd: FASHIONISTA_CROWD_ID,
      espressoMoustache: ESPRESSO_MOUSTACHE_ID,
      livingArtPlinth: GALLERY_PLINTH_ID,
      redInvitationRibbon: RED_INVITATION_RIBBON_ID,
    },
    statusObjectives: [
      {
        status: 'locked',
        text:
          'Recover the Catacombes permit fragment so the clean-city stamp can be traced back above ground.',
      },
      {
        status: 'available',
        text:
          'Find a way past the off-brand gallery door without being treated as street clutter.',
      },
      {
        status: 'disguised',
        text:
          'Wear the espresso foam moustache and approach the plinth like you were invited by concept.',
      },
      {
        status: 'accepted_as_art',
        text:
          'Hold the room\'s gaze long enough to recover the red invitation ribbon.',
      },
      {
        status: 'completed',
        text:
          'The gallery crowd has moved outside, and the ribbon points toward the Seine.',
      },
    ],
    objectives: [
      {
        id: 'unlock_marais_gallery_gaze',
        kind: 'custom',
        text:
          'Use the Catacombes permit fragment to expose the clean-city stamp on the vernissage list.',
        targetId: GALLERY_ASSISTANT_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'collect_espresso_moustache',
        kind: 'collect',
        text:
          'Steal the espresso foam moustache before the cafe staff wipes away your couture credentials.',
        targetId: ESPRESSO_MOUSTACHE_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
      {
        id: 'pose_as_living_art',
        kind: 'interact',
        text:
          'Hop onto the plinth and answer the fashionistas with short, serious coos.',
        targetId: GALLERY_PLINTH_ID,
        initialStatus: 'inactive',
        targetCount: 2,
      },
      {
        id: 'recover_red_invitation_ribbon',
        kind: 'collect',
        text:
          'Take the red invitation ribbon once the room agrees the pigeon belongs inside the frame.',
        targetId: RED_INVITATION_RIBBON_ID,
        initialStatus: 'inactive',
        targetCount: 1,
      },
    ],
    transitions: [
      {
        id: 'unlock_after_catacombes_fragment',
        eventType: 'unlock_marais_gallery',
        fromStatus: 'locked',
        toStatus: 'available',
        conditions: [
          {
            type: 'reward_granted',
            questId: CATACOMBES_QUEST_ID,
            rewardId: CATACOMBES_REWARD_ID,
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'unlock_marais_gallery_gaze',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'collect_espresso_moustache',
            status: 'active',
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'start-quest',
              id: CAFE_MARAIS_QUEST_ID,
              params: {
                sourceQuestId: CATACOMBES_QUEST_ID,
                sourceRewardId: CATACOMBES_REWARD_ID,
              },
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_marais_gallery_unlocked',
            },
          },
        ],
      },
      {
        id: 'collect_espresso_couture_moustache',
        eventType: 'collect_espresso_moustache',
        fromStatus: 'available',
        toStatus: 'disguised',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'collect_espresso_moustache',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'pose_as_living_art',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: ESPRESSO_MOUSTACHE_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_marais_pigeon_disguised_as_couture',
              params: {
                disguiseItemId: ESPRESSO_MOUSTACHE_ID,
              },
            },
          },
        ],
      },
      {
        id: 'pose_on_gallery_plinth',
        eventType: 'pose_on_plinth',
        fromStatus: 'disguised',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'pose_as_living_art',
            amount: 1,
            targetCount: 2,
            completeWhenTargetReached: false,
          },
          {
            type: 'set_quest_flag',
            flagId: GALLERY_PLINTH_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'play-cue',
              id: 'cue_marais_plinth_pose',
            },
          },
        ],
      },
      {
        id: 'answer_fashionista_gaze',
        eventType: 'coo_for_fashionistas',
        fromStatus: 'disguised',
        toStatus: 'accepted_as_art',
        conditions: [
          {
            type: 'objective_progress_at_least',
            objectiveId: 'pose_as_living_art',
            count: 1,
          },
        ],
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'pose_as_living_art',
            amount: 1,
            targetCount: 2,
          },
          {
            type: 'set_objective_status',
            objectiveId: 'recover_red_invitation_ribbon',
            status: 'active',
          },
          {
            type: 'set_quest_flag',
            flagId: 'fashionistas_accept_pigeon_as_art',
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'custom',
              id: 'effect_gallery_guests_move_to_terrasse',
              params: {
                crowdId: FASHIONISTA_CROWD_ID,
                routeOpened: true,
              },
            },
          },
        ],
      },
      {
        id: 'recover_ribbon_and_open_river_hook',
        eventType: 'recover_red_ribbon',
        fromStatus: 'accepted_as_art',
        toStatus: 'completed',
        effects: [
          {
            type: 'advance_objective',
            objectiveId: 'recover_red_invitation_ribbon',
            amount: 1,
            targetCount: 1,
          },
          {
            type: 'grant_reward',
            rewardId: CAFE_MARAIS_REWARD_ID,
            payload: {
              itemId: RED_INVITATION_RIBBON_ID,
              worldFlagId: CAFE_MARAIS_ROUTE_FLAG_ID,
              nextQuestId: 'river_quais_fanfare_signal',
            },
          },
          {
            type: 'set_runtime_flag',
            flagId: CAFE_MARAIS_ROUTE_FLAG_ID,
            value: true,
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'add-item',
              id: RED_INVITATION_RIBBON_ID,
              quantity: 1,
            },
          },
          {
            type: 'emit_content_effect',
            contentEffect: {
              type: 'set-flag',
              id: CAFE_MARAIS_ROUTE_FLAG_ID,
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
              id: 'cue_marais_river_line_revealed',
            },
          },
        ],
      },
    ],
    dialogue: {
      locked: {
        speakerId: GALLERY_ASSISTANT_ID,
        lines: [
          'The list is very clean tonight. Too clean. Bring proof that someone stamped it before I risk a pigeon review.',
        ],
      },
      available: {
        speakerId: FASHIONISTA_CROWD_ID,
        lines: [
          'Is it street disorder, or is it posture? With a moustache, perhaps posture.',
        ],
      },
      disguised: {
        speakerId: GALLERY_ASSISTANT_ID,
        lines: [
          'Do not move like a bird. Move like a question with ankles.',
        ],
      },
      accepted_as_art: {
        speakerId: FASHIONISTA_CROWD_ID,
        lines: [
          'Put a frame around anything and people stop asking if it belongs.',
        ],
      },
      completed: {
        speakerId: GALLERY_ASSISTANT_ID,
        lines: [
          'The ribbon bleeds a river line in espresso. Follow the Seine before the room decides truth was last season.',
        ],
      },
    },
    rewards: [
      {
        id: CAFE_MARAIS_REWARD_ID,
        kind: 'item',
        name: 'Red Invitation Ribbon',
        effectIds: [CAFE_MARAIS_ROUTE_FLAG_ID],
        params: {
          itemId: RED_INVITATION_RIBBON_ID,
          worldFlagId: CAFE_MARAIS_ROUTE_FLAG_ID,
          nextQuestId: 'river_quais_fanfare_signal',
        },
      },
    ],
  } satisfies GenericAuthoredQuestDefinition,
  zones: [
    {
      id: CAFE_MARAIS_ZONE_ID,
      title: 'Le Marais Gallery Terrasse',
      kind: 'city',
      size: {
        width: 1280,
        height: 820,
      },
      spawnPoints: [
        {
          id: 'marais_gallery_arrival',
          position: { x: 160, y: 584, z: 0 },
          facing: 'east',
        },
      ],
      exits: [
        {
          id: 'to_quais_bouquinistes',
          label: 'Quais invitation line',
          position: { x: 1168, y: 584 },
          radius: 82,
          targetZoneId: 'zone_quais_fanfare_bouquinistes',
          targetSpawnPointId: 'quais_fanfare_arrival',
        },
      ],
      blockers: [
        {
          id: 'gallery_front_wall',
          label: 'Gallery Front',
          x: 650,
          y: 170,
          width: 430,
          height: 84,
          color: 0x34283a,
          strokeColor: 0xf4e8d4,
          depthY: 254,
        },
        {
          id: 'marais_cafe_counter',
          label: 'Cafe Counter',
          x: 128,
          y: 204,
          width: 340,
          height: 72,
          color: 0x6d3743,
          strokeColor: 0xf7d6a4,
          depthY: 276,
        },
      ],
      decorativeRects: [
        {
          id: 'vernissage_rope',
          label: 'Vernissage Rope',
          x: 582,
          y: 338,
          width: 470,
          height: 18,
          color: 0xc64040,
          strokeColor: 0x6f2020,
          depthY: 356,
        },
        {
          id: 'terrasse_chair_cluster',
          label: 'Terrasse Chairs',
          x: 194,
          y: 438,
          width: 248,
          height: 132,
          color: 0x2f6f75,
          strokeColor: 0xf0d89a,
          depthY: 570,
        },
        {
          id: 'gallery_plinth_marker',
          label: 'Gallery Plinth',
          x: 736,
          y: 438,
          width: 130,
          height: 74,
          color: 0xf4f0e8,
          strokeColor: 0x6f6671,
          depthY: 512,
        },
      ],
    },
  ] satisfies readonly ContentPackZone[],
  interactables: [
    {
      id: GALLERY_ASSISTANT_ID,
      kind: 'npc',
      name: 'Nico Vernis',
      zoneId: CAFE_MARAIS_ZONE_ID,
      position: { x: 610, y: 390 },
      radius: 70,
      promptByStatus: {
        default: 'ask about the gallery list',
        locked: 'show clean-city proof',
        available: 'ask how to look invited',
        disguised: 'request a serious entrance',
        accepted_as_art: 'ask about the ribbon',
        completed: 'review the river-line clue',
      },
      dialogueByStatus: {
        default: 'maraisGalleryLocked',
        locked: 'maraisGalleryLocked',
        available: 'maraisAssistantAdvice',
        disguised: 'maraisAssistantPlinth',
        accepted_as_art: 'maraisAssistantRibbon',
        completed: 'maraisGalleryCompleted',
      },
    },
    {
      id: FASHIONISTA_CROWD_ID,
      kind: 'npc',
      name: 'Fashionista Crowd',
      zoneId: CAFE_MARAIS_ZONE_ID,
      position: { x: 864, y: 406 },
      radius: 86,
      promptByStatus: {
        default: 'listen to the room agree',
        available: 'study the gaze economy',
        disguised: 'coo like performance art',
        accepted_as_art: 'accept critical approval',
        completed: 'hear outdoor photo gossip',
      },
      dialogueByStatus: {
        default: 'maraisFashionistasDefault',
        available: 'maraisFashionistasNeedDisguise',
        disguised: 'maraisFashionistasCooChoice',
        accepted_as_art: 'maraisFashionistasTruth',
        completed: 'maraisFashionistasAfter',
      },
    },
    {
      id: ESPRESSO_MOUSTACHE_ID,
      kind: 'pickup',
      name: 'Espresso Couture Moustache',
      zoneId: CAFE_MARAIS_ZONE_ID,
      position: { x: 336, y: 476 },
      radius: 56,
      promptByStatus: {
        default: 'inspect foam moustache',
        available: 'steal foam moustache',
        disguised: 'adjust your foam credibility',
        accepted_as_art: 'keep the moustache solemn',
        completed: 'remember your brief fashion era',
      },
      dialogueByStatus: {
        default: 'maraisMoustacheBefore',
        available: 'maraisMoustachePickup',
        disguised: 'maraisMoustacheWorn',
        completed: 'maraisMoustacheAfter',
      },
    },
    {
      id: GALLERY_PLINTH_ID,
      kind: 'flavor',
      name: 'Living Artwork Plinth',
      zoneId: CAFE_MARAIS_ZONE_ID,
      position: { x: 802, y: 492 },
      radius: 64,
      promptByStatus: {
        default: 'inspect empty plinth',
        available: 'admire the suspicious pedestal',
        disguised: 'pose on plinth',
        accepted_as_art: 'hold the room still',
        completed: 'salute the frame',
      },
      dialogueByStatus: {
        default: 'maraisPlinthDefault',
        available: 'maraisPlinthBeforeDisguise',
        disguised: 'maraisPlinthPose',
        accepted_as_art: 'maraisPlinthAccepted',
        completed: 'maraisPlinthAfter',
      },
    },
    {
      id: RED_INVITATION_RIBBON_ID,
      kind: 'pickup',
      name: 'Red Invitation Ribbon',
      zoneId: CAFE_MARAIS_ZONE_ID,
      position: { x: 970, y: 342 },
      radius: 54,
      promptByStatus: {
        default: 'inspect red ribbon',
        locked: 'wait for proof from below',
        available: 'notice the guarded ribbon',
        disguised: 'stay in character near ribbon',
        accepted_as_art: 'recover red ribbon',
        completed: 'trace the espresso river line',
      },
      dialogueByStatus: {
        default: 'maraisRibbonDefault',
        available: 'maraisRibbonGuarded',
        disguised: 'maraisRibbonAlmost',
        accepted_as_art: 'maraisRibbonPickup',
        completed: 'maraisRibbonAfter',
      },
    },
  ] satisfies readonly StreetInteractable[],
  ambientActors: [
    {
      id: 'ambient_marais_terrasse_cat',
      zoneId: CAFE_MARAIS_ZONE_ID,
      position: {
        x: 336,
        y: 476,
      },
      animationId: 'walk',
      depthY: 476,
    },
  ],
  dialogue: {
    maraisGalleryLocked: [
      {
        speaker: 'Nico Vernis',
        text:
          'Tonight is a private opening. Also public enough to exclude anything with excellent claws.',
      },
      {
        speaker: 'Nico Vernis',
        text:
          'Bring proof from the stamped underground file and I can misread the rules with confidence.',
      },
    ],
    maraisAssistantAdvice: [
      {
        speaker: 'Nico Vernis',
        text:
          'The room accepts truth after accessories. Try the espresso cup. It has made stronger arguments than most critics.',
      },
    ],
    maraisAssistantPlinth: [
      {
        speaker: 'Nico Vernis',
        text:
          'Excellent. Now become still, expensive, and impossible to clean without a grant.',
      },
    ],
    maraisAssistantRibbon: [
      {
        speaker: 'Nico Vernis',
        text:
          'The ribbon is yours if everyone keeps calling you intentional.',
      },
    ],
    maraisGalleryCompleted: [
      {
        speaker: 'Nico Vernis',
        text:
          'Espresso turned the ribbon ink into a river line. The Seine has opinions about this stamp.',
      },
    ],
    maraisFashionistasDefault: [
      {
        speaker: 'Fashionista Crowd',
        text:
          'A pigeon near the door is nuisance. A pigeon on a plinth is an inquiry.',
      },
    ],
    maraisFashionistasNeedDisguise: [
      {
        speaker: 'Fashionista Crowd',
        text:
          'It lacks a silhouette. Or perhaps the silhouette lacks discourse.',
      },
    ],
    maraisFashionistasCooChoice: [
      {
        speaker: 'Fashionista Crowd',
        text:
          'Such restraint. Such crumbs of interiority. We agree this is truth until the canapes arrive.',
      },
    ],
    maraisFashionistasTruth: [
      {
        speaker: 'Fashionista Crowd',
        text:
          'Put a frame around anything and people stop asking if it belongs.',
      },
    ],
    maraisFashionistasAfter: [
      {
        speaker: 'Fashionista Crowd',
        text:
          'We are photographing the absence of the pigeon now. It may be even more present.',
      },
    ],
    maraisMoustacheBefore: [
      {
        speaker: 'Narrator',
        text:
          'Foam clings to the espresso cup in the shape of status, or possibly dairy.',
      },
    ],
    maraisMoustachePickup: [
      {
        speaker: 'Narrator',
        text:
          'You acquire a moustache so temporary it can only be fashion.',
      },
    ],
    maraisMoustacheWorn: [
      {
        speaker: 'Narrator',
        text:
          'The moustache trembles with borrowed seriousness.',
      },
    ],
    maraisMoustacheAfter: [
      {
        speaker: 'Narrator',
        text:
          'A faint espresso ring marks where your reputation briefly perched.',
      },
    ],
    maraisPlinthDefault: [
      {
        speaker: 'Narrator',
        text:
          'The plinth is empty in the loud way expensive empty things can be.',
      },
    ],
    maraisPlinthBeforeDisguise: [
      {
        speaker: 'Narrator',
        text:
          'Without a disguise, this is a pedestal. With one, perhaps it becomes evidence.',
      },
    ],
    maraisPlinthPose: [
      {
        speaker: 'Narrator',
        text:
          'You pose. The room searches for a reason and finds several, all wearing black.',
      },
    ],
    maraisPlinthAccepted: [
      {
        speaker: 'Narrator',
        text:
          'The room has decided you are real because it has decided to admire you.',
      },
    ],
    maraisPlinthAfter: [
      {
        speaker: 'Narrator',
        text:
          'The plinth looks smaller now that it has survived a pigeon.',
      },
    ],
    maraisRibbonDefault: [
      {
        speaker: 'Narrator',
        text:
          'A red ribbon guards the vernissage list like a tiny velvet decree.',
      },
    ],
    maraisRibbonGuarded: [
      {
        speaker: 'Narrator',
        text:
          'The ribbon bears the same clean-city stamp as the Catacombes fragment.',
      },
    ],
    maraisRibbonAlmost: [
      {
        speaker: 'Narrator',
        text:
          'The ribbon is close. So is discovery. Maintain moustache discipline.',
      },
    ],
    maraisRibbonPickup: [
      {
        speaker: 'Narrator',
        text:
          'The ribbon comes loose. Espresso darkens its edge into a tiny river mark.',
      },
    ],
    maraisRibbonAfter: [
      {
        speaker: 'Narrator',
        text:
          'The river mark points away from the gallery and toward louder public truth.',
      },
    ],
  } satisfies Record<string, readonly DialogueLine[]>,
};
