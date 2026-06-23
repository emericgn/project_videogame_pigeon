import {
    existsSync,
    readFileSync,
    readdirSync,
    statSync,
} from 'node:fs';
import { join } from 'node:path';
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
    readonly assets: readonly AssetManifestEntry[];
}

const generatedSourceDir = 'assets/source/generated';
const manifestPath = 'assets/licenses/asset_manifest.json';
const approvedGeneratedAssetIds = [
    'paris-pigeon-game-icon-192x192',
    'paris-pigeon-game-icon-512x512',
    'paris-pigeon-game-icon-64x64',
    'player-polished-pigeon-idle-256x256',
    'player-polished-pigeon-run-256x256-sheet',
    'player-polished-pigeon-sword-384x288-sheet',
] as const;
const approvedGeneratedSourceFiles = [
    'assets/source/generated/polished-player-adventurer/source.json',
    'assets/source/generated/polished-player-adventurer/source.png',
] as const;
const staleGeneratedAtlasOutputs = [
    'assets/atlases/paris_paper_cutout/player-atlas.png',
    'assets/atlases/paris_paper_cutout/player-atlas.json',
] as const;

describe('generated art removal gate', () => {
    it('keeps retired generated drafts out while allowing approved player art', () => {
        const manifest = readJson<AssetManifest>(manifestPath);
        const generatedManifestEntries = manifest.assets.filter(
            (asset) => asset.source_type === 'generated',
        );
        const generatedSourceFiles = collectGeneratedSourceFiles();

        expect(generatedManifestEntries.map((asset) => asset.id).sort()).toEqual([
            ...approvedGeneratedAssetIds,
        ]);
        expect(generatedSourceFiles).toEqual([...approvedGeneratedSourceFiles]);
        for (const entry of generatedManifestEntries) {
            expect(entry.approved_for_project_use).toBe(true);
            expect(entry.approved_for_commercial_use).toBe(false);
            expect(entry.project_use_scope).toBe('non-commercial');
        }

        for (const file of staleGeneratedAtlasOutputs) {
            expect(existsSync(file), file).toBe(false);
        }
    });
});

function collectGeneratedSourceFiles(): string[] {
    return collectFiles(generatedSourceDir)
        .filter((file) => !file.endsWith('/.gitkeep'))
        .sort();
}

function collectFiles(dir: string): string[] {
    if (!existsSync(dir)) {
        return [];
    }

    const files: string[] = [];

    for (const entry of readdirSync(dir)) {
        const path = join(dir, entry);
        if (statSync(path).isDirectory()) {
            files.push(...collectFiles(path));
            continue;
        }

        files.push(path);
    }

    return files;
}

function readJson<T>(path: string): T {
    return JSON.parse(readFileSync(path, 'utf8')) as T;
}
