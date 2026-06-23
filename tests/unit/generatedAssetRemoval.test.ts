import {
    existsSync,
    readFileSync,
    readdirSync,
    statSync,
} from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

interface AssetManifestEntry {
    readonly file?: string;
    readonly id?: string;
    readonly source_type?: string;
}

interface AssetManifest {
    readonly assets: readonly AssetManifestEntry[];
}

const generatedSourceDir = 'assets/source/generated';
const manifestPath = 'assets/licenses/asset_manifest.json';
const staleGeneratedAtlasOutputs = [
    'assets/atlases/paris_paper_cutout/player-atlas.png',
    'assets/atlases/paris_paper_cutout/player-atlas.json',
] as const;

describe('generated art removal gate', () => {
    it('keeps generated drafts out of source assets, manifest entries, and atlas outputs', () => {
        const manifest = readJson<AssetManifest>(manifestPath);
        const generatedManifestEntries = manifest.assets.filter(
            (asset) => asset.source_type === 'generated',
        );
        const generatedSourceFiles = collectGeneratedSourceFiles();

        expect(generatedManifestEntries).toEqual([]);
        expect(generatedSourceFiles).toEqual([]);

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
