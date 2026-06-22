import {
  CRUMB_COURIER_REWARD_ID,
  CRUMB_COURIER_TAG_ID,
} from '../content/firstPlayableIds';
import { FIRST_PLAYABLE_EQUIPMENT_CATALOG_ID } from '../runtime/saveState';
import type { EquipmentCatalog } from './equipment';

export const equipmentItemIds = {
  tinyBeret: CRUMB_COURIER_REWARD_ID,
  emergencyCrumb: 'item_emergency_crumb',
  chalkTag: CRUMB_COURIER_TAG_ID,
} as const;

export const defaultEquipmentCatalog = {
  schemaVersion: '0.1.0',
  kind: 'equipment-catalog',
  id: FIRST_PLAYABLE_EQUIPMENT_CATALOG_ID,
  version: '0.1.0',
  displayName: 'First Playable Equipment',
  slots: [
    {
      id: 'head',
      kind: 'head',
      displayName: 'Head',
      maxItems: 1,
      allowedTags: ['hat'],
    },
    {
      id: 'beak',
      kind: 'beak',
      displayName: 'Beak',
      maxItems: 1,
      allowedTags: ['held'],
    },
  ],
  items: [
    {
      id: equipmentItemIds.tinyBeret,
      displayName: 'Tiny Beret',
      description: 'A ceremonial hat for accredited crumb couriers.',
      itemType: 'wearable',
      stackLimit: 1,
      tags: ['hat', 'cosmetic'],
      equip: {
        slotIds: ['head'],
      },
    },
    {
      id: equipmentItemIds.emergencyCrumb,
      displayName: 'Emergency Crumb',
      description: 'A dry but respectable snack for dramatic moments.',
      itemType: 'usable',
      stackLimit: 5,
      tags: ['snack'],
      use: {
        consumesItem: true,
        effects: [
          {
            type: 'set-flag',
            id: 'ate_emergency_crumb',
          },
        ],
      },
    },
    {
      id: equipmentItemIds.chalkTag,
      displayName: 'Chalk Tag',
      description: 'A quest item that makes soup feel official.',
      itemType: 'quest',
      stackLimit: 1,
      tags: ['held', 'quest'],
    },
  ],
} as const satisfies EquipmentCatalog;
