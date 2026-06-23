import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface AssetManifestEntry {
  readonly approved_for_project_use?: boolean;
  readonly file?: string;
  readonly id?: string;
  readonly source_type?: string;
}

interface AssetManifest {
  readonly assets: readonly AssetManifestEntry[];
}

interface AtlasGroups {
  readonly groups: readonly {
    readonly id: string;
    readonly members: readonly {
      readonly assetId: string;
      readonly file: string;
    }[];
    readonly output: {
      readonly image: string;
      readonly metadata: string;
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
    readonly selectedFrames?: readonly number[];
    readonly sourceAssetId: string;
  }[];
}

const rejectedRuntimeAssets = new Set([
  'craftpix-cyberpunk-icon-19-32x32',
  'craftpix-undead-loot-icon-25-32x32',
  'craftpix-mineral-icon-36-32x32',
]);

describe('P6 atlas grouping metadata', () => {
  it('groups only project-approved manifest assets', () => {
    const manifestAssets = new Map(
      readJson<AssetManifest>('assets/licenses/asset_manifest.json').assets.map(
        (entry) => [entry.id, entry],
      ),
    );
    const atlasGroups = readJson<AtlasGroups>(
      'assets/atlases/paris_paper_cutout/atlas-groups.json',
    );

    expect(atlasGroups).toMatchObject({
      kind: 'asset-atlas-groups',
      packingStatus: 'metadata-only',
      scope: 'project',
      themeId: 'paris_paper_cutout',
    });
    expect(atlasGroups.groups.map((group) => group.id)).toEqual([
      'player',
      'forest',
      'catacombes',
      'metro',
      'ui',
      'vfx',
    ]);

    for (const group of atlasGroups.groups) {
      expect(group.output.image).toMatch(
        /^assets\/atlases\/paris_paper_cutout\/[a-z-]+-atlas\.png$/,
      );
      expect(group.output.metadata).toMatch(
        /^assets\/atlases\/paris_paper_cutout\/[a-z-]+-atlas\.json$/,
      );

      for (const member of group.members) {
        const manifestEntry = manifestAssets.get(member.assetId);

        expect(manifestEntry, member.assetId).toBeDefined();
        expect(manifestEntry?.file).toBe(member.file);
        expect(manifestEntry?.approved_for_project_use).toBe(true);
        expect(manifestEntry?.source_type).not.toBe('placeholder');
        expect(rejectedRuntimeAssets.has(member.assetId)).toBe(false);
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
