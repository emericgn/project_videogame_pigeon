import type {
  EquipmentLoadoutState,
  InventoryState,
} from '../runtime/saveState';

export interface EquipmentCatalog {
  readonly schemaVersion: '0.1.0';
  readonly kind: 'equipment-catalog';
  readonly id: string;
  readonly version: string;
  readonly displayName: string;
  readonly slots: readonly EquipmentSlotDefinition[];
  readonly items: readonly ItemDefinition[];
}

export interface EquipmentSlotDefinition {
  readonly id: string;
  readonly kind: 'head' | 'neck' | 'wings' | 'feet' | 'back' | 'beak' | 'body';
  readonly displayName: string;
  readonly maxItems: number;
  readonly allowedTags: readonly string[];
}

export interface ItemDefinition {
  readonly id: string;
  readonly displayName: string;
  readonly description: string;
  readonly itemType: 'wearable' | 'usable' | 'quest' | 'currency' | 'material';
  readonly stackLimit: number;
  readonly tags: readonly string[];
  readonly equip?: {
    readonly slotIds: readonly string[];
  };
  readonly use?: {
    readonly consumesItem: boolean;
    readonly effects: readonly EquipmentEffect[];
  };
}

export interface EquipmentEffect {
  readonly type: 'set-flag' | 'add-item' | 'play-cue' | 'custom';
  readonly id: string;
  readonly quantity?: number;
}

export interface EquipmentValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

export interface EquipmentActionResult {
  readonly ok: boolean;
  readonly reason?: string;
  readonly inventory: InventoryState;
  readonly loadout: EquipmentLoadoutState;
  readonly effects: readonly EquipmentEffect[];
}

