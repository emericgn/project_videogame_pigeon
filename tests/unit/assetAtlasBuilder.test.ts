import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

interface BuiltAtlasGroupSummary {
    readonly frameCount: number;
    readonly groupId: string;
    readonly image: string;
    readonly imageSha256: string;
    readonly metadata: string;
    readonly metadataSha256: string;
    readonly pageHeight: number;
    readonly pageWidth: number;
    readonly projectUseOnlyAssetIds: readonly string[];
}

interface AtlasBuildReport {
    readonly actions: readonly string[];
    readonly errors: readonly string[];
    readonly groups: readonly BuiltAtlasGroupSummary[];
    readonly mode: string;
}

interface AssetAtlasBuilderModule {
    readonly buildAssetAtlases: (options?: {
        readonly groupsPath?: string;
        readonly manifestPath?: string;
        readonly mode?: 'check' | 'dry-run' | 'write';
    }) => AtlasBuildReport;
    readonly parseArgs: (args: readonly string[]) => {
        readonly groupsPath: string;
        readonly manifestPath: string;
        readonly mode?: string;
    };
}

describe('asset atlas builder public API', () => {
    it('builds deterministic dry-run summaries without writing outputs', async () => {
        const { buildAssetAtlases } = await loadBuilderModule();
        const report = buildAssetAtlases({ mode: 'dry-run' });
        const repeatedReport = buildAssetAtlases({ mode: 'dry-run' });

        expect(report.errors).toEqual([]);
        expect(report.mode).toBe('dry-run');
        expect(report.groups.map((group) => group.groupId)).toEqual([
            'forest',
            'catacombes',
            'metro',
            'ui',
            'vfx',
            'batch1-runtime-decor',
            'batch1-path-candidates',
            'batch2-runtime-decor',
        ]);
        expect(report.groups.map(stableGroupSummary)).toEqual(
            repeatedReport.groups.map(stableGroupSummary),
        );
        expect(report.actions.every((action) => action.startsWith('Dry run:'))).toBe(
            true,
        );
    });

    it('reports committed atlas outputs as current in check mode', async () => {
        const { buildAssetAtlases } = await loadBuilderModule();
        const report = buildAssetAtlases({ mode: 'check' });

        expect(report.errors).toEqual([]);
        expect(report.actions).toContainEqual(
            expect.stringMatching(
                /^Check atlas image assets\/atlases\/paris_paper_cutout\/forest-atlas\.png \(\d+x\d+, \d+ frames\)\.$/,
            ),
        );
    });

    it('rejects unsupported atlas input through the public build function', async () => {
        const { buildAssetAtlases } = await loadBuilderModule();
        const rootDir = createUnsupportedInputFixture();

        expect(() =>
            buildAssetAtlases({
                groupsPath: join(rootDir, 'assets/atlases/test_theme/atlas-groups.json'),
                manifestPath: join(rootDir, 'assets/licenses/asset_manifest.json'),
                mode: 'dry-run',
            }),
        ).toThrow(/Unsupported frame mode for "unsupported-mode-icon-4x4": nine-slice/);
    });

    it('parses write and check modes through the exported CLI parser', async () => {
        const { parseArgs } = await loadBuilderModule();

        expect(
            parseArgs([
                '--check',
                '--groups',
                'assets/atlases/paris_paper_cutout/atlas-groups.json',
                '--manifest=assets/licenses/asset_manifest.json',
            ]),
        ).toMatchObject({
            groupsPath: 'assets/atlases/paris_paper_cutout/atlas-groups.json',
            manifestPath: 'assets/licenses/asset_manifest.json',
            mode: 'check',
        });

        expect(() => parseArgs(['--write', '--check'])).toThrow(/Choose exactly one/);
    });
});

async function loadBuilderModule(): Promise<AssetAtlasBuilderModule> {
    return (await import(
        pathToFileURL(resolve('scripts/assets/build_asset_atlas.js')).href
    )) as AssetAtlasBuilderModule;
}

function stableGroupSummary(group: BuiltAtlasGroupSummary) {
    return {
        frameCount: group.frameCount,
        groupId: group.groupId,
        image: group.image,
        imageSha256: group.imageSha256,
        metadata: group.metadata,
        metadataSha256: group.metadataSha256,
        pageHeight: group.pageHeight,
        pageWidth: group.pageWidth,
        projectUseOnlyAssetIds: group.projectUseOnlyAssetIds,
    };
}

function createUnsupportedInputFixture() {
    const rootDir = mkdtempSync(join(tmpdir(), 'pigeon-atlas-builder-invalid-'));

    writeFixtureFile(
        rootDir,
        'assets/processed/ui/unsupported-mode-icon-4x4.png',
        readFileSync('assets/processed/ui/craftpix-cyberpunk-icon-01-32x32.png'),
    );
    writeJson(rootDir, 'assets/atlases/test_theme/atlas-groups.json', {
        assetRoot: join(rootDir, 'assets/processed'),
        atlasRoot: join(rootDir, 'assets/atlases/test_theme'),
        groups: [
            {
                id: 'ui',
                members: [
                    {
                        assetId: 'unsupported-mode-icon-4x4',
                        file: join(
                            rootDir,
                            'assets/processed/ui/unsupported-mode-icon-4x4.png',
                        ),
                        frame: {
                            mode: 'nine-slice',
                        },
                    },
                ],
                output: {
                    image: join(rootDir, 'assets/atlases/test_theme/ui-atlas.png'),
                    metadata: join(rootDir, 'assets/atlases/test_theme/ui-atlas.json'),
                },
            },
        ],
        maxPageSize: {
            height: 32,
            width: 32,
        },
        padding: 2,
        scope: 'project',
        themeId: 'test_theme',
    });
    writeJson(rootDir, 'assets/licenses/asset_manifest.json', {
        assets: [
            {
                approved_for_commercial_use: true,
                approved_for_project_use: true,
                category: 'ui',
                file: join(rootDir, 'assets/processed/ui/unsupported-mode-icon-4x4.png'),
                id: 'unsupported-mode-icon-4x4',
                notes: 'Builder unsupported-input fixture.',
                source_type: 'existing-project',
            },
        ],
    });

    return rootDir;
}

function writeFixtureFile(rootDir: string, path: string, data: Buffer | string) {
    const absolutePath = join(rootDir, path);
    mkdirSync(dirname(absolutePath), { recursive: true });
    writeFileSync(absolutePath, data);
}

function writeJson(rootDir: string, path: string, data: unknown) {
    writeFixtureFile(rootDir, path, `${JSON.stringify(data, null, 4)}\n`);
}
