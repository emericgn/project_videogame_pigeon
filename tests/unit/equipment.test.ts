import { describe, expect, it } from 'vitest';
import { CRUMB_COURIER_REWARD_ID } from '../../src/content/firstPlayableIds';
import {
  defaultEquipmentCatalog,
  equipmentItemIds,
} from '../../src/player/defaultEquipmentCatalog';
import {
  equipInventoryItem,
  grantInventoryItem,
  normalizeEquipmentLoadout,
  normalizeInventoryForCatalog,
  useInventoryItem,
  validateEquipmentCatalog,
  type EquipmentCatalog,
} from '../../src/player/equipment';

describe('equipment inventory', () => {
  it('validates the default equipment catalog', () => {
    expect(validateEquipmentCatalog(defaultEquipmentCatalog)).toEqual({
      ok: true,
      errors: [],
    });
  });

  it('normalizes inventory by dropping unknown items and clamping stack limits', () => {
    expect(
      normalizeInventoryForCatalog(defaultEquipmentCatalog, {
        items: [
          { itemId: equipmentItemIds.emergencyCrumb, quantity: 3 },
          { itemId: equipmentItemIds.emergencyCrumb, quantity: 9 },
          { itemId: 'missing_item', quantity: 1 },
        ],
      }),
    ).toEqual({
      items: [{ itemId: equipmentItemIds.emergencyCrumb, quantity: 5 }],
    });
  });

  it('equips a wearable item only when owned', () => {
    const emptyInventory = { items: [] };
    const emptyLoadout = { catalogId: defaultEquipmentCatalog.id, slotItems: {} };

    expect(
      equipInventoryItem(
        defaultEquipmentCatalog,
        emptyInventory,
        emptyLoadout,
        CRUMB_COURIER_REWARD_ID,
      ),
    ).toMatchObject({
      ok: false,
      reason: `Item '${CRUMB_COURIER_REWARD_ID}' is not in inventory.`,
    });

    const inventory = grantInventoryItem(
      defaultEquipmentCatalog,
      emptyInventory,
      CRUMB_COURIER_REWARD_ID,
    );

    expect(
      equipInventoryItem(
        defaultEquipmentCatalog,
        inventory,
        emptyLoadout,
        CRUMB_COURIER_REWARD_ID,
      ).loadout,
    ).toEqual({
      catalogId: defaultEquipmentCatalog.id,
      slotItems: {
        head: [CRUMB_COURIER_REWARD_ID],
      },
    });
  });

  it('normalizes loadouts against owned items and allowed slots', () => {
    expect(
      normalizeEquipmentLoadout(
        defaultEquipmentCatalog,
        {
          items: [{ itemId: CRUMB_COURIER_REWARD_ID, quantity: 1 }],
        },
        {
          catalogId: defaultEquipmentCatalog.id,
          slotItems: {
            head: [CRUMB_COURIER_REWARD_ID, 'missing_item'],
            beak: [CRUMB_COURIER_REWARD_ID],
          },
        },
      ),
    ).toEqual({
      catalogId: defaultEquipmentCatalog.id,
      slotItems: {
        head: [CRUMB_COURIER_REWARD_ID],
      },
    });
  });

  it('uses consumable items and returns their effects', () => {
    const inventory = {
      items: [{ itemId: equipmentItemIds.emergencyCrumb, quantity: 2 }],
    };
    const result = useInventoryItem(
      defaultEquipmentCatalog,
      inventory,
      { catalogId: defaultEquipmentCatalog.id, slotItems: {} },
      equipmentItemIds.emergencyCrumb,
    );

    expect(result.ok).toBe(true);
    expect(result.inventory).toEqual({
      items: [{ itemId: equipmentItemIds.emergencyCrumb, quantity: 1 }],
    });
    expect(result.effects).toEqual([
      {
        type: 'set-flag',
        id: 'ate_emergency_crumb',
      },
    ]);
  });

  it('reports malformed equipment catalogs', () => {
    const malformed = {
      ...defaultEquipmentCatalog,
      slots: [
        {
          ...defaultEquipmentCatalog.slots[0],
          maxItems: 0,
        },
      ],
      items: [
        {
          ...defaultEquipmentCatalog.items[0],
          equip: {
            slotIds: ['missing_slot'],
          },
        },
      ],
    } satisfies EquipmentCatalog;

    expect(validateEquipmentCatalog(malformed).errors).toEqual(
      expect.arrayContaining([
        "Equipment slot 'head' must allow at least one item.",
        `Equipment item '${CRUMB_COURIER_REWARD_ID}' references missing slot 'missing_slot'.`,
      ]),
    );
  });
});
