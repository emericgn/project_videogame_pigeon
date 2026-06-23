import { createHash } from 'node:crypto';
import {
    existsSync,
    mkdtempSync,
    mkdirSync,
    readFileSync,
    writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

interface AssetManifest {
    readonly assets: readonly unknown[];
    readonly atlases?: readonly unknown[];
}

interface AtlasGroups {
    readonly groups: readonly {
        readonly output: {
            readonly image: string;
            readonly metadata: string;
        };
    }[];
    readonly packingStatus: string;
}

interface ValidationReport {
    readonly atlasEntries: number;
    readonly atlasGroups: number;
    readonly atlasOutputs: number;
    readonly errors: readonly string[];
    readonly warnings: readonly string[];
}

type ValidateAssets = (options?: {
    readonly atlasGroupsPath?: string;
    readonly gameplaySourceDir?: string;
    readonly manifestPath?: string;
    readonly processedDir?: string;
    readonly requireAtlases?: boolean;
    readonly rootDir?: string;
    readonly validateAtlases?: boolean;
}) => ValidationReport;

const pngSignature = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

describe('asset atlas output validation', () => {
    it('accepts generated atlas files with hashes, page bounds, and member traces', async () => {
        const validateAssets = await loadValidateAssets();
        const rootDir = createValidAtlasFixture();

        const report = validateAssets({
            atlasGroupsPath: 'assets/atlases/test_theme/atlas-groups.json',
            gameplaySourceDir: 'src',
            manifestPath: 'assets/licenses/asset_manifest.json',
            processedDir: 'assets/processed',
            requireAtlases: true,
            rootDir,
            validateAtlases: true,
        });

        expect(report.errors).toEqual([]);
        expect(report.atlasEntries).toBe(1);
        expect(report.atlasGroups).toBe(1);
        expect(report.atlasOutputs).toBe(2);
        expect(report.warnings).toContain(
            'project-use only; not approved for commercial release: assets/processed/ui/project-only-sheet-4x4-sheet.png',
        );
    });

    it('detects stale atlas output hashes', async () => {
        const validateAssets = await loadValidateAssets();
        const rootDir = createValidAtlasFixture();
        writeFixtureFile(
            rootDir,
            'assets/atlases/test_theme/ui-atlas.png',
            createPngHeader(24, 8),
        );

        const report = validateAssets({
            atlasGroupsPath: 'assets/atlases/test_theme/atlas-groups.json',
            manifestPath: 'assets/licenses/asset_manifest.json',
            processedDir: 'assets/processed',
            requireAtlases: true,
            rootDir,
            validateAtlases: true,
        });

        expect(report.errors).toContain(
            'atlas image hash mismatch: assets/atlases/test_theme/ui-atlas.png',
        );
    });

    it('checks frame/member traceability and project-only replacement lists', async () => {
        const validateAssets = await loadValidateAssets();
        const rootDir = createValidAtlasFixture();
        const manifest = readJson<MutableAssetManifest>(
            rootDir,
            'assets/licenses/asset_manifest.json',
        );

        manifest.atlases[0].project_use_only_asset_ids = [];
        manifest.atlases[0].members[1].frame_keys = [
            'project-only-sheet-4x4-sheet/frame-0000',
        ];
        writeJson(rootDir, 'assets/licenses/asset_manifest.json', manifest);

        const report = validateAssets({
            atlasGroupsPath: 'assets/atlases/test_theme/atlas-groups.json',
            manifestPath: 'assets/licenses/asset_manifest.json',
            processedDir: 'assets/processed',
            requireAtlases: true,
            rootDir,
            validateAtlases: true,
        });

        expect(report.errors).toEqual(
            expect.arrayContaining([
                'atlas project-use-only replacement list mismatch for group: ui',
                'atlas member frame_keys mismatch for project-only-sheet-4x4-sheet',
            ]),
        );
    });

    it('rejects unsupported atlas inputs before outputs are required', async () => {
        const validateAssets = await loadValidateAssets();
        const rootDir = createInvalidAtlasInputFixture();

        const report = validateAssets({
            atlasGroupsPath: 'assets/atlases/test_theme/atlas-groups.json',
            manifestPath: 'assets/licenses/asset_manifest.json',
            processedDir: 'assets/processed',
            rootDir,
            validateAtlases: true,
        });

        expect(report.errors).toEqual(
            expect.arrayContaining([
                'unsupported atlas frame mode for unsupported-mode-icon-4x4 in group ui: nine-slice',
                'atlas member sheet dimensions are not divisible by frame size: assets/processed/ui/broken-sheet-4x4-sheet.png',
                'atlas member file missing: assets/processed/ui/missing-icon-4x4.png',
                'unsupported atlas input PNG format: assets/processed/ui/rgb-icon-4x4.png bit depth 8, color type 2, interlace 0',
            ]),
        );
    });

    it('keeps committed atlas output state aligned with atlas packing status', async () => {
        const atlasGroups = readJson<AtlasGroups>(
            process.cwd(),
            'assets/atlases/paris_paper_cutout/atlas-groups.json',
        );
        const manifest = readJson<AssetManifest>(
            process.cwd(),
            'assets/licenses/asset_manifest.json',
        );
        const outputFiles = atlasGroups.groups.flatMap((group) => [
            group.output.image,
            group.output.metadata,
        ]);
        const committedOutputFiles = outputFiles.filter((path) => existsSync(path));

        if (atlasGroups.packingStatus === 'metadata-only') {
            expect(committedOutputFiles).toEqual([]);
            expect(manifest.atlases ?? []).toEqual([]);
            return;
        }

        const validateAssets = await loadValidateAssets();
        const report = validateAssets({
            requireAtlases: true,
            validateAtlases: true,
        });

        expect(report.errors).toEqual([]);
        expect(committedOutputFiles.sort()).toEqual(outputFiles.sort());
    });
});

async function loadValidateAssets(): Promise<ValidateAssets> {
    const module = (await import(
        pathToFileURL(resolve('scripts/assets/validate_assets.js')).href
    )) as { readonly validateAssets: ValidateAssets };

    return module.validateAssets;
}

function createValidAtlasFixture() {
    const rootDir = mkdtempSync(join(tmpdir(), 'pigeon-atlas-valid-'));
    const metadata = {
        frames: {
            'commercial-icon-4x4': atlasFrame(0, 0, 4, 4),
            'project-only-sheet-4x4-sheet/frame-0000': atlasFrame(6, 0, 4, 4),
            'project-only-sheet-4x4-sheet/frame-0001': atlasFrame(12, 0, 4, 4),
        },
        meta: {
            image: 'ui-atlas.png',
            scale: '1',
            size: {
                h: 8,
                w: 16,
            },
        },
    };

    writeFixtureFile(
        rootDir,
        'assets/processed/ui/commercial-icon-4x4.png',
        createPngHeader(4, 4),
    );
    writeFixtureFile(
        rootDir,
        'assets/processed/ui/project-only-sheet-4x4-sheet.png',
        createPngHeader(8, 4),
    );
    writeFixtureFile(
        rootDir,
        'assets/atlases/test_theme/ui-atlas.png',
        createPngHeader(16, 8),
    );
    writeJson(rootDir, 'assets/atlases/test_theme/ui-atlas.json', metadata);
    writeJson(rootDir, 'assets/atlases/test_theme/atlas-groups.json', {
        assetRoot: 'assets/processed',
        atlasRoot: 'assets/atlases/test_theme',
        groups: [
            {
                id: 'ui',
                members: [
                    {
                        assetId: 'commercial-icon-4x4',
                        file: 'assets/processed/ui/commercial-icon-4x4.png',
                        frame: {
                            mode: 'image',
                        },
                    },
                    {
                        assetId: 'project-only-sheet-4x4-sheet',
                        file: 'assets/processed/ui/project-only-sheet-4x4-sheet.png',
                        frame: {
                            frameHeight: 4,
                            frameWidth: 4,
                            frames: [0, 1],
                            mode: 'sheet',
                        },
                    },
                ],
                output: {
                    image: 'assets/atlases/test_theme/ui-atlas.png',
                    metadata: 'assets/atlases/test_theme/ui-atlas.json',
                },
            },
        ],
        kind: 'asset-atlas-groups',
        maxPageSize: {
            height: 32,
            width: 32,
        },
        packingStatus: 'generated',
        padding: 2,
        scope: 'project',
        schemaVersion: '0.1.0',
        themeId: 'test_theme',
    });
    writeJson(rootDir, 'assets/licenses/asset_manifest.json', {
        assets: [
            manifestAsset({
                approvedForCommercialUse: true,
                id: 'commercial-icon-4x4',
                projectUseScope: 'commercial',
            }),
            manifestAsset({
                approvedForCommercialUse: false,
                file: 'assets/processed/ui/project-only-sheet-4x4-sheet.png',
                id: 'project-only-sheet-4x4-sheet',
                projectUseScope: 'non-commercial',
            }),
        ],
        atlases: [
            {
                approved_for_commercial_use: false,
                approved_for_project_use: true,
                group_id: 'ui',
                id: 'test-theme-ui-atlas',
                image: 'assets/atlases/test_theme/ui-atlas.png',
                image_sha256: sha256File(rootDir, 'assets/atlases/test_theme/ui-atlas.png'),
                members: [
                    {
                        asset_id: 'commercial-icon-4x4',
                        file: 'assets/processed/ui/commercial-icon-4x4.png',
                        frame_keys: ['commercial-icon-4x4'],
                    },
                    {
                        asset_id: 'project-only-sheet-4x4-sheet',
                        file: 'assets/processed/ui/project-only-sheet-4x4-sheet.png',
                        frame_keys: [
                            'project-only-sheet-4x4-sheet/frame-0000',
                            'project-only-sheet-4x4-sheet/frame-0001',
                        ],
                    },
                ],
                metadata: 'assets/atlases/test_theme/ui-atlas.json',
                metadata_sha256: sha256File(
                    rootDir,
                    'assets/atlases/test_theme/ui-atlas.json',
                ),
                project_use_only_asset_ids: ['project-only-sheet-4x4-sheet'],
                scope: 'project',
                theme_id: 'test_theme',
            },
        ],
    });

    return rootDir;
}

function createInvalidAtlasInputFixture() {
    const rootDir = mkdtempSync(join(tmpdir(), 'pigeon-atlas-invalid-'));

    writeFixtureFile(
        rootDir,
        'assets/processed/ui/unsupported-mode-icon-4x4.png',
        createPngHeader(4, 4),
    );
    writeFixtureFile(
        rootDir,
        'assets/processed/ui/broken-sheet-4x4-sheet.png',
        createPngHeader(7, 4),
    );
    writeFixtureFile(
        rootDir,
        'assets/processed/ui/rgb-icon-4x4.png',
        createPngHeader(4, 4, { colorType: 2 }),
    );
    writeJson(rootDir, 'assets/atlases/test_theme/atlas-groups.json', {
        groups: [
            {
                id: 'ui',
                members: [
                    groupMember('unsupported-mode-icon-4x4', {
                        mode: 'nine-slice',
                    }),
                    groupMember('broken-sheet-4x4-sheet', {
                        frameHeight: 4,
                        frameWidth: 4,
                        mode: 'sheet',
                    }),
                    groupMember('missing-icon-4x4', {
                        mode: 'image',
                    }),
                    groupMember('rgb-icon-4x4', {
                        mode: 'image',
                    }),
                ],
                output: {
                    image: 'assets/atlases/test_theme/ui-atlas.png',
                    metadata: 'assets/atlases/test_theme/ui-atlas.json',
                },
            },
        ],
        maxPageSize: {
            height: 32,
            width: 32,
        },
        padding: 2,
        themeId: 'test_theme',
    });
    writeJson(rootDir, 'assets/licenses/asset_manifest.json', {
        assets: [
            manifestAsset({ id: 'unsupported-mode-icon-4x4' }),
            manifestAsset({
                file: 'assets/processed/ui/broken-sheet-4x4-sheet.png',
                id: 'broken-sheet-4x4-sheet',
            }),
            manifestAsset({
                file: 'assets/processed/ui/missing-icon-4x4.png',
                id: 'missing-icon-4x4',
            }),
            manifestAsset({
                file: 'assets/processed/ui/rgb-icon-4x4.png',
                id: 'rgb-icon-4x4',
            }),
        ],
    });

    return rootDir;
}

function manifestAsset(options: {
    readonly approvedForCommercialUse?: boolean;
    readonly file?: string;
    readonly id: string;
    readonly projectUseScope?: string;
}) {
    const {
        approvedForCommercialUse = true,
        file = `assets/processed/ui/${options.id}.png`,
        id,
        projectUseScope = 'commercial',
    } = options;

    return {
        approved_for_commercial_use: approvedForCommercialUse,
        approved_for_project_use: true,
        author: 'Paris Pigeon test fixture',
        category: 'ui',
        file,
        id,
        license: 'project-owned-test-fixture',
        modified: false,
        notes: 'Unit test fixture asset.',
        owner_approval_reference: '',
        project_use_scope: projectUseScope,
        requires_attribution: false,
        source_file: '',
        source_type: 'existing-project',
        source_url: '',
    };
}

function groupMember(id: string, frame: Record<string, unknown>) {
    return {
        assetId: id,
        file: `assets/processed/ui/${id}.png`,
        frame,
    };
}

function atlasFrame(x: number, y: number, w: number, h: number) {
    return {
        frame: { h, w, x, y },
        rotated: false,
        sourceSize: { h, w },
        spriteSourceSize: { h, w, x: 0, y: 0 },
        trimmed: false,
    };
}

function createPngHeader(
    width: number,
    height: number,
    {
        bitDepth = 8,
        colorType = 6,
        interlace = 0,
    }: {
        readonly bitDepth?: number;
        readonly colorType?: number;
        readonly interlace?: number;
    } = {},
) {
    const data = Buffer.alloc(45);
    pngSignature.copy(data, 0);
    data.writeUInt32BE(13, 8);
    data.write('IHDR', 12, 'ascii');
    data.writeUInt32BE(width, 16);
    data.writeUInt32BE(height, 20);
    data[24] = bitDepth;
    data[25] = colorType;
    data[26] = 0;
    data[27] = 0;
    data[28] = interlace;
    data.write('IEND', 37, 'ascii');
    return data;
}

function writeFixtureFile(rootDir: string, path: string, data: Buffer | string) {
    const absolutePath = join(rootDir, path);
    mkdirSync(dirname(absolutePath), { recursive: true });
    writeFileSync(absolutePath, data);
}

function writeJson(rootDir: string, path: string, data: unknown) {
    writeFixtureFile(rootDir, path, `${JSON.stringify(data, null, 4)}\n`);
}

function readJson<T>(rootDir: string, path: string): T {
    return JSON.parse(readFileSync(join(rootDir, path), 'utf8')) as T;
}

function sha256File(rootDir: string, path: string) {
    return createHash('sha256')
        .update(readFileSync(join(rootDir, path)))
        .digest('hex');
}

interface MutableAssetManifest {
    readonly assets: unknown[];
    readonly atlases: {
        project_use_only_asset_ids: string[];
        members: {
            frame_keys: string[];
        }[];
    }[];
}
