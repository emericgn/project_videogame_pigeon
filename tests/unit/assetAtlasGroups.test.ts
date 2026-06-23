import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface AssetManifestEntry {
  readonly approved_for_commercial_use?: boolean;
  readonly approved_for_project_use?: boolean;
  readonly file?: string;
  readonly id?: string;
  readonly project_use_scope?: string;
  readonly source_type?: string;
}

interface AssetManifest {
  readonly atlases?: readonly {
    readonly group_id: string;
    readonly id: string;
    readonly image: string;
    readonly metadata: string;
    readonly project_use_only_asset_ids: readonly string[];
    readonly scope: string;
    readonly theme_id: string;
  }[];
  readonly assets: readonly AssetManifestEntry[];
}

interface AtlasGroups {
  readonly maxPageSize: {
    readonly height: number;
    readonly width: number;
  };
  readonly padding: number;
  readonly groups: readonly {
    readonly id: string;
    readonly members: readonly {
      readonly assetId: string;
      readonly file: string;
      readonly frame: {
        readonly frameHeight?: number;
        readonly frameWidth?: number;
        readonly frames?: readonly number[];
        readonly mode: string;
      };
    }[];
    readonly output: {
      readonly image: string;
      readonly metadata: string;
    };
    readonly runtime?: {
      readonly budgetGroup: string;
      readonly loadPhase: string;
      readonly optional?: boolean;
      readonly packId: string;
      readonly zoneIds?: readonly string[];
      readonly zoneKinds?: readonly string[];
    };
  }[];
  readonly kind: string;
  readonly packingStatus: string;
  readonly scope: string;
  readonly themeId: string;
}

interface AssetSelections {
  readonly kind: string;
  readonly selections: readonly {
    readonly approvedForProjectUse: boolean;
    readonly decision: string;
    readonly selectedCells?: readonly {
      readonly rect: readonly number[];
    }[];
    readonly selectedAssetIds?: readonly string[];
    readonly selectedFrames?: readonly number[];
    readonly sourceAssetId: string;
  }[];
}

const rejectedRuntimeAssets = new Set([
  'craftpix-cyberpunk-icon-19-32x32',
  'craftpix-undead-loot-icon-25-32x32',
  'craftpix-mineral-icon-36-32x32',
  'craftpix-fantasy-ui-icons-16x16-sheet',
  'craftpix-bridges-topdown-tileset',
  'craftpix-cursed-land-ground-tileset',
  'craftpix-undead-skull-pile',
]);
const forestAtlasMembers = [
  'bois-de-vincennes-forest-tileset-32x32',
  'bois-de-vincennes-forest-rocks-124x124-sheet',
  'bois-de-vincennes-forest-leaves-32x32-sheet',
  'bois-de-vincennes-forest-tree-1',
  'bois-de-vincennes-forest-tree-2',
  'bois-de-vincennes-forest-tree-3',
] as const;
const batch2RuntimeDecorMembers = [
  'craftpix-green-zone-bush-17-50x25',
  'craftpix-topdown-bush-pink-flowers-32x32',
  'craftpix-topdown-fern-1-32x32',
  'craftpix-green-zone-stone-6-70x44',
  'craftpix-forest-chanterelles-1-32x32',
  'craftpix-cave-crystal-blue-green-32x32',
  'craftpix-cave-mushroom-1-light-32x32',
  'craftpix-green-zone-bench-1-45x22',
  'craftpix-cloud-white-shape-2-144x33',
  'craftpix-loot-envelope-32x32',
] as const;
const projectOnlyAtlasMemberSet = new Set<string>([
  ...forestAtlasMembers,
  ...batch2RuntimeDecorMembers,
]);

