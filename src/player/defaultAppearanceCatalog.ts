import { CRUMB_COURIER_REWARD_ID } from '../content/firstPlayableIds';
import { FIRST_PLAYABLE_APPEARANCE_CATALOG_ID } from '../runtime/saveState';
import type { AppearanceCatalog } from './appearance';

export const appearanceOptionIds = {
  bodyDefaultGray: 'default_gray',
  bodyBlueGray: 'blue_gray',
  feathersParisGray: 'paris_gray',
  feathersSpeckled: 'speckled',
  accessoryNone: 'accessory_none',
  accessoryTinyBeret: CRUMB_COURIER_REWARD_ID,
} as const;

export const defaultAppearanceCatalog = {
  schemaVersion: '0.1.0',
  kind: 'player-customization',
  id: FIRST_PLAYABLE_APPEARANCE_CATALOG_ID,
  version: '0.1.0',
  displayName: 'First Playable Pigeon Appearance',
  slots: [
    {
      id: 'body',
      kind: 'body',
      displayName: 'Body',
      required: true,
      layerOrder: 10,
      defaultOptionId: appearanceOptionIds.bodyDefaultGray,
      allowedOptionIds: [
        appearanceOptionIds.bodyDefaultGray,
        appearanceOptionIds.bodyBlueGray,
      ],
    },
    {
      id: 'feathers',
      kind: 'feathers',
      displayName: 'Feathers',
      required: true,
      layerOrder: 20,
      defaultOptionId: appearanceOptionIds.feathersParisGray,
      allowedOptionIds: [
        appearanceOptionIds.feathersParisGray,
        appearanceOptionIds.feathersSpeckled,
      ],
    },
    {
      id: 'accessory',
      kind: 'accessory',
      displayName: 'Accessory',
      required: false,
      layerOrder: 90,
      defaultOptionId: appearanceOptionIds.accessoryNone,
      allowedOptionIds: [
        appearanceOptionIds.accessoryNone,
        appearanceOptionIds.accessoryTinyBeret,
      ],
    },
  ],
  options: [
    {
      id: appearanceOptionIds.bodyDefaultGray,
      slotId: 'body',
      displayName: 'Classic Gray',
      unlockCondition: 'default',
      renderOverrides: {
        bodyColor: 0x87909b,
        headColor: 0xa9b1bb,
      },
    },
    {
      id: appearanceOptionIds.bodyBlueGray,
      slotId: 'body',
      displayName: 'Blue-Gray',
      unlockCondition: 'default',
      renderOverrides: {
        bodyColor: 0x728aa0,
        headColor: 0xa1b5c9,
      },
    },
    {
      id: appearanceOptionIds.feathersParisGray,
      slotId: 'feathers',
      displayName: 'Paris Gray',
      unlockCondition: 'default',
      renderOverrides: {
        wingColor: 0x697482,
        wingHopColor: 0x596879,
      },
    },
    {
      id: appearanceOptionIds.feathersSpeckled,
      slotId: 'feathers',
      displayName: 'Speckled',
      unlockCondition: 'default',
      renderOverrides: {
        wingColor: 0x566171,
        wingHopColor: 0x4d5968,
      },
    },
    {
      id: appearanceOptionIds.accessoryNone,
      slotId: 'accessory',
      displayName: 'No Accessory',
      unlockCondition: 'default',
      renderOverrides: {
        showBeretAccessory: false,
      },
    },
    {
      id: appearanceOptionIds.accessoryTinyBeret,
      slotId: 'accessory',
      displayName: 'Tiny Beret',
      unlockCondition: 'reward',
      renderOverrides: {
        beretColor: 0x2d2b38,
        showBeretAccessory: true,
      },
    },
  ],
  presets: [
    {
      id: 'classic_courier',
      displayName: 'Classic Courier',
      slotSelections: {
        body: appearanceOptionIds.bodyDefaultGray,
        feathers: appearanceOptionIds.feathersParisGray,
        accessory: appearanceOptionIds.accessoryNone,
      },
    },
  ],
} as const satisfies AppearanceCatalog;
