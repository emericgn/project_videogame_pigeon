import type { ContentPackData } from '../contentPack';
import {
  CRUMB_COURIER_QUEST_ID,
  CRUMB_COURIER_REWARD_ID,
  CRUMB_COURIER_TAG_ID,
  FIRST_PLAYABLE_CONTENT_PACK_ID,
  FIRST_PLAYABLE_SPAWN_ID,
  FIRST_PLAYABLE_ZONE_ID,
  METRO_ZONE_ID,
  NATURE_ZONE_ID,
  RESTAURANT_ZONE_ID,
  TERRACE_QUEST_ID,
  TERRACE_REWARD_ID,
  TERRACE_ROUTE_OPEN_FLAG_ID,
  TERRACE_SCORE_ID,
  TERRACE_STRIKE_STEWARD_ID,
  TERRACE_TABLE_TWELVE_STAND_ID,
  TERRACE_UMBRELLA_COVER_ID,
} from '../firstPlayableIds';
import { questBibleSlices } from '../questBible';

export const firstPlayablePack = {
  schemaVersion: '0.1.0',
  kind: 'content-pack',
  id: FIRST_PLAYABLE_CONTENT_PACK_ID,
  version: '0.1.0',
  title: 'Rue des Miettes First Playable',
  defaultLocale: 'en',
  start: {
    zoneId: FIRST_PLAYABLE_ZONE_ID,
    spawnPointId: FIRST_PLAYABLE_SPAWN_ID,
    questIds: [
      CRUMB_COURIER_QUEST_ID,
      TERRACE_QUEST_ID,
      ...questBibleSlices.map((slice) => slice.quest.id),
    ],
  },
  zones: [
    {
      id: FIRST_PLAYABLE_ZONE_ID,
      title: 'Rue des Miettes',
      kind: 'city',
      size: {
        width: 1600,
        height: 960,
      },
      spawnPoints: [
        {
          id: FIRST_PLAYABLE_SPAWN_ID,
          position: {
            x: 380,
            y: 690,
            z: 0,
          },
          facing: 'east',
        },
        {
          id: 'from_metro',
          position: {
            x: 1390,
            y: 538,
            z: 0,
          },
          facing: 'west',
        },
        {
          id: 'from_restaurant',
          position: {
            x: 574,
            y: 426,
            z: 0,
          },
          facing: 'south',
        },
        {
          id: 'from_nature',
          position: {
            x: 1328,
            y: 824,
            z: 0,
          },
          facing: 'west',
        },
      ],
      exits: [
        {
          id: 'to_metro_platform',
          label: 'Metro stairs',
          position: {
            x: 1438,
            y: 522,
          },
          radius: 82,
          targetZoneId: METRO_ZONE_ID,
          targetSpawnPointId: 'from_city',
        },
        {
          id: 'to_bistro',
          label: 'Cafe door',
          position: {
            x: 596,
            y: 344,
          },
          radius: 52,
          targetZoneId: RESTAURANT_ZONE_ID,
          targetSpawnPointId: 'from_city',
        },
        {
          id: 'to_square_plume',
          label: 'Park gate',
          position: {
            x: 1340,
            y: 826,
          },
          radius: 82,
          targetZoneId: NATURE_ZONE_ID,
          targetSpawnPointId: 'from_city',
        },
      ],
      blockers: [
        {
          id: 'cafe_building',
          label: 'Cafe Miettes',
          x: 118,
          y: 106,
          width: 412,
          height: 224,
          color: 0xf0c17d,
          strokeColor: 0x8d4a36,
          depthY: 330,
        },
        {
          id: 'cafe_counter',
          x: 232,
          y: 342,
          width: 184,
          height: 44,
          color: 0x8d4a36,
          strokeColor: 0x522e29,
          depthY: 386,
        },
        {
          id: 'table_left',
          x: 548,
          y: 560,
          width: 76,
          height: 58,
          color: 0x7f4f3f,
          strokeColor: 0x2e2830,
          depthY: 618,
        },
        {
          id: 'table_right',
          x: 684,
          y: 618,
          width: 84,
          height: 62,
          color: 0x7f4f3f,
          strokeColor: 0x2e2830,
          depthY: 680,
        },
        {
          id: 'newspaper_kiosk',
          label: 'Le Kiosque',
          x: 1110,
          y: 292,
          width: 212,
          height: 180,
          color: 0x4f7f8e,
          strokeColor: 0x263e52,
          depthY: 472,
        },
        {
          id: 'fountain_rim',
          label: 'Fontaine',
          x: 1038,
          y: 650,
          width: 240,
          height: 116,
          color: 0x7397a6,
          strokeColor: 0x335263,
          depthY: 766,
        },
        {
          id: 'north_barrier',
          x: 0,
          y: 0,
          width: 1600,
          height: 72,
          color: 0x263346,
          depthY: 72,
        },
        {
          id: 'south_barrier',
          x: 0,
          y: 890,
          width: 1600,
          height: 70,
          color: 0x263346,
          depthY: 960,
        },
        {
          id: 'west_barrier',
          x: 0,
          y: 0,
          width: 56,
          height: 960,
          color: 0x263346,
          depthY: 960,
        },
        {
          id: 'east_barrier',
          x: 1544,
          y: 0,
          width: 56,
          height: 960,
          color: 0x263346,
          depthY: 960,
        },
      ],
      decorativeRects: [
        {
          id: 'street_lane',
          x: 0,
          y: 370,
          width: 1600,
          height: 278,
          color: 0x6f7480,
          depthY: 2,
        },
        {
          id: 'street_edge_north',
          x: 0,
          y: 360,
          width: 1600,
          height: 16,
          color: 0x424b58,
          depthY: 3,
        },
        {
          id: 'street_edge_south',
          x: 0,
          y: 642,
          width: 1600,
          height: 24,
          color: 0x424b58,
          depthY: 3,
        },
        {
          id: 'park_strip',
          x: 0,
          y: 790,
          width: 1600,
          height: 100,
          color: 0x8ab48f,
          depthY: 4,
        },
        {
          id: 'terrace_awning',
          x: 92,
          y: 82,
          width: 462,
          height: 34,
          color: 0xb84d45,
          strokeColor: 0x7c2f34,
          depthY: 116,
        },
        {
          id: 'street_crossing_a',
          x: 820,
          y: 540,
          width: 54,
          height: 224,
          color: 0xf2f0dc,
          depthY: 764,
        },
        {
          id: 'street_crossing_b',
          x: 918,
          y: 540,
          width: 54,
          height: 224,
          color: 0xf2f0dc,
          depthY: 764,
        },
        {
          id: 'street_crossing_c',
          x: 1016,
          y: 540,
          width: 54,
          height: 224,
          color: 0xf2f0dc,
          depthY: 764,
        },
        {
          id: 'kiosk_canopy',
          x: 1084,
          y: 250,
          width: 264,
          height: 48,
          color: 0xdbb74d,
          strokeColor: 0x76522a,
          depthY: 298,
        },
        {
          id: 'metro_stair_stripes',
          x: 1378,
          y: 486,
          width: 120,
          height: 70,
          color: 0x303946,
          strokeColor: 0xf0cf72,
          depthY: 556,
        },
        {
          id: 'park_gate_tiles',
          x: 1280,
          y: 788,
          width: 132,
          height: 60,
          color: 0xd7cfaa,
          strokeColor: 0x5d714c,
          depthY: 848,
        },
      ],
    },
    {
      id: METRO_ZONE_ID,
      title: 'Cite Station Platform',
      kind: 'metro',
      size: {
        width: 1280,
        height: 780,
      },
      spawnPoints: [
        {
          id: 'from_city',
          position: {
            x: 168,
            y: 540,
            z: 0,
          },
          facing: 'east',
        },
      ],
      exits: [
        {
          id: 'to_rue_des_miettes',
          label: 'Street stairs',
          position: {
            x: 138,
            y: 540,
          },
          radius: 86,
          targetZoneId: FIRST_PLAYABLE_ZONE_ID,
          targetSpawnPointId: 'from_metro',
        },
      ],
      blockers: [
        {
          id: 'north_wall',
          x: 0,
          y: 0,
          width: 1280,
          height: 72,
          color: 0x18202b,
          depthY: 72,
        },
        {
          id: 'south_wall',
          x: 0,
          y: 708,
          width: 1280,
          height: 72,
          color: 0x18202b,
          depthY: 780,
        },
        {
          id: 'west_wall',
          x: 0,
          y: 0,
          width: 56,
          height: 780,
          color: 0x18202b,
          depthY: 780,
        },
        {
          id: 'east_wall',
          x: 1224,
          y: 0,
          width: 56,
          height: 780,
          color: 0x18202b,
          depthY: 780,
        },
        {
          id: 'track_trench',
          label: 'Tracks',
          x: 360,
          y: 502,
          width: 690,
          height: 126,
          color: 0x232a33,
          strokeColor: 0x0f141b,
          depthY: 628,
        },
        {
          id: 'ticket_gate',
          label: 'Tickets',
          x: 212,
          y: 282,
          width: 72,
          height: 190,
          color: 0xb9a56c,
          strokeColor: 0x4b3d2e,
          depthY: 472,
        },
      ],
      decorativeRects: [
        {
          id: 'platform_floor',
          x: 56,
          y: 154,
          width: 1168,
          height: 548,
          color: 0x4f5865,
          depthY: 1,
        },
        {
          id: 'platform_edge',
          x: 320,
          y: 474,
          width: 770,
          height: 18,
          color: 0xf0cf72,
          depthY: 492,
        },
        {
          id: 'rail_left',
          x: 394,
          y: 534,
          width: 596,
          height: 10,
          color: 0x9ba4aa,
          depthY: 544,
        },
        {
          id: 'rail_right',
          x: 394,
          y: 586,
          width: 596,
          height: 10,
          color: 0x9ba4aa,
          depthY: 596,
        },
        {
          id: 'poster_a',
          label: 'METRO',
          x: 610,
          y: 106,
          width: 146,
          height: 86,
          color: 0xe4d7b3,
          strokeColor: 0x293241,
          depthY: 192,
        },
        {
          id: 'poster_b',
          label: 'SORTIE',
          x: 798,
          y: 106,
          width: 146,
          height: 86,
          color: 0xb84d45,
          strokeColor: 0x293241,
          depthY: 192,
        },
      ],
    },
    {
      id: RESTAURANT_ZONE_ID,
      title: 'Bistro Crumbs Interior',
      kind: 'restaurant',
      size: {
        width: 1100,
        height: 760,
      },
      spawnPoints: [
        {
          id: 'from_city',
          position: {
            x: 154,
            y: 610,
            z: 0,
          },
          facing: 'east',
        },
      ],
      exits: [
        {
          id: 'to_rue_des_miettes',
          label: 'Terrace door',
          position: {
            x: 114,
            y: 610,
          },
          radius: 82,
          targetZoneId: FIRST_PLAYABLE_ZONE_ID,
          targetSpawnPointId: 'from_restaurant',
        },
      ],
      blockers: [
        {
          id: 'north_wall',
          x: 0,
          y: 0,
          width: 1100,
          height: 70,
          color: 0x4d2f2b,
          depthY: 70,
        },
        {
          id: 'south_wall',
          x: 0,
          y: 700,
          width: 1100,
          height: 60,
          color: 0x4d2f2b,
          depthY: 760,
        },
        {
          id: 'west_wall',
          x: 0,
          y: 0,
          width: 56,
          height: 760,
          color: 0x4d2f2b,
          depthY: 760,
        },
        {
          id: 'east_wall',
          x: 1044,
          y: 0,
          width: 56,
          height: 760,
          color: 0x4d2f2b,
          depthY: 760,
        },
        {
          id: 'service_counter',
          label: 'Counter',
          x: 666,
          y: 170,
          width: 246,
          height: 76,
          color: 0x84543c,
          strokeColor: 0x2e2830,
          depthY: 246,
        },
        {
          id: 'table_round_a',
          x: 340,
          y: 318,
          width: 88,
          height: 70,
          color: 0x70463c,
          strokeColor: 0x2e2830,
          depthY: 388,
        },
        {
          id: 'table_round_b',
          x: 560,
          y: 474,
          width: 98,
          height: 74,
          color: 0x70463c,
          strokeColor: 0x2e2830,
          depthY: 548,
        },
        {
          id: 'menu_stand',
          label: 'Menu',
          x: 218,
          y: 154,
          width: 72,
          height: 112,
          color: 0xf4efe0,
          strokeColor: 0x3b3a34,
          depthY: 266,
        },
      ],
      decorativeRects: [
        {
          id: 'tile_floor',
          x: 56,
          y: 70,
          width: 988,
          height: 630,
          color: 0xd8a866,
          depthY: 1,
        },
        {
          id: 'floor_runner',
          x: 126,
          y: 548,
          width: 820,
          height: 82,
          color: 0xb84d45,
          strokeColor: 0x7c2f34,
          depthY: 630,
        },
        {
          id: 'kitchen_pass',
          x: 644,
          y: 112,
          width: 290,
          height: 36,
          color: 0xf2f0dc,
          strokeColor: 0x8d4a36,
          depthY: 148,
        },
        {
          id: 'crumb_trail',
          x: 178,
          y: 450,
          width: 312,
          height: 24,
          color: 0xf0cf72,
          depthY: 474,
        },
      ],
    },
    {
      id: NATURE_ZONE_ID,
      title: 'Square Plume Park',
      kind: 'nature',
      size: {
        width: 1400,
        height: 900,
      },
      spawnPoints: [
        {
          id: 'from_city',
          position: {
            x: 170,
            y: 760,
            z: 0,
          },
          facing: 'east',
        },
      ],
      exits: [
        {
          id: 'to_rue_des_miettes',
          label: 'Street gate',
          position: {
            x: 132,
            y: 760,
          },
          radius: 86,
          targetZoneId: FIRST_PLAYABLE_ZONE_ID,
          targetSpawnPointId: 'from_nature',
        },
        {
          id: 'to_bois_free_party_path',
          label: 'Bois service path',
          position: {
            x: 1284,
            y: 336,
          },
          radius: 96,
          targetZoneId: 'bois_vincennes_night_clearing',
          targetSpawnPointId: 'from_park_service_path',
        },
      ],
      blockers: [
        {
          id: 'north_hedge',
          x: 0,
          y: 0,
          width: 1400,
          height: 66,
          color: 0x3d6f4e,
          depthY: 66,
        },
        {
          id: 'south_hedge',
          x: 0,
          y: 834,
          width: 1400,
          height: 66,
          color: 0x3d6f4e,
          depthY: 900,
        },
        {
          id: 'west_hedge',
          x: 0,
          y: 0,
          width: 56,
          height: 900,
          color: 0x3d6f4e,
          depthY: 900,
        },
        {
          id: 'east_hedge',
          x: 1344,
          y: 0,
          width: 56,
          height: 900,
          color: 0x3d6f4e,
          depthY: 900,
        },
        {
          id: 'duck_pond',
          label: 'Pond',
          x: 850,
          y: 456,
          width: 310,
          height: 168,
          color: 0x5f91a6,
          strokeColor: 0x335263,
          depthY: 624,
        },
        {
          id: 'flower_bed',
          label: 'Flowers',
          x: 410,
          y: 176,
          width: 252,
          height: 100,
          color: 0xb84d45,
          strokeColor: 0x5d714c,
          depthY: 276,
        },
        {
          id: 'statue_base',
          label: 'Plume',
          x: 676,
          y: 590,
          width: 104,
          height: 88,
          color: 0xaaa49a,
          strokeColor: 0x5b6068,
          depthY: 678,
        },
      ],
      decorativeRects: [
        {
          id: 'park_lawn',
          x: 56,
          y: 66,
          width: 1288,
          height: 768,
          color: 0x8ab48f,
          depthY: 1,
        },
        {
          id: 'walking_path_horizontal',
          x: 86,
          y: 710,
          width: 1140,
          height: 78,
          color: 0xd7cfaa,
          strokeColor: 0x9b8e68,
          depthY: 788,
        },
        {
          id: 'walking_path_vertical',
          x: 610,
          y: 206,
          width: 92,
          height: 582,
          color: 0xd7cfaa,
          strokeColor: 0x9b8e68,
          depthY: 788,
        },
        {
          id: 'pond_shine',
          x: 906,
          y: 500,
          width: 164,
          height: 22,
          color: 0xa9d4df,
          depthY: 522,
        },
        {
          id: 'picnic_blanket',
          x: 244,
          y: 424,
          width: 126,
          height: 82,
          color: 0xf2f0dc,
          strokeColor: 0xb84d45,
          depthY: 506,
        },
      ],
    },
    ...questBibleSlices.flatMap((slice) => slice.zones),
  ],
  interactables: [
    {
      id: 'npc_cafe_owner',
      kind: 'npc',
      name: 'Madame Brioche',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 438, y: 408 },
      radius: 72,
      promptByStatus: {
        not_started: 'ask about the runaway chalk tag',
        accepted: 'hear the terrace rumor',
        tag_collected: 'deliver chalk tag',
        completed: 'swap courier gossip',
      },
      dialogueByStatus: {
        accepted: 'cafeReminder',
        completed: 'cafeAfterComplete',
      },
    },
    {
      id: CRUMB_COURIER_TAG_ID,
      kind: 'pickup',
      name: 'Chalk Tag',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 1172, y: 522 },
      radius: 58,
      promptByStatus: {
        default: 'inspect chalk tag',
        accepted: 'pick up chalk tag',
      },
      dialogueByStatus: {
        default: 'chalkBeforeQuest',
      },
    },
    {
      id: TERRACE_SCORE_ID,
      kind: 'pickup',
      name: 'Fanfare Stamped Score',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 872, y: 592 },
      radius: 58,
      promptByStatus: {
        default: 'inspect stamped score',
        locked: 'wait for courier permission',
        available: 'pick up stamped score',
        score_collected: 'check the official fanfare stamp',
        table_routed: 'secure the score for delivery',
        completed: 'admire the route stamp',
      },
      dialogueByStatus: {
        default: 'terraceRouteLocked',
        locked: 'terraceRouteLocked',
        available: 'terraceScoreAvailable',
        score_collected: 'terraceScoreCollected',
        table_routed: 'terraceScoreReadyForSteward',
        completed: 'terraceScoreCompleted',
      },
    },
    {
      id: TERRACE_TABLE_TWELVE_STAND_ID,
      kind: 'flavor',
      name: 'Chalkboard Table 12',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 952, y: 636 },
      radius: 64,
      promptByStatus: {
        default: 'inspect table stand',
        locked: 'read the impossible number',
        available: 'study the empty table twelve',
        score_collected: 'swap table twelve stand',
        table_routed: 'inspect routed table twelve',
        completed: 'salute table twelve',
      },
      dialogueByStatus: {
        default: 'tableTwelveLocked',
        locked: 'tableTwelveLocked',
        available: 'tableTwelveBeforeScore',
        score_collected: 'tableTwelveReroute',
        table_routed: 'tableTwelveRouted',
        completed: 'tableTwelveCompleted',
      },
    },
    {
      id: TERRACE_UMBRELLA_COVER_ID,
      kind: 'flavor',
      name: 'Umbrella Cover',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 1032, y: 566 },
      radius: 64,
      promptByStatus: {
        default: 'inspect umbrella cover',
        locked: 'wait under the closed umbrella',
        available: 'measure the chair lane',
        score_collected: 'open umbrella cover',
        table_routed: 'hide the stamped score',
        completed: 'admire the shade route',
      },
      dialogueByStatus: {
        default: 'umbrellaTerraceLocked',
        locked: 'umbrellaTerraceLocked',
        available: 'umbrellaRouteAvailable',
        score_collected: 'umbrellaCoverOpened',
        table_routed: 'umbrellaRouteCovered',
        completed: 'umbrellaRouteComplete',
      },
    },
    {
      id: TERRACE_STRIKE_STEWARD_ID,
      kind: 'npc',
      name: 'Samia Service',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 944, y: 724 },
      radius: 84,
      promptByStatus: {
        default: 'find the neighborhood steward',
        locked: 'ask about the blocked terrace route',
        available: 'ask where to carry the score',
        score_collected: 'ask about table twelve',
        table_routed: 'deliver stamped score',
        completed: 'review the support route',
      },
      dialogueByStatus: {
        default: 'stewardTerraceLocked',
        locked: 'stewardTerraceLocked',
        available: 'stewardNeedsTableRoute',
        score_collected: 'stewardWaitingForTable',
        table_routed: 'stewardReadyForScore',
        completed: 'stewardRouteComplete',
      },
    },
    {
      id: 'npc_kiosk_poet',
      kind: 'npc',
      name: 'Gaston Papier',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 1364, y: 520 },
      radius: 66,
      promptByStatus: {
        default: 'consult Gaston Papier',
        accepted: 'ask Gaston about the kiosk clue',
        tag_collected: 'report back to Gaston',
        completed: 'collect a victory headline',
      },
      dialogueByStatus: {
        not_started: 'kioskBeforeQuest',
        accepted: 'kioskAccepted',
        tag_collected: 'kioskTagCollected',
        completed: 'kioskCompleted',
      },
    },
    {
      id: 'npc_terrace_critic',
      kind: 'npc',
      name: 'Nora Napkin',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 828, y: 704 },
      radius: 70,
      promptByStatus: {
        default: 'hear Nora Napkin rate the crisis',
        accepted: 'ask Nora about the crowd',
        tag_collected: 'show Nora the evidence',
        completed: 'accept Nora\'s review',
      },
      dialogueByStatus: {
        not_started: 'terraceBeforeQuest',
        accepted: 'terraceAccepted',
        tag_collected: 'terraceTagCollected',
        completed: 'terraceCompleted',
      },
    },
    {
      id: 'npc_pigeon_elder',
      kind: 'npc',
      name: 'Capitaine Plumeau',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 612, y: 474 },
      radius: 62,
      promptByStatus: {
        default: 'receive pigeon strategy',
        accepted: 'request courier wisdom',
        tag_collected: 'confirm delivery protocol',
        completed: 'debrief the captain',
      },
      dialogueByStatus: {
        not_started: 'elderBeforeQuest',
        accepted: 'elderAccepted',
        tag_collected: 'elderTagCollected',
        completed: 'elderCompleted',
      },
    },
    {
      id: 'prop_fountain',
      kind: 'flavor',
      name: 'Fountain',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: { x: 1160, y: 620 },
      radius: 76,
      promptByStatus: {
        default: 'inspect fountain',
        accepted: 'consult the fountain',
        tag_collected: 'request a splash report',
        completed: 'admire heroic reflection',
      },
      dialogueByStatus: {
        not_started: 'fountain',
        accepted: 'fountainAccepted',
        tag_collected: 'fountainTagCollected',
        completed: 'fountainCompleted',
      },
    },
    ...questBibleSlices.flatMap((slice) => slice.interactables),
  ],
  ambientActors: [
    {
      id: 'ambient_crumb_cafe_cat',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: {
        x: 334,
        y: 510,
      },
      animationId: 'walk',
      depthY: 510,
    },
    {
      id: 'ambient_terrace_table_dog',
      zoneId: FIRST_PLAYABLE_ZONE_ID,
      position: {
        x: 1086,
        y: 648,
      },
      animationId: 'walk',
      depthY: 648,
    },
    ...questBibleSlices.flatMap((slice) => slice.ambientActors ?? []),
  ],
  quests: [
    {
      id: CRUMB_COURIER_QUEST_ID,
      title: 'Crumb Courier',
      premise:
        'A cafe owner lost the chalk tag for today\'s special, and only a pigeon can retrieve it before the terrace, kiosk, and local crumb bureaucracy turn lunch into civic theater.',
      storyArcId: 'arc_crumb_courier_paris',
      actors: {
        questGiverId: 'npc_cafe_owner',
        pickupId: CRUMB_COURIER_TAG_ID,
        flavorPropId: 'prop_fountain',
      },
      objectives: [
        {
          status: 'not_started',
          text: 'Talk to the cafe owner on Rue des Miettes.',
        },
        {
          status: 'accepted',
          text:
            'Find the missing chalk tag near the newspaper kiosk before the lunch crowd forms opinions.',
        },
        {
          status: 'tag_collected',
          text:
            'Return the chalk tag before the soup loses its official lunch status.',
        },
        {
          status: 'completed',
          text: 'First playable complete.',
        },
      ],
      storyBeats: [
        {
          id: 'beat_soup_identity_crisis',
          status: 'not_started',
          title: 'The soup lacks paperwork',
          summary:
            'Rue des Miettes treats a missing chalk tag like a tiny municipal emergency.',
          stakeId: 'stake_soup_identity_crisis',
          dialogueIds: [
            'cafeIntro',
            'kioskBeforeQuest',
            'terraceBeforeQuest',
            'elderBeforeQuest',
          ],
        },
        {
          id: 'beat_crowd_forms_opinions',
          status: 'accepted',
          title: 'The lunch crowd begins to theorize',
          summary:
            'Every bystander has a theory, and all of them blame either crumbs or a left-facing croissant.',
          stakeId: 'stake_crowd_forms_opinions',
          dialogueIds: [
            'cafeReminder',
            'kioskAccepted',
            'terraceAccepted',
            'elderAccepted',
          ],
        },
        {
          id: 'beat_tag_becomes_evidence',
          status: 'tag_collected',
          title: 'The tag becomes evidence',
          summary:
            'The pigeon carries the only rectangle standing between soup order and crumb chaos.',
          stakeId: 'stake_tag_becomes_evidence',
          dialogueIds: [
            'chalkCollected',
            'kioskTagCollected',
            'terraceTagCollected',
            'elderTagCollected',
          ],
        },
        {
          id: 'beat_courier_route_born',
          status: 'completed',
          title: 'A courier route is born',
          summary:
            'The terrace survives lunch and accidentally founds a pigeon-sized delivery guild.',
          stakeId: 'stake_courier_route_born',
          dialogueIds: [
            'cafeComplete',
            'kioskCompleted',
            'terraceCompleted',
            'elderCompleted',
            'cafeAfterComplete',
          ],
        },
      ],
      dialogue: {
        offer: {
          speakerId: 'npc_cafe_owner',
          lines: [
            'Petit pigeon, emergency. The chalk tag has escaped.',
            'Bring it back before the lunch crowd invents a conspiracy.',
          ],
        },
        accepted: {
          speakerId: 'npc_cafe_owner',
          lines: [
            'Merci. It blew toward the newspaper kiosk, very dramatically.',
          ],
        },
        completed: {
          speakerId: 'npc_cafe_owner',
          lines: [
            'A triumph of feathers and logistics.',
            'Please accept this tiny beret. It is mostly ceremonial.',
          ],
        },
      },
      rewards: [
        {
          id: CRUMB_COURIER_REWARD_ID,
          kind: 'cosmetic',
          name: 'Tiny Beret',
        },
      ],
    },
    {
      id: TERRACE_QUEST_ID,
      kind: 'generic',
      title: 'Table Republic',
      premise:
        'The fanfare has stamped a protest score, but inspectors and terrace etiquette have turned Rue des Miettes into a chair maze where only the nonexistent table twelve gets served first.',
      prerequisiteQuestIds: [CRUMB_COURIER_QUEST_ID],
      initialStatus: 'locked',
      actors: {
        stampedScore: TERRACE_SCORE_ID,
        tableTwelveStand: TERRACE_TABLE_TWELVE_STAND_ID,
        umbrellaCover: TERRACE_UMBRELLA_COVER_ID,
        strikeSteward: TERRACE_STRIKE_STEWARD_ID,
      },
      statusObjectives: [
        {
          status: 'locked',
          text:
            'Complete Crumb Courier so the terrace route opens after lunch recognizes your credentials.',
        },
        {
          status: 'available',
          text:
            'Carry the fanfare\'s stamped score through the terrace crowd.',
        },
        {
          status: 'score_collected',
          text:
            'Use the table twelve clue to route service around the inspectors.',
        },
        {
          status: 'table_routed',
          text:
            'Deliver the stamped score to the neighborhood strike steward.',
        },
        {
          status: 'completed',
          text:
            'The terrasses support route is open toward Stalingrad.',
        },
      ],
      objectives: [
        {
          id: 'collect_fanfare_stamped_score',
          kind: 'collect',
          text:
            'Pick up the stamped fanfare score before the inspectors classify it as decorative noise.',
          targetId: TERRACE_SCORE_ID,
          initialStatus: 'inactive',
          targetCount: 1,
        },
        {
          id: 'route_table_twelve',
          kind: 'interact',
          text:
            'Rotate the chalkboard for table twelve and open the umbrella cover so the empty table gets served first.',
          targetId: TERRACE_TABLE_TWELVE_STAND_ID,
          initialStatus: 'inactive',
          targetCount: 2,
        },
        {
          id: 'deliver_score_to_steward',
          kind: 'deliver',
          text:
            'Bring the stamped score to Samia before the terrace choreography loses the beat.',
          targetId: TERRACE_STRIKE_STEWARD_ID,
          initialStatus: 'inactive',
          targetCount: 1,
        },
      ],
      transitions: [
        {
          id: 'unlock_after_crumb_courier',
          eventType: 'unlock_terrace_route',
          fromStatus: 'locked',
          toStatus: 'available',
          conditions: [
            {
              type: 'reward_granted',
              questId: CRUMB_COURIER_QUEST_ID,
              rewardId: CRUMB_COURIER_REWARD_ID,
            },
          ],
          effects: [
            {
              type: 'set_objective_status',
              objectiveId: 'collect_fanfare_stamped_score',
              status: 'active',
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'start-quest',
                id: TERRACE_QUEST_ID,
                params: {
                  sourceQuestId: CRUMB_COURIER_QUEST_ID,
                },
              },
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'play-cue',
                id: 'cue_terrace_route_unlocked',
              },
            },
          ],
        },
        {
          id: 'collect_fanfare_stamped_score',
          eventType: 'collect_score',
          fromStatus: 'available',
          toStatus: 'score_collected',
          effects: [
            {
              type: 'advance_objective',
              objectiveId: 'collect_fanfare_stamped_score',
              amount: 1,
              targetCount: 1,
            },
            {
              type: 'set_objective_status',
              objectiveId: 'route_table_twelve',
              status: 'active',
            },
            {
              type: 'set_quest_flag',
              flagId: TERRACE_SCORE_ID,
              value: true,
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'play-cue',
                id: 'cue_fanfare_score_pickup',
              },
            },
          ],
        },
        {
          id: 'route_table_twelve',
          eventType: 'route_table_twelve',
          fromStatus: 'score_collected',
          effects: [
            {
              type: 'advance_objective',
              objectiveId: 'route_table_twelve',
              amount: 1,
              targetCount: 2,
              completeWhenTargetReached: false,
            },
            {
              type: 'set_quest_flag',
              flagId: TERRACE_TABLE_TWELVE_STAND_ID,
              value: true,
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'custom',
                id: 'effect_table_twelve_service_lane',
                params: {
                  tableId: TERRACE_TABLE_TWELVE_STAND_ID,
                },
              },
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'play-cue',
                id: 'cue_table_twelve_routed',
              },
            },
          ],
        },
        {
          id: 'open_umbrella_cover',
          eventType: 'open_umbrella',
          fromStatus: 'score_collected',
          toStatus: 'table_routed',
          conditions: [
            {
              type: 'objective_progress_at_least',
              objectiveId: 'route_table_twelve',
              count: 1,
            },
          ],
          effects: [
            {
              type: 'advance_objective',
              objectiveId: 'route_table_twelve',
              amount: 1,
              targetCount: 2,
            },
            {
              type: 'set_objective_status',
              objectiveId: 'deliver_score_to_steward',
              status: 'active',
            },
            {
              type: 'set_quest_flag',
              flagId: TERRACE_UMBRELLA_COVER_ID,
              value: true,
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'custom',
                id: 'effect_umbrella_cover_service_lane',
                params: {
                  coverId: TERRACE_UMBRELLA_COVER_ID,
                },
              },
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'play-cue',
                id: 'cue_umbrella_cover_opened',
              },
            },
          ],
        },
        {
          id: 'deliver_to_strike_steward',
          eventType: 'deliver_score',
          fromStatus: 'table_routed',
          toStatus: 'completed',
          effects: [
            {
              type: 'advance_objective',
              objectiveId: 'deliver_score_to_steward',
              amount: 1,
              targetCount: 1,
            },
            {
              type: 'grant_reward',
              rewardId: TERRACE_REWARD_ID,
              payload: {
                worldFlagId: TERRACE_ROUTE_OPEN_FLAG_ID,
                routeId: 'route_stalingrad_support',
              },
            },
            {
              type: 'set_runtime_flag',
              flagId: TERRACE_ROUTE_OPEN_FLAG_ID,
              value: true,
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'set-flag',
                id: TERRACE_ROUTE_OPEN_FLAG_ID,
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
                id: 'cue_terrace_support_route_open',
              },
            },
            {
              type: 'emit_content_effect',
              contentEffect: {
                type: 'custom',
                id: 'effect_terrace_support_choreography',
                params: {
                  diners: 'lawful_crumbs',
                  servers: 'tray_blockade',
                  nextRoute: 'stalingrad',
                },
              },
            },
          ],
        },
      ],
      dialogue: {
        locked: {
          speakerId: TERRACE_STRIKE_STEWARD_ID,
          lines: [
            'Finish the cafe courier errand first. The terrace trusts hats more than speeches.',
          ],
        },
        available: {
          speakerId: TERRACE_SCORE_ID,
          lines: [
            'The fanfare stamp smells like brass, river wind, and urgent civic folding.',
          ],
        },
        score_collected: {
          speakerId: TERRACE_TABLE_TWELVE_STAND_ID,
          lines: [
            'Table twelve always gets served first, even when table twelve does not exist.',
          ],
        },
        table_routed: {
          speakerId: TERRACE_STRIKE_STEWARD_ID,
          lines: [
            'Good. The chairs are confused, the inspectors are boxed in, and the score has a corridor.',
          ],
        },
        completed: {
          speakerId: TERRACE_STRIKE_STEWARD_ID,
          lines: [
            'The terrasses are with you. Follow the support route toward Stalingrad and keep the stamp dry.',
          ],
        },
      },
      rewards: [
        {
          id: TERRACE_REWARD_ID,
          kind: 'route',
          name: 'Terrace Support Route',
          effectIds: [TERRACE_ROUTE_OPEN_FLAG_ID],
          params: {
            worldFlagId: TERRACE_ROUTE_OPEN_FLAG_ID,
            nextQuestId: 'stalingrad_crumb_constitution',
          },
        },
      ],
    },
    ...questBibleSlices.map((slice) => slice.quest),
  ],
  dialogue: {
    ...Object.assign({}, ...questBibleSlices.map((slice) => slice.dialogue)),
    terraceRouteLocked: [
      {
        speaker: 'Narrator',
        text:
          'The terrace route is still closed. Finish Crumb Courier so your tiny courier status opens the next lane.',
      },
    ],
    terraceScoreAvailable: [
      {
        speaker: 'Fanfare Stamped Score',
        text:
          'The score carries a brass-band stamp, a Seine-side rhythm, and just enough paperwork to worry an inspector.',
      },
    ],
    terraceScoreCollected: [
      {
        speaker: 'Narrator',
        text:
          'You tuck the stamped score under your wing. It flutters in strict administrative tempo.',
      },
    ],
    terraceScoreReadyForSteward: [
      {
        speaker: 'Narrator',
        text:
          'The score is safe behind the umbrella lane. Samia can receive it now.',
      },
    ],
    terraceScoreCompleted: [
      {
        speaker: 'Fanfare Stamped Score',
        text:
          'The stamp has done its work. The terraces now hum the route toward Stalingrad.',
      },
    ],
    tableTwelveLocked: [
      {
        speaker: 'Chalkboard Table 12',
        text:
          'The chalkboard insists table twelve exists, which is bold because there are only eleven tables.',
      },
    ],
    tableTwelveBeforeScore: [
      {
        speaker: 'Chalkboard Table 12',
        text:
          'A note says: table twelve always gets served first, even when table twelve does not exist.',
      },
    ],
    tableTwelveReroute: [
      {
        speaker: 'Chalkboard Table 12',
        text:
          'You rotate the chalkboard. Every waiter suddenly respects the empty table with terrifying discipline.',
      },
    ],
    tableTwelveRouted: [
      {
        speaker: 'Chalkboard Table 12',
        text:
          'Service now bends around table twelve, creating a narrow lane through the chairs.',
      },
    ],
    tableTwelveCompleted: [
      {
        speaker: 'Chalkboard Table 12',
        text:
          'Table twelve remains empty, influential, and impossible to prosecute.',
      },
    ],
    umbrellaTerraceLocked: [
      {
        speaker: 'Umbrella Cover',
        text:
          'The umbrella is folded tight while the terrace waits for a courier with credentials.',
      },
    ],
    umbrellaRouteAvailable: [
      {
        speaker: 'Umbrella Cover',
        text:
          'The fabric could hide a small courier from a large clipboard.',
      },
    ],
    umbrellaCoverOpened: [
      {
        speaker: 'Umbrella Cover',
        text:
          'You nudge the crank. Shade blooms over the score like a tiny public service.',
      },
    ],
    umbrellaRouteCovered: [
      {
        speaker: 'Umbrella Cover',
        text:
          'The inspector can see chairs, menus, and bureaucracy. The score is not among them.',
      },
    ],
    umbrellaRouteComplete: [
      {
        speaker: 'Umbrella Cover',
        text:
          'The umbrella stays open for the next courier, which is how infrastructure begins.',
      },
    ],
    stewardTerraceLocked: [
      {
        speaker: 'Samia Service',
        text:
          'Finish the cafe errand first, petit courier. The terraces trust a proven delivery.',
      },
    ],
    stewardNeedsTableRoute: [
      {
        speaker: 'Samia Service',
        text:
          'Bring the fanfare score through table twelve. Empty tables get served first when rules stop making sense.',
      },
    ],
    stewardWaitingForTable: [
      {
        speaker: 'Samia Service',
        text:
          'Use the chalkboard and the umbrella. Justice is sometimes a shared table and very practical shade.',
      },
    ],
    stewardReadyForScore: [
      {
        speaker: 'Samia Service',
        text:
          'Good. The chair lane is open. Deliver the stamped score before the trays lose courage.',
      },
    ],
    stewardRouteComplete: [
      {
        speaker: 'Samia Service',
        text:
          'The terraces join in. Diners toss lawful crumbs, servers block clipboards, and the route toward Stalingrad opens.',
      },
    ],
    cafeIntro: [
      {
        speaker: 'Madame Brioche',
        text:
          'Bonjour, tiny inspector. My chalk tag flew away before the soup could prove it exists.',
      },
      {
        speaker: 'Madame Brioche',
        text:
          'Fetch it from the kiosk before the Ministry of Crumbs sends a very small form.',
      },
    ],
    cafeReminder: [
      {
        speaker: 'Madame Brioche',
        text:
          'The tag is by the newspaper kiosk. Walk casually, like you own three crumbs and a legal department.',
      },
      {
        speaker: 'Madame Brioche',
        text:
          'If anyone asks, the soup is not panicking. It is seasoning with confidence.',
      },
    ],
    cafeComplete: [
      {
        speaker: 'Madame Brioche',
        text:
          'Magnifique! The menu is legible, the soup is dramatic, and the terrace stands down.',
      },
      {
        speaker: 'Madame Brioche',
        text:
          'You have earned a Tiny Beret and the rank of Official Crumb Courier.',
      },
    ],
    cafeAfterComplete: [
      {
        speaker: 'Madame Brioche',
        text:
          'The terrace now recognizes you as a professional courier, part-time bread critic, and soup witness.',
      },
      {
        speaker: 'Madame Brioche',
        text:
          'The Ministry of Crumbs will hear of this, assuming it exists by Tuesday.',
      },
    ],
    kioskBeforeQuest: [
      {
        speaker: 'Gaston Papier',
        text:
          'I sell newspapers, yet the headline is blank soup. Very modern.',
      },
      {
        speaker: 'Gaston Papier',
        text:
          'A left-facing croissant rolled by earlier. I distrust pastry with direction.',
      },
    ],
    kioskAccepted: [
      {
        speaker: 'Gaston Papier',
        text:
          'The chalk tag skidded past my kiosk like breaking news with corners.',
      },
      {
        speaker: 'Gaston Papier',
        text:
          'Follow the crumbs, not the croissant. It points left for attention.',
      },
    ],
    kioskTagCollected: [
      {
        speaker: 'Gaston Papier',
        text:
          'You carry the rectangle of truth. I would print an extra edition, but it is lunch.',
      },
    ],
    kioskCompleted: [
      {
        speaker: 'Gaston Papier',
        text:
          'Headline: Local pigeon restores soup identity, declines comment, accepts hat.',
      },
    ],
    terraceBeforeQuest: [
      {
        speaker: 'Nora Napkin',
        text:
          'The terrace is one missing chalk tag away from rating lunch as unofficial.',
      },
      {
        speaker: 'Nora Napkin',
        text:
          'I give the crisis two crumbs: crunchy premise, poor labeling.',
      },
    ],
    terraceAccepted: [
      {
        speaker: 'Nora Napkin',
        text:
          'The lunch crowd is murmuring. Someone blamed a left-facing croissant again.',
      },
      {
        speaker: 'Nora Napkin',
        text:
          'Recover the tag and I may upgrade the crisis to delicious.',
      },
    ],
    terraceTagCollected: [
      {
        speaker: 'Nora Napkin',
        text:
          'That chalk tag has excellent posture. Return it before the spoons unionize.',
      },
    ],
    terraceCompleted: [
      {
        speaker: 'Nora Napkin',
        text:
          'Five crumbs. Precise beak work, strong narrative arc, sensible hat.',
      },
    ],
    elderBeforeQuest: [
      {
        speaker: 'Capitaine Plumeau',
        text:
          'Young courier, every street has a wind, every crumb has a witness.',
      },
      {
        speaker: 'Capitaine Plumeau',
        text:
          'Also, never trust paperwork lighter than a feather. It will fly away.',
      },
    ],
    elderAccepted: [
      {
        speaker: 'Capitaine Plumeau',
        text:
          'The kiosk wind is sly. Approach from below and pretend you are furniture.',
      },
    ],
    elderTagCollected: [
      {
        speaker: 'Capitaine Plumeau',
        text:
          'Good grip. That tag now outranks every breadcrumb on this street.',
      },
    ],
    elderCompleted: [
      {
        speaker: 'Capitaine Plumeau',
        text:
          'A route begins with one delivery and ends with the Ministry of Crumbs asking for stamps.',
      },
    ],
    chalkBeforeQuest: [
      {
        speaker: 'Chalk Tag',
        text:
          'It says "soup of the day" with the confidence of a small rectangle awaiting destiny.',
      },
    ],
    chalkCollected: [
      {
        speaker: 'Narrator',
        text:
          'You grip the chalk tag with heroic beak precision. The soup now has a chance in court.',
      },
    ],
    chalkAlreadyCollected: [
      {
        speaker: 'Narrator',
        text: 'The kiosk is now only newspapers, gossip, and suspicious crumbs.',
      },
    ],
    fountain: [
      {
        speaker: 'Fountain',
        text:
          'A coin glimmers below. It is too wet to be useful and too shiny to ignore.',
      },
    ],
    fountainAccepted: [
      {
        speaker: 'Fountain',
        text:
          'The water reflects a kiosk, a chalk tag, and a pigeon with excellent priorities.',
      },
    ],
    fountainTagCollected: [
      {
        speaker: 'Fountain',
        text:
          'Your reflection looks official. The soup may request a framed copy.',
      },
    ],
    fountainCompleted: [
      {
        speaker: 'Fountain',
        text:
          'The water ripples in applause, or possibly because someone dropped a pea.',
      },
    ],
  },
  storyArcs: [
    {
      id: 'arc_crumb_courier_paris',
      title: 'The Great Rue des Miettes Crumb Emergency',
      logline:
        'A missing chalk tag turns a cafe errand into the first official delivery route for a pigeon who takes tiny paperwork seriously.',
      questIds: [CRUMB_COURIER_QUEST_ID],
      recurringJokes: [
        {
          id: 'joke_ministry_of_crumbs',
          setup:
            'Everyone cites a mysterious Ministry of Crumbs whenever lunch needs authority.',
          payoff:
            'No one can prove the ministry exists, but everyone fears its forms.',
          dialogueIds: [
            'cafeIntro',
            'cafeAfterComplete',
            'elderCompleted',
          ],
        },
        {
          id: 'joke_left_facing_croissant',
          setup:
            'A croissant that points left keeps getting blamed for suspicious directions.',
          payoff:
            'The croissant remains silent, flaky, and legally unhelpful.',
          dialogueIds: [
            'kioskBeforeQuest',
            'kioskAccepted',
            'terraceAccepted',
          ],
        },
        {
          id: 'joke_serious_soup',
          setup:
            'The soup needs labels, witnesses, and accessories before anyone takes it seriously.',
          payoff:
            'The pigeon proves the soup has status by delivering a tag and wearing a beret.',
          dialogueIds: [
            'cafeIntro',
            'fountainTagCollected',
            'cafeComplete',
          ],
        },
      ],
      stakes: [
        {
          id: 'stake_soup_identity_crisis',
          status: 'not_started',
          title: 'The soup has no public identity',
          summary:
            'Without the chalk tag, the cafe special is just warm rumor.',
          dialogueIds: [
            'cafeIntro',
            'kioskBeforeQuest',
            'terraceBeforeQuest',
            'elderBeforeQuest',
            'fountain',
          ],
        },
        {
          id: 'stake_crowd_forms_opinions',
          status: 'accepted',
          title: 'The lunch crowd forms opinions',
          summary:
            'The terrace begins inventing theories faster than Madame Brioche can pour coffee.',
          dialogueIds: [
            'cafeReminder',
            'kioskAccepted',
            'terraceAccepted',
            'elderAccepted',
            'fountainAccepted',
          ],
        },
        {
          id: 'stake_tag_becomes_evidence',
          status: 'tag_collected',
          title: 'The chalk tag becomes evidence',
          summary:
            'One small rectangle now carries the legal weight of lunch.',
          dialogueIds: [
            'chalkCollected',
            'kioskTagCollected',
            'terraceTagCollected',
            'elderTagCollected',
            'fountainTagCollected',
          ],
        },
        {
          id: 'stake_courier_route_born',
          status: 'completed',
          title: 'Rue des Miettes gains a courier',
          summary:
            'A solved menu crisis becomes the origin story for future Paris deliveries.',
          dialogueIds: [
            'cafeComplete',
            'cafeAfterComplete',
            'kioskCompleted',
            'terraceCompleted',
            'elderCompleted',
            'fountainCompleted',
          ],
        },
      ],
      memorableNpcs: [
        {
          interactableId: 'npc_cafe_owner',
          displayName: 'Madame Brioche',
          role: 'Cafe owner and self-appointed mayor of lunch',
          quirk:
            'Treats menu labels like civic documents and rewards logistics with hats.',
          recurringJokeIds: ['joke_ministry_of_crumbs', 'joke_serious_soup'],
          dialogueIds: [
            'cafeIntro',
            'cafeReminder',
            'cafeComplete',
            'cafeAfterComplete',
          ],
        },
        {
          interactableId: 'npc_kiosk_poet',
          displayName: 'Gaston Papier',
          role: 'Kiosk poet with suspiciously specific headlines',
          quirk:
            'Turns every clue into breaking news and every pastry into a suspect.',
          recurringJokeIds: ['joke_left_facing_croissant'],
          dialogueIds: [
            'kioskBeforeQuest',
            'kioskAccepted',
            'kioskTagCollected',
            'kioskCompleted',
          ],
        },
        {
          interactableId: 'npc_terrace_critic',
          displayName: 'Nora Napkin',
          role: 'Terrace critic rating crises by crumb count',
          quirk:
            'Reviews errands like restaurant service and escalates rumors politely.',
          recurringJokeIds: ['joke_left_facing_croissant'],
          dialogueIds: [
            'terraceBeforeQuest',
            'terraceAccepted',
            'terraceTagCollected',
            'terraceCompleted',
          ],
        },
        {
          interactableId: 'npc_pigeon_elder',
          displayName: 'Capitaine Plumeau',
          role: 'Veteran pigeon tactician of Rue des Miettes',
          quirk:
            'Offers solemn route wisdom for problems smaller than a saucer.',
          recurringJokeIds: ['joke_ministry_of_crumbs'],
          dialogueIds: [
            'elderBeforeQuest',
            'elderAccepted',
            'elderTagCollected',
            'elderCompleted',
          ],
        },
      ],
      dialogueBeatIds: [
        'cafeIntro',
        'cafeReminder',
        'cafeComplete',
        'cafeAfterComplete',
        'kioskBeforeQuest',
        'kioskAccepted',
        'kioskTagCollected',
        'kioskCompleted',
        'terraceBeforeQuest',
        'terraceAccepted',
        'terraceTagCollected',
        'terraceCompleted',
        'elderBeforeQuest',
        'elderAccepted',
        'elderTagCollected',
        'elderCompleted',
        'chalkBeforeQuest',
        'chalkCollected',
        'chalkAlreadyCollected',
        'fountain',
        'fountainAccepted',
        'fountainTagCollected',
        'fountainCompleted',
      ],
    },
    {
      id: 'the_great_signal_mix_up',
      title: 'The Great Signal Mix-Up',
      logline:
        'A pigeon follows bass, bones, gallery etiquette, fanfare timing, metro paperwork, and civic rhythm until Paris briefly agrees on one tiny route.',
      questIds: questBibleSlices.map((slice) => slice.quest.id),
      recurringJokes: [],
      stakes: [
        {
          id: 'freedom_when_routes_have_bass',
          status: 'bois_de_vincennes_free_party',
          title: 'Freedom sounds like borrowed bass',
          summary:
            'The pigeon learns that a free route still needs cables, clues, and someone willing to move first.',
          dialogueIds: [],
        },
        {
          id: 'memory_under_the_city',
          status: 'catacombes_bass_below',
          title: 'Memory answers by echo',
          summary:
            'Old routes under the city become useful when the pigeon listens to what remains.',
          dialogueIds: [],
        },
        {
          id: 'truth_in_the_gallery_gaze',
          status: 'cafe_marais_gallery_gaze',
          title: 'Truth performs for an audience',
          summary:
            'The gallery crowd only sees the clue once the pigeon makes looking part of the puzzle.',
          dialogueIds: [],
        },
        {
          id: 'success_when_the_quais_answer',
          status: 'river_quais_fanfare_signal',
          title: 'Success is a signal others can follow',
          summary:
            'The fanfare turns private route tags into a public rhythm along the Seine.',
          dialogueIds: [],
        },
        {
          id: 'knowledge_when_maps_disagree',
          status: 'stalingrad_crumb_constitution',
          title: 'Knowledge survives broken signs',
          summary:
            'Stalingrad proves a route can be known even when every screen says something different.',
          dialogueIds: [],
        },
        {
          id: 'justice_when_rules_cannot_recognize_life',
          status: 'ratp_controller_checkpoint',
          title: 'Justice asks what the rules can see',
          summary:
            'The RATP checkpoint treats the pigeon as a loophole until the route tags make the rulebook useful.',
          dialogueIds: [],
        },
        {
          id: 'freedom_when_streets_move_together',
          status: 'republique_president_strike',
          title: 'Freedom becomes shared movement',
          summary:
            'Place de la Republique opens when the march, the route, and one small courier move in time.',
          dialogueIds: [],
        },
      ],
      memorableNpcs: [],
      dialogueBeatIds: [],
    },
  ],
} as const satisfies ContentPackData;