describe('P6 atlas grouping metadata', () => {
  it('groups only project-approved manifest assets', () => {
    const manifest = readJson<AssetManifest>(
      'assets/licenses/asset_manifest.json',
    );
    const manifestAssets = new Map(
      manifest.assets.map((entry) => [entry.id, entry]),
    );
    const manifestAtlases = new Map(
      (manifest.atlases ?? []).map((entry) => [entry.group_id, entry]),
    );
    const atlasGroups = readJson<AtlasGroups>(
      'assets/atlases/paris_paper_cutout/atlas-groups.json',
    );

    expect(atlasGroups).toMatchObject({
      kind: 'asset-atlas-groups',
      packingStatus: 'packed',
      scope: 'project',
      themeId: 'paris_paper_cutout',
    });
    expect(atlasGroups.groups.map((group) => group.id)).toEqual([
      'forest',
      'catacombes',
      'metro',
      'ui',
      'vfx',
      'batch1-runtime-decor',
      'batch1-path-candidates',
      'batch2-runtime-decor',
    ]);
    expect(
      atlasGroups.groups
        .find((group) => group.id === 'forest')
        ?.members.map((member) => member.assetId),
    ).toEqual(forestAtlasMembers);
    expect(
      atlasGroups.groups
        .find((group) => group.id === 'batch2-runtime-decor')
        ?.members.map((member) => member.assetId),
    ).toEqual(batch2RuntimeDecorMembers);
    expect(
      atlasGroups.groups.map((group) => [group.id, group.runtime]),
    ).toEqual([
      [
        'forest',
        {
          budgetGroup: 'nature',
          loadPhase: 'zone-entry',
          packId: 'nature-zone-visuals',
          zoneIds: ['bois_vincennes_night_clearing'],
          zoneKinds: ['nature'],
        },
      ],
      [
        'catacombes',
        {
          budgetGroup: 'interiors',
          loadPhase: 'zone-entry',
          packId: 'interiors-zone-visuals',
          zoneIds: ['catacombes_service_tunnels'],
        },
      ],
      [
        'metro',
        {
          budgetGroup: 'metro',
          loadPhase: 'zone-entry',
          packId: 'metro-zone-visuals',
          zoneKinds: ['metro'],
        },
      ],
      [
        'ui',
        {
          budgetGroup: 'ui',
          loadPhase: 'startup',
          packId: 'ui-startup',
        },
      ],
      [
        'vfx',
        {
          budgetGroup: 'shared',
          loadPhase: 'startup',
          packId: 'shared-vfx-startup',
        },
      ],
      [
        'batch1-runtime-decor',
        {
          budgetGroup: 'shared',
          loadPhase: 'zone-entry',
          packId: 'shared-zone-visuals',
          zoneIds: ['catacombes_service_tunnels'],
          zoneKinds: ['city', 'metro', 'restaurant', 'nature'],
        },
      ],
      [
        'batch1-path-candidates',
        {
          budgetGroup: 'shared',
          loadPhase: 'transition-prefetch',
          optional: true,
          packId: 'held-path-candidates',
        },
      ],
      [
        'batch2-runtime-decor',
        {
          budgetGroup: 'shared',
          loadPhase: 'zone-entry',
          packId: 'shared-zone-visuals',
          zoneIds: ['catacombes_service_tunnels'],
          zoneKinds: ['city', 'metro', 'restaurant', 'nature'],
        },
      ],
    ]);

    for (const group of atlasGroups.groups) {
      expect(group.output.image).toMatch(
        /^assets\/atlases\/paris_paper_cutout\/[a-z0-9-]+-atlas\.png$/,
      );
      expect(group.output.metadata).toMatch(
        /^assets\/atlases\/paris_paper_cutout\/[a-z0-9-]+-atlas\.json$/,
      );
      expect(manifestAtlases.get(group.id)).toMatchObject({
        group_id: group.id,
        image: group.output.image,
        metadata: group.output.metadata,
        scope: 'project',
        theme_id: 'paris_paper_cutout',
      });

      for (const member of group.members) {
        const manifestEntry = manifestAssets.get(member.assetId);

        expect(manifestEntry, member.assetId).toBeDefined();
        expect(manifestEntry?.file).toBe(member.file);
        expect(manifestEntry?.approved_for_project_use).toBe(true);
        expect(manifestEntry?.source_type).not.toBe('generated');
        expect(manifestEntry?.source_type).not.toBe('placeholder');
        expect(rejectedRuntimeAssets.has(member.assetId)).toBe(false);

        if (projectOnlyAtlasMemberSet.has(member.assetId)) {
          expect(manifestEntry?.approved_for_commercial_use).toBe(false);
          expect(manifestEntry?.project_use_scope).toBe('non-commercial');
          expect(manifestEntry?.source_type).toBe('external');
        }
      }
    }
  });

  it('defines stable frame keys and mobile-safe atlas page constraints', () => {
    const atlasGroups = readJson<AtlasGroups>(
      'assets/atlases/paris_paper_cutout/atlas-groups.json',
    );
    const outputPaths = new Set<string>();
    const frameKeys = new Set<string>();

    expect(atlasGroups.maxPageSize.width).toBeLessThanOrEqual(2048);
    expect(atlasGroups.maxPageSize.height).toBeLessThanOrEqual(2048);
    expect(Number.isInteger(atlasGroups.padding)).toBe(true);
    expect(atlasGroups.padding).toBeGreaterThanOrEqual(0);

    for (const group of atlasGroups.groups) {
      expect(outputPaths.has(group.output.image)).toBe(false);
      expect(outputPaths.has(group.output.metadata)).toBe(false);
      outputPaths.add(group.output.image);
      outputPaths.add(group.output.metadata);

      for (const member of group.members) {
        const memberFrameKeys = expectedFrameKeys(member);
        expect(memberFrameKeys.length).toBeGreaterThan(0);

        for (const frameKey of memberFrameKeys) {
          expect(frameKeys.has(frameKey)).toBe(false);
          expect(frameKey).toMatch(
            /^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*(?:\/frame-\d{4})?$/,
          );
          frameKeys.add(frameKey);
        }
      }
    }
  });

  it('records exact promoted crop and frame decisions', () => {
    const selections = readJson<AssetSelections>(
      'assets/atlases/paris_paper_cutout/asset-selections.json',
    );

    expect(selections.kind).toBe('asset-cell-selection-review');
    expect(
      selections.selections.find(
        (selection) =>
          selection.sourceAssetId === 'seth-boyles-32rogues-animals-sheet',
      )?.selectedCells,
    ).toHaveLength(8);
    expect(
      selections.selections.find(
        (selection) =>
          selection.sourceAssetId === 'craftpix-cyberpunk-icon-19-32x32',
      )?.decision,
    ).toBe('reject');
    expect(
      selections.selections.find(
        (selection) =>
          selection.sourceAssetId === 'craftpix-tiny-hero-jump-dust-sheet',
      )?.selectedFrames,
    ).toEqual([0, 1, 2]);
    expect(
      selections.selections.find(
        (selection) =>
          selection.sourceAssetId === 'craftpix-batch2-runtime-decor',
      )?.decision,
    ).toBe('promote-runtime-direct-slice');
    const huntAnimalSelection = selections.selections.find(
      (selection) =>
        selection.sourceAssetId === 'craftpix-batch2-hunt-animal-sheets',
    );
    expect(huntAnimalSelection?.decision).toBe(
      'promote-selected-ambient-runtime',
    );
    expect(huntAnimalSelection?.selectedAssetIds).toEqual([
      'craftpix-hunt-hare-walk-32x32-sheet',
      'craftpix-hunt-black-grouse-flight-32x32-sheet',
    ]);

    for (const selection of selections.selections) {
      if (selection.decision.startsWith('promote')) {
        expect(selection.approvedForProjectUse).toBe(true);
      }

      for (const cell of selection.selectedCells ?? []) {
        expect(cell.rect).toHaveLength(4);
        expect(cell.rect.every((value) => Number.isInteger(value) && value >= 0))
          .toBe(true);
      }
    }
  });
});

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