export function validateEquipmentCatalog(
  catalog: EquipmentCatalog,
): EquipmentValidationResult {
  const errors: string[] = [];
  const slotIds = new Set<string>();
  const itemIds = new Set<string>();

  for (const slot of catalog.slots) {
    if (slotIds.has(slot.id)) {
      errors.push(`Duplicate equipment slot id '${slot.id}'.`);
    }
    slotIds.add(slot.id);

    if (slot.maxItems < 1) {
      errors.push(`Equipment slot '${slot.id}' must allow at least one item.`);
    }
  }

  for (const item of catalog.items) {
    if (itemIds.has(item.id)) {
      errors.push(`Duplicate equipment item id '${item.id}'.`);
    }
    itemIds.add(item.id);

    if (item.stackLimit < 1) {
      errors.push(`Equipment item '${item.id}' must have a positive stack limit.`);
    }

    if (item.itemType === 'wearable' && !item.equip) {
      errors.push(`Wearable item '${item.id}' must define equip behavior.`);
    }

    if (item.itemType === 'usable' && !item.use) {
      errors.push(`Usable item '${item.id}' must define use behavior.`);
    }

    for (const slotId of item.equip?.slotIds ?? []) {
      if (!slotIds.has(slotId)) {
        errors.push(`Equipment item '${item.id}' references missing slot '${slotId}'.`);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function normalizeInventoryForCatalog(
  catalog: EquipmentCatalog,
  inventory: InventoryState,
): InventoryState {
  const quantities = new Map<string, number>();

  for (const entry of inventory.items) {
    const item = findItem(catalog, entry.itemId);

    if (!item || entry.quantity < 1) {
      continue;
    }

    const nextQuantity = (quantities.get(entry.itemId) ?? 0) + entry.quantity;
    quantities.set(entry.itemId, Math.min(nextQuantity, item.stackLimit));
  }

  return {
    items: Array.from(quantities.entries()).map(([itemId, quantity]) => ({
      itemId,
      quantity,
    })),
  };
}

export function grantInventoryItem(
  catalog: EquipmentCatalog,
  inventory: InventoryState,
  itemId: string,
  quantity = 1,
): InventoryState {
  return normalizeInventoryForCatalog(catalog, {
    items: [...inventory.items, { itemId, quantity }],
  });
}

export function normalizeEquipmentLoadout(
  catalog: EquipmentCatalog,
  inventory: InventoryState,
  loadout: EquipmentLoadoutState,
): EquipmentLoadoutState {
  const normalizedInventory = normalizeInventoryForCatalog(catalog, inventory);
  const ownedItemIds = new Set(normalizedInventory.items.map((item) => item.itemId));
  const slotItems: Record<string, readonly string[]> = {};

  for (const slot of catalog.slots) {
    const candidateItemIds = loadout.slotItems[slot.id] ?? [];
    const equippedIds = candidateItemIds.filter((itemId) => {
      const item = findItem(catalog, itemId);

      return (
        ownedItemIds.has(itemId) &&
        item?.itemType === 'wearable' &&
        item.equip?.slotIds.includes(slot.id)
      );
    });

    if (equippedIds.length > 0) {
      slotItems[slot.id] = equippedIds.slice(0, slot.maxItems);
    }
  }

  return {
    catalogId: catalog.id,
    slotItems,
  };
}

export function equipInventoryItem(
  catalog: EquipmentCatalog,
  inventory: InventoryState,
  loadout: EquipmentLoadoutState,
  itemId: string,
): EquipmentActionResult {
  const normalizedInventory = normalizeInventoryForCatalog(catalog, inventory);
  const item = findItem(catalog, itemId);

  if (!item || item.itemType !== 'wearable' || !item.equip) {
    return failedEquipmentAction(
      normalizedInventory,
      loadout,
      `Item '${itemId}' is not wearable.`,
    );
  }

  if (!normalizedInventory.items.some((entry) => entry.itemId === itemId)) {
    return failedEquipmentAction(
      normalizedInventory,
      loadout,
      `Item '${itemId}' is not in inventory.`,
    );
  }

  const normalizedLoadout = normalizeEquipmentLoadout(
    catalog,
    normalizedInventory,
    loadout,
  );
  const slotId = item.equip.slotIds[0];
  const slot = catalog.slots.find((candidate) => candidate.id === slotId);

  if (!slot) {
    return failedEquipmentAction(
      normalizedInventory,
      normalizedLoadout,
      `Item '${itemId}' has no valid equipment slot.`,
    );
  }

  return {
    ok: true,
    inventory: normalizedInventory,
    loadout: {
      catalogId: catalog.id,
      slotItems: {
        ...normalizedLoadout.slotItems,
        [slot.id]: [itemId, ...(normalizedLoadout.slotItems[slot.id] ?? [])].slice(
          0,
          slot.maxItems,
        ),
      },
    },
    effects: [],
  };
}

export function useInventoryItem(
  catalog: EquipmentCatalog,
  inventory: InventoryState,
  loadout: EquipmentLoadoutState,
  itemId: string,
): EquipmentActionResult {
  const normalizedInventory = normalizeInventoryForCatalog(catalog, inventory);
  const item = findItem(catalog, itemId);

  if (!item || item.itemType !== 'usable' || !item.use) {
    return failedEquipmentAction(
      normalizedInventory,
      loadout,
      `Item '${itemId}' is not usable.`,
    );
  }

  const entry = normalizedInventory.items.find((candidate) => candidate.itemId === itemId);
  if (!entry) {
    return failedEquipmentAction(
      normalizedInventory,
      loadout,
      `Item '${itemId}' is not in inventory.`,
    );
  }

  const inventoryAfterUse = item.use.consumesItem
    ? {
        items: normalizedInventory.items
          .map((candidate) =>
            candidate.itemId === itemId
              ? { ...candidate, quantity: candidate.quantity - 1 }
              : candidate,
          )
          .filter((candidate) => candidate.quantity > 0),
      }
    : normalizedInventory;

  return {
    ok: true,
    inventory: inventoryAfterUse,
    loadout: normalizeEquipmentLoadout(catalog, inventoryAfterUse, loadout),
    effects: item.use.effects,
  };
}

function failedEquipmentAction(
  inventory: InventoryState,
  loadout: EquipmentLoadoutState,
  reason: string,
): EquipmentActionResult {
  return {
    ok: false,
    reason,
    inventory,
    loadout,
    effects: [],
  };
}

function findItem(
  catalog: EquipmentCatalog,
  itemId: string,
): ItemDefinition | undefined {
  return catalog.items.find((item) => item.id === itemId);
}
