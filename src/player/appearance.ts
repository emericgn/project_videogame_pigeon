import type { AppearanceState } from '../runtime/saveState';
import type { PlayerPrimitiveTheme } from '../themes/visualTheme';

export type AppearanceSlotKind = 'body' | 'feathers' | 'accessory';

export interface AppearanceSlotDefinition {
  readonly id: string;
  readonly kind: AppearanceSlotKind;
  readonly displayName: string;
  readonly required: boolean;
  readonly layerOrder: number;
  readonly defaultOptionId: string;
  readonly allowedOptionIds: readonly string[];
}

export interface AppearanceOptionDefinition {
  readonly id: string;
  readonly slotId: string;
  readonly displayName: string;
  readonly unlockCondition?: 'default' | 'reward';
  readonly renderOverrides?: Partial<AppearanceRenderStyle>;
}

export interface AppearanceCatalog {
  readonly schemaVersion: '0.1.0';
  readonly kind: 'player-customization';
  readonly id: string;
  readonly version: string;
  readonly displayName: string;
  readonly slots: readonly AppearanceSlotDefinition[];
  readonly options: readonly AppearanceOptionDefinition[];
  readonly presets: readonly AppearancePreset[];
}

export interface AppearancePreset {
  readonly id: string;
  readonly displayName: string;
  readonly slotSelections: Readonly<Record<string, string>>;
}

export interface AppearanceRenderStyle {
  readonly bodyColor: number;
  readonly headColor: number;
  readonly wingColor: number;
  readonly wingHopColor: number;
  readonly beretColor: number;
  readonly showBeretAccessory: boolean;
}

export interface AppearanceValidationResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

export function validateAppearanceCatalog(
  catalog: AppearanceCatalog,
): AppearanceValidationResult {
  const errors: string[] = [];
  const slotIds = new Set<string>();
  const optionIds = new Set<string>();

  for (const slot of catalog.slots) {
    if (slotIds.has(slot.id)) {
      errors.push(`Duplicate appearance slot id '${slot.id}'.`);
    }
    slotIds.add(slot.id);
  }

  for (const option of catalog.options) {
    if (optionIds.has(option.id)) {
      errors.push(`Duplicate appearance option id '${option.id}'.`);
    }
    optionIds.add(option.id);

    if (!slotIds.has(option.slotId)) {
      errors.push(
        `Appearance option '${option.id}' references missing slot '${option.slotId}'.`,
      );
    }
  }

  for (const slot of catalog.slots) {
    if (!optionIds.has(slot.defaultOptionId)) {
      errors.push(
        `Appearance slot '${slot.id}' references missing default option '${slot.defaultOptionId}'.`,
      );
    }

    for (const optionId of slot.allowedOptionIds) {
      if (!optionIds.has(optionId)) {
        errors.push(
          `Appearance slot '${slot.id}' allows missing option '${optionId}'.`,
        );
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}

export function normalizeAppearanceForCatalog(
  catalog: AppearanceCatalog,
  state: AppearanceState,
): AppearanceState {
  const validation = validateAppearanceCatalog(catalog);

  if (!validation.ok) {
    throw new Error(
      `Invalid appearance catalog '${catalog.id}': ${validation.errors.join(' ')}`,
    );
  }

  const unlockedOptionIds = new Set(state.unlockedOptionIds ?? []);
  const slotSelections: Record<string, string> = {};

  for (const slot of catalog.slots) {
    const selectedOptionId = state.slotSelections[slot.id];
    const selectedOption = selectedOptionId
      ? findAllowedOption(catalog, slot, selectedOptionId)
      : undefined;
    const canUseSelected =
      selectedOption && isAppearanceOptionUnlocked(selectedOption, unlockedOptionIds);

    if (canUseSelected) {
      slotSelections[slot.id] = selectedOption.id;
      continue;
    }

    if (slot.required || selectedOptionId) {
      slotSelections[slot.id] = slot.defaultOptionId;
    }
  }

  return {
    catalogId: catalog.id,
    slotSelections,
    colorSelections: state.colorSelections ? { ...state.colorSelections } : {},
    unlockedOptionIds: [...unlockedOptionIds],
  };
}

export function resolveAppearanceRenderStyle(
  catalog: AppearanceCatalog,
  state: AppearanceState,
  fallback: PlayerPrimitiveTheme,
): AppearanceRenderStyle {
  const normalized = normalizeAppearanceForCatalog(catalog, state);
  const baseStyle: AppearanceRenderStyle = {
    bodyColor: fallback.bodyColor,
    headColor: fallback.headColor,
    wingColor: fallback.wingColor,
    wingHopColor: fallback.wingHopColor,
    beretColor: fallback.beretColor,
    showBeretAccessory: false,
  };

  return Object.values(normalized.slotSelections).reduce(
    (style, optionId) => {
      const option = catalog.options.find((candidate) => candidate.id === optionId);

      return {
        ...style,
        ...option?.renderOverrides,
      };
    },
    baseStyle,
  );
}

function findAllowedOption(
  catalog: AppearanceCatalog,
  slot: AppearanceSlotDefinition,
  optionId: string,
): AppearanceOptionDefinition | undefined {
  if (!slot.allowedOptionIds.includes(optionId)) {
    return undefined;
  }

  return catalog.options.find((option) => option.id === optionId);
}

function isAppearanceOptionUnlocked(
  option: AppearanceOptionDefinition,
  unlockedOptionIds: ReadonlySet<string>,
): boolean {
  return (
    option.unlockCondition !== 'reward' ||
    unlockedOptionIds.has(option.id)
  );
}