function expectedFrameKeys(member: AtlasGroups['groups'][number]['members'][number]) {
  if (member.frame.mode === 'image') {
    return [member.assetId];
  }

  expect(['sheet', 'tileset']).toContain(member.frame.mode);
  expect(member.frame.frameWidth).toBeGreaterThan(0);
  expect(member.frame.frameHeight).toBeGreaterThan(0);

  const frameWidth = member.frame.frameWidth ?? 0;
  const frameHeight = member.frame.frameHeight ?? 0;
  const dimensions = readPngDimensions(member.file);

  expect(dimensions.width % frameWidth).toBe(0);
  expect(dimensions.height % frameHeight).toBe(0);

  const totalFrames = (dimensions.width / frameWidth) * (dimensions.height / frameHeight);
  const frames =
    member.frame.frames ??
    Array.from({ length: totalFrames }, (_value, frameIndex) => frameIndex);

  for (const frameIndex of frames) {
    expect(Number.isInteger(frameIndex)).toBe(true);
    expect(frameIndex).toBeGreaterThanOrEqual(0);
    expect(frameIndex).toBeLessThan(totalFrames);
  }

  return frames.map(
    (frameIndex) => `${member.assetId}/frame-${String(frameIndex).padStart(4, '0')}`,
  );
}

function readPngDimensions(path: string) {
  const data = readFileSync(path);

  expect(data.subarray(0, 8)).toEqual(
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  );

  return {
    height: data.readUInt32BE(20),
    width: data.readUInt32BE(16),
  };
}
