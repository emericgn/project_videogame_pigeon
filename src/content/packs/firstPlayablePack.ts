import type { ContentPackData } from '../contentPack';
import {
  CRUMB_COURIER_QUEST_ID,
  CRUMB_COURIER_REWARD_ID,
  CRUMB_COURIER_TAG_ID,
  FIRST_PLAYABLE_CONTENT_PACK_ID,
  FIRST_PLAYABLE_SPAWN_ID,
  FIRST_PLAYABLE_ZONE_ID,
} from '../firstPlayableIds';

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
    questIds: [CRUMB_COURIER_QUEST_ID],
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
      ],
    },
  ],
  interactables: [
    {
      id: 'npc_cafe_owner',
      kind: 'npc',
      name: 'Madame Brioche',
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
      id: 'npc_kiosk_poet',
      kind: 'npc',
      name: 'Gaston Papier',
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
  ],
  dialogue: {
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
  ],
} as const satisfies ContentPackData;
