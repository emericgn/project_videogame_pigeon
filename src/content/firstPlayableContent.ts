import type { CrumbCourierQuestStatus } from '../game/questState';

export type FacingDirection = 'north' | 'east' | 'south' | 'west';

export type InteractionKind = 'npc' | 'pickup' | 'flavor';

export interface WorldPoint {
  x: number;
  y: number;
}

export interface RectSpec {
  id: string;
  label?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;
  strokeColor?: number;
  depthY?: number;
}

export interface StreetInteractable {
  id: 'npc_cafe_owner' | 'item_chalk_tag' | 'prop_fountain';
  kind: InteractionKind;
  name: string;
  position: WorldPoint;
  radius: number;
}

export interface DialogueLine {
  speaker: string;
  text: string;
}

export const firstPlayableContent = {
  zone: {
    id: 'rue_des_miettes',
    displayName: 'Rue des Miettes',
    width: 1600,
    height: 960,
  },
  playerStart: {
    x: 380,
    y: 690,
    facing: 'east' as FacingDirection,
  },
  quest: {
    rewardId: 'reward_tiny_beret',
    rewardName: 'Tiny Beret',
    completionTitle: 'First playable complete',
    completionLine:
      'The cafe owner salutes you with a crumb and promises a tiny beret.',
  },
  objectives: {
    not_started: 'Talk to the cafe owner on Rue des Miettes.',
    accepted: 'Find the missing chalk tag near the newspaper kiosk.',
    tag_collected: 'Return the chalk tag to the cafe owner.',
    completed: 'First playable complete.',
  } satisfies Record<CrumbCourierQuestStatus, string>,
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
  ] satisfies RectSpec[],
  decorativeRects: [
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
  ] satisfies RectSpec[],
  interactables: [
    {
      id: 'npc_cafe_owner',
      kind: 'npc',
      name: 'Madame Brioche',
      position: { x: 438, y: 408 },
      radius: 72,
    },
    {
      id: 'item_chalk_tag',
      kind: 'pickup',
      name: 'Chalk Tag',
      position: { x: 1172, y: 522 },
      radius: 58,
    },
    {
      id: 'prop_fountain',
      kind: 'flavor',
      name: 'Fountain',
      position: { x: 1160, y: 620 },
      radius: 76,
    },
  ] satisfies StreetInteractable[],
  dialogue: {
    cafeIntro: [
      {
        speaker: 'Madame Brioche',
        text:
          'Bonjour, tiny inspector. My chalk tag flew away before the soup could feel important.',
      },
      {
        speaker: 'Madame Brioche',
        text:
          'Please fetch it from the kiosk before I accuse the baguettes of conspiracy.',
      },
    ],
    cafeReminder: [
      {
        speaker: 'Madame Brioche',
        text:
          'The tag is by the newspaper kiosk. Walk casually, like you own three crumbs and a legal team.',
      },
    ],
    cafeComplete: [
      {
        speaker: 'Madame Brioche',
        text:
          'Magnifique! The menu is legible, the soup is dramatic, and you have earned a Tiny Beret.',
      },
    ],
    cafeAfterComplete: [
      {
        speaker: 'Madame Brioche',
        text:
          'The terrace now recognizes you as a professional courier and part-time bread critic.',
      },
    ],
    chalkBeforeQuest: [
      {
        speaker: 'Chalk Tag',
        text:
          'It says "soup of the day" with the confidence of a small rectangle.',
      },
    ],
    chalkCollected: [
      {
        speaker: 'Narrator',
        text:
          'You grip the chalk tag with heroic beak precision. Delivery mode: activated.',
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
  } satisfies Record<string, DialogueLine[]>,
} as const;
