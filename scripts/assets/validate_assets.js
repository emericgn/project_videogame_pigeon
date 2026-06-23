#!/usr/bin/env node
/* global console, process */
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import {
    existsSync,
    readFileSync,
    readdirSync,
} from 'node:fs';
import {
    extname,
    isAbsolute,
    join,
    relative,
    resolve,
    sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';

const PROCESSED_DIR = 'assets/processed';
const MANIFEST_PATH = 'assets/licenses/asset_manifest.json';
const GAMEPLAY_SOURCE_DIR = 'src';
const DEFAULT_ATLAS_GROUPS_PATH =
    'assets/atlases/paris_paper_cutout/atlas-groups.json';
const KEBAB_CASE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DIMENSIONS_IN_NAME = /(?:^|-)(\d+)x(\d+)(?:-|$)/;
const RESOURCE_ID = /^[a-z][a-z0-9]*(?:[._/-][a-z0-9]+)*$/;
const SHA256 = /^[a-f0-9]{64}$/;
const PNG_SIGNATURE = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const CATEGORIES = new Set([
    'characters',
    'enemies',
    'tilesets',
    'backgrounds',
    'props',
    'puzzles',
    'ui',
    'vfx',
]);
const SOURCE_TYPES = new Set([
    'existing-project',
    'external',
    'generated',
    'placeholder',
]);
const ATLAS_FRAME_MODES = new Set(['image', 'sheet', 'tileset']);
const SUPPORTED_ATLAS_INPUT_COLOR_TYPES = new Set([3, 6]);
const SUPPORTED_ATLAS_OUTPUT_COLOR_TYPES = new Set([3, 6]);

function main() {
    try {
        const options = parseArgs(process.argv.slice(2));
        const report = validateAssets(options);
        printReport(report);
        if (report.errors.length > 0) {
            process.exitCode = 1;
        }
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
        process.exitCode = 1;
    }
}

export function parseArgs(args) {
    const options = {
        atlasGroupsPath: DEFAULT_ATLAS_GROUPS_PATH,
        gameplaySourceDir: GAMEPLAY_SOURCE_DIR,
        manifestPath: MANIFEST_PATH,
        processedDir: PROCESSED_DIR,
        requireAtlases: false,
        rootDir: process.cwd(),
        scope: 'project',
        validateAtlases: false,
    };

    for (let index = 0; index < args.length; index += 1) {
        const arg = args[index];

        if (arg === '--scope=project') {
            options.scope = 'project';
            continue;
        }

        if (arg === '--scope=commercial') {
            options.scope = 'commercial';
            continue;
        }

        if (arg === '--atlases') {
            options.validateAtlases = true;
            continue;
        }

        if (arg === '--require-atlases') {
            options.requireAtlases = true;
            options.validateAtlases = true;
            continue;
        }

        if (arg === '--atlas-groups') {
            options.atlasGroupsPath = readOptionValue(args, index, '--atlas-groups');
            options.validateAtlases = true;
            index += 1;
            continue;
        }

        if (arg.startsWith('--atlas-groups=')) {
            options.atlasGroupsPath = arg.slice('--atlas-groups='.length);
            options.validateAtlases = true;
            continue;
        }

        if (arg === '--manifest') {
            options.manifestPath = readOptionValue(args, index, '--manifest');
            index += 1;
            continue;
        }

        if (arg.startsWith('--manifest=')) {
            options.manifestPath = arg.slice('--manifest='.length);
            continue;
        }

        if (arg === '--processed-dir') {
            options.processedDir = readOptionValue(args, index, '--processed-dir');
            index += 1;
            continue;
        }

        if (arg.startsWith('--processed-dir=')) {
            options.processedDir = arg.slice('--processed-dir='.length);
            continue;
        }

        if (arg === '--gameplay-source-dir') {
            options.gameplaySourceDir = readOptionValue(
                args,
                index,
                '--gameplay-source-dir',
            );
            index += 1;
            continue;
        }

        if (arg.startsWith('--gameplay-source-dir=')) {
            options.gameplaySourceDir = arg.slice('--gameplay-source-dir='.length);
            continue;
        }

        if (arg === '--root-dir') {
            options.rootDir = readOptionValue(args, index, '--root-dir');
            index += 1;
            continue;
        }

        if (arg.startsWith('--root-dir=')) {
            options.rootDir = arg.slice('--root-dir='.length);
            continue;
        }

        throw new Error(`Unknown argument: ${arg}`);
    }

    return options;
}

export function validateAssets({
    atlasGroupsPath = DEFAULT_ATLAS_GROUPS_PATH,
    gameplaySourceDir = GAMEPLAY_SOURCE_DIR,
    manifestPath = MANIFEST_PATH,
    processedDir = PROCESSED_DIR,
    requireAtlases = false,
    rootDir = process.cwd(),
    scope = 'project',
    validateAtlases = false,
} = {}) {
    const resolvedRootDir = resolve(rootDir);
    const errors = [];
    const warnings = [];
    const processedFiles = existsSync(resolvePath(resolvedRootDir, processedDir))
        ? collectFiles(resolvePath(resolvedRootDir, processedDir))
            .filter((path) => !path.split(sep).some((part) => part.startsWith('.')))
            .map((path) => normalizePath(relative(resolvedRootDir, path)))
        : [];

    const manifest = readManifest(errors, resolvedRootDir, manifestPath);
    const entries = Array.isArray(manifest?.assets) ? manifest.assets : [];
    const atlases = Array.isArray(manifest?.atlases) ? manifest.atlases : [];
    const entriesByFile = new Map();
    const entriesById = new Map();
    const gameplayReferences = readGameplayReferences(
        resolvedRootDir,
        gameplaySourceDir,
    );

    if (manifest && manifest.atlases !== undefined && !Array.isArray(manifest.atlases)) {
        errors.push('invalid JSON manifest: atlases must be an array when present');
    }

    for (const entry of entries) {
        validateManifestEntry(entry, entriesByFile, entriesById, errors, warnings);
    }

    for (const file of processedFiles) {
        const entry = entriesByFile.get(file);
        validateProcessedPath(file, warnings);

        if (!entry) {
            errors.push(`processed asset missing from manifest: ${file}`);
            continue;
        }

        validateReadableFile(resolvedRootDir, file, errors);
        validatePng(resolvedRootDir, file, warnings);
        validateDimensions(resolvedRootDir, file, warnings);
        validateApproval(entry, gameplayReferences, errors, warnings, scope);
        validateSourceFile(resolvedRootDir, entry, errors);
    }

    for (const file of entriesByFile.keys()) {
        if (!processedFiles.includes(file)) {
            warnings.push(`manifest entry points to missing processed file: ${file}`);
        }
    }

    const atlasReport = validateAtlases
        ? validateAtlasOutputs({
            atlasGroupsPath,
            atlases,
            entriesById,
            errors,
            requireAtlases,
            rootDir: resolvedRootDir,
            scope,
            warnings,
        })
        : {
            atlasEntries: atlases.length,
            atlasGroups: 0,
            atlasOutputs: 0,
        };

    return {
        atlasEntries: atlasReport.atlasEntries,
        atlasGroups: atlasReport.atlasGroups,
        atlasOutputs: atlasReport.atlasOutputs,
        errors,
        entries: entries.length,
        processedFiles: processedFiles.length,
        scope,
        warnings,
    };
}

function readManifest(errors, rootDir, manifestPath) {
    const resolvedManifestPath = resolvePath(rootDir, manifestPath);

    if (!existsSync(resolvedManifestPath)) {
        errors.push(`invalid JSON manifest: missing ${manifestPath}`);
        return undefined;
    }

    try {
        const manifest = JSON.parse(readFileSync(resolvedManifestPath, 'utf8'));
        if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) {
            errors.push(
                `invalid JSON manifest: ${manifestPath} must contain { "assets": [] }`,
            );
            return undefined;
        }

        if (!Array.isArray(manifest.assets)) {
            errors.push(
                `invalid JSON manifest: ${manifestPath} must contain { "assets": [] }`,
            );
            return undefined;
        }

        return manifest;
    } catch (error) {
        errors.push(
            `invalid JSON manifest: ${
                error instanceof Error ? error.message : String(error)
            }`,
        );
        return undefined;
    }
}

function validateManifestEntry(entry, entriesByFile, entriesById, errors, warnings) {
    if (!entry || typeof entry !== 'object') {
        errors.push('invalid manifest entry: entry must be an object');
        return;
    }

    const id = normalizeString(entry.id);
    const file = normalizePath(entry.file ?? '');

    if (!id) {
        errors.push(`invalid manifest entry: missing id for ${file || 'unknown file'}`);
    } else if (!RESOURCE_ID.test(id)) {
        errors.push(`manifest entry has invalid id: ${id}`);
    } else if (entriesById.has(id)) {
        errors.push(`duplicate manifest id entry: ${id}`);
    } else {
        entriesById.set(id, entry);
    }

    if (!file) {
        errors.push(`invalid manifest entry: missing file for ${id || 'unknown id'}`);
        return;
    }

    if (entriesByFile.has(file)) {
        errors.push(`duplicate manifest file entry: ${file}`);
    }
    entriesByFile.set(file, entry);

    if (!CATEGORIES.has(entry.category)) {
        warnings.push(`manifest entry has unknown category: ${file}`);
    }

    if (!SOURCE_TYPES.has(entry.source_type)) {
        warnings.push(`manifest entry has unknown source_type: ${file}`);
    }

    if (typeof entry.approved_for_project_use !== 'boolean') {
        errors.push(`manifest entry missing boolean approved_for_project_use: ${file}`);
    }

    if (typeof entry.approved_for_commercial_use !== 'boolean') {
        errors.push(
            `manifest entry missing boolean approved_for_commercial_use: ${file}`,
        );
    }

    if (
        entry.approved_for_commercial_use === true &&
        entry.approved_for_project_use !== true
    ) {
        errors.push(`commercial asset must also be approved for project use: ${file}`);
    }

    if (entry.source_type === 'external') {
        if (!entry.author || !entry.license) {
            errors.push(`external asset without license metadata: ${file}`);
        }

        if (!entry.source_url && !entry.owner_approval_reference) {
            errors.push(
                `external asset without source URL or owner approval reference: ${file}`,
            );
        }

        if (!isApprovedForRuntime(entry)) {
            errors.push(`external asset without runtime approval: ${file}`);
        }

        if (
            entry.approved_for_project_use === true &&
            !['commercial', 'non-commercial'].includes(entry.project_use_scope)
        ) {
            errors.push(`project-approved asset has invalid project_use_scope: ${file}`);
        }
    }

    if (
        entry.source_type === 'placeholder' &&
        (entry.approved_for_commercial_use || entry.approved_for_project_use)
    ) {
        errors.push(`placeholder asset cannot be approved for runtime use: ${file}`);
    }

    if (typeof entry.notes !== 'string' || entry.notes.trim().length === 0) {
        warnings.push(`manifest entry has empty notes: ${file}`);
    }
}

function validateProcessedPath(file, warnings) {
    const extension = extname(file);
    const basename = file.slice(file.lastIndexOf('/') + 1, -extension.length);
    const parts = file.split('/');

    if (extension.toLowerCase() !== '.png') {
        warnings.push(`sprites are not PNG: ${file}`);
    }

    if (!KEBAB_CASE_FILE.test(basename)) {
        warnings.push(`inconsistent naming: ${file}`);
    }

    for (const part of parts.slice(2, -1)) {
        if (!KEBAB_CASE_FILE.test(part)) {
            warnings.push(`inconsistent naming: ${file}`);
            break;
        }
    }
}

function validateReadableFile(rootDir, file, errors) {
    try {
        readFileSync(resolvePath(rootDir, file));
    } catch (error) {
        errors.push(
            `processed asset is not readable: ${file}: ${
                error instanceof Error ? error.message : String(error)
            }`,
        );
    }
}

function validatePng(rootDir, file, warnings) {
    if (extname(file).toLowerCase() !== '.png') {
        return;
    }

    const header = readPngHeader(rootDir, file);
    if (!header) {
        warnings.push(`PNG is not readable: ${file}`);
    }
}

function validateDimensions(rootDir, file, warnings) {
    const expected = parseExpectedDimensions(file);
    if (!expected || extname(file).toLowerCase() !== '.png') {
        return;
    }

    const actual = readPngHeader(rootDir, file);
    if (!actual) {
        return;
    }

    const isGridAsset = file.includes('-sheet.') || file.includes('-tileset-');
    const widthMatches = isGridAsset
        ? isSheetDimension(actual.width, expected.width)
        : actual.width === expected.width;
    const heightMatches = isGridAsset
        ? isSheetDimension(actual.height, expected.height)
        : actual.height === expected.height;

    if (!widthMatches || !heightMatches) {
        warnings.push(
            `suspicious dimensions: ${file} expected ${
                isGridAsset ? 'grid cells of ' : ''
            }${expected.width}x${expected.height}, got ${actual.width}x${actual.height}`,
        );
    }
}

function isSheetDimension(actual, expected) {
    return actual >= expected && actual % expected === 0;
}

function validateApproval(entry, gameplayReferences, errors, warnings, scope) {
    if (gameplayReferences.has(entry.file) && !isApprovedForRuntime(entry, scope)) {
        errors.push(`gameplay asset not approved for runtime use: ${entry.file}`);
        return;
    }

    if (!isApprovedForRuntime(entry, scope)) {
        warnings.push(`possible placeholder asset or draft: ${entry.file}`);
        return;
    }

    if (
        scope === 'project' &&
        entry.approved_for_project_use === true &&
        entry.approved_for_commercial_use !== true
    ) {
        warnings.push(
            `project-use only; not approved for commercial release: ${entry.file}`,
        );
    }
}

function isApprovedForRuntime(entry, scope = 'project') {
    if (scope === 'commercial') {
        return entry.approved_for_commercial_use === true;
    }

    return entry.approved_for_project_use === true;
}

function validateSourceFile(rootDir, entry, errors) {
    if (entry.source_type !== 'external' && entry.source_type !== 'generated') {
        return;
    }

    const sourceFile = normalizePath(entry.source_file ?? '');
    if (!sourceFile || !existsSync(resolvePath(rootDir, sourceFile))) {
        errors.push(`missing source file for external/generated asset: ${entry.file}`);
    }
}

function validateAtlasOutputs({
    atlasGroupsPath,
    atlases,
    entriesById,
    errors,
    requireAtlases,
    rootDir,
    scope,
    warnings,
}) {
    const groupsConfig = readJsonFile(rootDir, atlasGroupsPath, errors, {
        missingIsError: requireAtlases,
        missingWarning: 'atlas groups file not found',
    });

    if (!groupsConfig) {
        return {
            atlasEntries: atlases.length,
            atlasGroups: 0,
            atlasOutputs: 0,
        };
    }

    const groups = Array.isArray(groupsConfig.groups) ? groupsConfig.groups : [];
    if (!Array.isArray(groupsConfig.groups)) {
        errors.push(`invalid atlas groups: ${atlasGroupsPath} must contain groups[]`);
    }

    const atlasEntriesByGroupId = new Map();
    const atlasEntriesByOutput = new Map();
    for (const atlas of atlases) {
        const groupId = normalizeString(atlas.group_id);
        const outputKey = `${normalizePath(atlas.image ?? '')}|${normalizePath(
            atlas.metadata ?? '',
        )}`;

        if (!groupId) {
            errors.push('atlas manifest entry missing group_id');
        } else if (atlasEntriesByGroupId.has(groupId)) {
            errors.push(`duplicate atlas manifest entry for group: ${groupId}`);
        } else {
            atlasEntriesByGroupId.set(groupId, atlas);
        }

        if (atlasEntriesByOutput.has(outputKey)) {
            errors.push(`duplicate atlas manifest output entry: ${outputKey}`);
        } else {
            atlasEntriesByOutput.set(outputKey, atlas);
        }
    }

    let outputCount = 0;
    const knownGroupIds = new Set();

    for (const group of groups) {
        const groupId = normalizeString(group.id);
        knownGroupIds.add(groupId);

        const groupState = validateAtlasGroupInput({
            entriesById,
            errors,
            group,
            groupMaxPageSize: groupsConfig.maxPageSize,
            rootDir,
            scope,
            warnings,
        });
        const image = normalizePath(group.output?.image ?? '');
        const metadata = normalizePath(group.output?.metadata ?? '');
        const imageExists = image.length > 0 && existsSync(resolvePath(rootDir, image));
        const metadataExists =
            metadata.length > 0 && existsSync(resolvePath(rootDir, metadata));
        const atlasEntry = atlasEntriesByGroupId.get(groupId);

        if (imageExists) {
            outputCount += 1;
        }

        if (metadataExists) {
            outputCount += 1;
        }

        if (requireAtlases && (!imageExists || !metadataExists)) {
            errors.push(`missing generated atlas output for group: ${groupId}`);
        }

        if ((imageExists || metadataExists) && !atlasEntry) {
            errors.push(`atlas output missing manifest entry for group: ${groupId}`);
        }

        if (!atlasEntry) {
            continue;
        }

        validateAtlasManifestEntry({
            atlasEntry,
            errors,
            expectedFrameDefinitionsByKey: groupState.frameDefinitionsByKey,
            expectedFrameKeysByMember: groupState.frameKeysByMember,
            expectedProjectOnlyAssetIds: groupState.projectOnlyAssetIds,
            group,
            groupMaxPageSize: groupsConfig.maxPageSize,
            imageExists,
            metadataExists,
            rootDir,
            scope,
        });
    }

    for (const atlas of atlases) {
        const groupId = normalizeString(atlas.group_id);
        if (groupId && !knownGroupIds.has(groupId)) {
            errors.push(`atlas manifest entry has no atlas group: ${groupId}`);
        }
    }

    if (atlases.length === 0 && !requireAtlases) {
        warnings.push(
            'no atlas manifest entries found; generated atlas output validation skipped',
        );
    }

    return {
        atlasEntries: atlases.length,
        atlasGroups: groups.length,
        atlasOutputs: outputCount,
    };
}

function validateAtlasGroupInput({
    entriesById,
    errors,
    group,
    groupMaxPageSize,
    rootDir,
    scope,
    warnings,
}) {
    const frameDefinitionsByKey = new Map();
    const frameKeys = new Set();
    const frameKeysByMember = new Map();
    const projectOnlyAssetIds = [];
    const groupId = normalizeString(group.id);
    const members = Array.isArray(group.members) ? group.members : [];

    if (!RESOURCE_ID.test(groupId)) {
        errors.push(`invalid atlas group id: ${groupId || 'missing id'}`);
    }

    if (!Array.isArray(group.members)) {
        errors.push(`invalid atlas group members for group: ${groupId}`);
    }

    validateAtlasOutputPath(group.output?.image, 'image', groupId, errors);
    validateAtlasOutputPath(group.output?.metadata, 'metadata', groupId, errors);
    validateMaxPageSize(groupMaxPageSize, groupId, errors);

    for (const member of members) {
        const assetId = normalizeString(member.assetId);
        const file = normalizePath(member.file ?? '');
        const manifestEntry = entriesById.get(assetId);
        const memberFrameKeys = [];

        if (!RESOURCE_ID.test(assetId)) {
            errors.push(`invalid atlas member assetId in group ${groupId}: ${assetId}`);
            continue;
        }

        if (!manifestEntry) {
            errors.push(`atlas member missing manifest entry: ${assetId}`);
            continue;
        }

        if (normalizePath(manifestEntry.file ?? '') !== file) {
            errors.push(`atlas member file mismatch for ${assetId}: ${file}`);
        }

        if (!isApprovedForRuntime(manifestEntry, 'project')) {
            errors.push(`atlas member not approved for project use: ${assetId}`);
        }

        if (scope === 'commercial' && !isApprovedForRuntime(manifestEntry, 'commercial')) {
            errors.push(`atlas member not approved for commercial release: ${assetId}`);
        }

        if (
            manifestEntry.approved_for_project_use === true &&
            manifestEntry.approved_for_commercial_use !== true
        ) {
            projectOnlyAssetIds.push(assetId);
        }

        const header = readAtlasInputPngHeader(rootDir, file, errors);
        if (!header) {
            continue;
        }

        const frameDefinitions = createExpectedFrameDefinitions({
            assetId,
            errors,
            file,
            frame: member.frame,
            groupId,
            header,
        });

        for (const frameDefinition of frameDefinitions) {
            if (frameKeys.has(frameDefinition.key)) {
                errors.push(`duplicate atlas frame key: ${frameDefinition.key}`);
                continue;
            }

            frameKeys.add(frameDefinition.key);
            frameDefinitionsByKey.set(frameDefinition.key, frameDefinition);
            memberFrameKeys.push(frameDefinition.key);
        }

        frameKeysByMember.set(assetId, memberFrameKeys);

        if (frameDefinitions.length === 0) {
            warnings.push(`atlas member produced no frames: ${assetId}`);
        }
    }

    return {
        frameDefinitionsByKey,
        frameKeysByMember,
        projectOnlyAssetIds: projectOnlyAssetIds.sort((left, right) =>
            left.localeCompare(right),
        ),
    };
}

function validateAtlasManifestEntry({
    atlasEntry,
    errors,
    expectedFrameDefinitionsByKey,
    expectedFrameKeysByMember,
    expectedProjectOnlyAssetIds,
    group,
    groupMaxPageSize,
    imageExists,
    metadataExists,
    rootDir,
    scope,
}) {
    const groupId = normalizeString(group.id);
    const image = normalizePath(group.output?.image ?? '');
    const metadata = normalizePath(group.output?.metadata ?? '');

    expectString(atlasEntry.id, `atlas manifest entry missing id for group: ${groupId}`, errors);
    expectString(
        atlasEntry.theme_id,
        `atlas manifest entry missing theme_id for group: ${groupId}`,
        errors,
    );
    expectEqual(
        atlasEntry.group_id,
        groupId,
        `atlas manifest group_id mismatch for group: ${groupId}`,
        errors,
    );
    expectEqual(atlasEntry.scope, 'project', `atlas scope mismatch for group: ${groupId}`, errors);
    expectEqual(atlasEntry.image, image, `atlas image path mismatch for group: ${groupId}`, errors);
    expectEqual(
        atlasEntry.metadata,
        metadata,
        `atlas metadata path mismatch for group: ${groupId}`,
        errors,
    );

    if (atlasEntry.approved_for_project_use !== true) {
        errors.push(`atlas manifest entry not project-approved: ${groupId}`);
    }

    const expectedCommercialApproval = expectedProjectOnlyAssetIds.length === 0;
    if (atlasEntry.approved_for_commercial_use !== expectedCommercialApproval) {
        errors.push(`atlas commercial approval mismatch for group: ${groupId}`);
    }

    if (scope === 'commercial' && atlasEntry.approved_for_commercial_use !== true) {
        errors.push(`atlas is not approved for commercial release: ${groupId}`);
    }

    expectSortedArray(
        atlasEntry.project_use_only_asset_ids,
        expectedProjectOnlyAssetIds,
        `atlas project-use-only replacement list mismatch for group: ${groupId}`,
        errors,
    );

    if (!imageExists) {
        errors.push(`atlas image file missing: ${image}`);
    }

    if (!metadataExists) {
        errors.push(`atlas metadata file missing: ${metadata}`);
    }

    if (imageExists) {
        validateAtlasFileHash(rootDir, image, atlasEntry.image_sha256, 'image', errors);
    }

    if (metadataExists) {
        validateAtlasFileHash(
            rootDir,
            metadata,
            atlasEntry.metadata_sha256,
            'metadata',
            errors,
        );
    }

    validateAtlasMemberTraceability({
        atlasEntry,
        errors,
        expectedFrameKeysByMember,
        groupId,
    });

    if (imageExists && metadataExists) {
        validateAtlasMetadata({
            errors,
            expectedFrameDefinitionsByKey,
            expectedFrameKeysByMember,
            groupMaxPageSize,
            image,
            metadata,
            rootDir,
        });
    }
}

function validateAtlasFileHash(rootDir, path, expectedHash, label, errors) {
    if (typeof expectedHash !== 'string' || !SHA256.test(expectedHash)) {
        errors.push(`atlas ${label} hash missing or invalid: ${path}`);
        return;
    }

    const actualHash = sha256File(rootDir, path);
    if (actualHash !== expectedHash) {
        errors.push(`atlas ${label} hash mismatch: ${path}`);
    }
}

function validateAtlasMemberTraceability({
    atlasEntry,
    errors,
    expectedFrameKeysByMember,
    groupId,
}) {
    if (!Array.isArray(atlasEntry.members)) {
        errors.push(`atlas manifest entry missing members[] for group: ${groupId}`);
        return;
    }

    const actualMembers = new Map();
    for (const member of atlasEntry.members) {
        const assetId = normalizeString(member.asset_id);
        if (!assetId) {
            errors.push(`atlas member trace missing asset_id for group: ${groupId}`);
            continue;
        }

        if (actualMembers.has(assetId)) {
            errors.push(`duplicate atlas member trace for asset: ${assetId}`);
            continue;
        }

        actualMembers.set(assetId, member);
    }

    for (const [assetId, frameKeys] of expectedFrameKeysByMember.entries()) {
        const member = actualMembers.get(assetId);
        if (!member) {
            errors.push(`atlas manifest missing member trace: ${assetId}`);
            continue;
        }

        expectSortedArray(
            member.frame_keys,
            frameKeys,
            `atlas member frame_keys mismatch for ${assetId}`,
            errors,
        );
    }

    for (const assetId of actualMembers.keys()) {
        if (!expectedFrameKeysByMember.has(assetId)) {
            errors.push(`atlas manifest member trace has no source member: ${assetId}`);
        }
    }
}

function validateAtlasMetadata({
    errors,
    expectedFrameDefinitionsByKey,
    expectedFrameKeysByMember,
    groupMaxPageSize,
    image,
    metadata,
    rootDir,
}) {
    const imageHeader = readPngHeader(rootDir, image);
    if (!imageHeader) {
        errors.push(`atlas image PNG is not readable: ${image}`);
        return;
    }

    if (
        imageHeader.bitDepth !== 8 ||
        !SUPPORTED_ATLAS_OUTPUT_COLOR_TYPES.has(imageHeader.colorType) ||
        imageHeader.interlace !== 0
    ) {
        errors.push(
            `unsupported atlas image PNG format: ${image} bit depth ${imageHeader.bitDepth}, color type ${imageHeader.colorType}, interlace ${imageHeader.interlace}`,
        );
    }

    if (
        imageHeader.width > groupMaxPageSize.width ||
        imageHeader.height > groupMaxPageSize.height
    ) {
        errors.push(
            `atlas page exceeds maxPageSize: ${image} ${imageHeader.width}x${imageHeader.height}`,
        );
    }

    const atlasJson = readJsonFile(rootDir, metadata, errors, {
        missingIsError: true,
        missingWarning: 'atlas metadata missing',
    });
    if (!atlasJson) {
        return;
    }

    if (!atlasJson.frames || typeof atlasJson.frames !== 'object') {
        errors.push(`atlas metadata missing frames object: ${metadata}`);
        return;
    }

    const expectedFrames = new Map();
    for (const frameKeys of expectedFrameKeysByMember.values()) {
        for (const key of frameKeys) {
            expectedFrames.set(key, true);
        }
    }

    const actualFrameKeys = Object.keys(atlasJson.frames);
    for (const key of expectedFrames.keys()) {
        if (!Object.prototype.hasOwnProperty.call(atlasJson.frames, key)) {
            errors.push(`atlas metadata missing frame: ${key}`);
        }
    }

    for (const key of actualFrameKeys) {
        if (!expectedFrames.has(key)) {
            errors.push(`atlas metadata has unexpected frame: ${key}`);
        }

        validateAtlasFrameRect({
            errors,
            expectedFrameDefinition: expectedFrameDefinitionsByKey.get(key),
            frameEntry: atlasJson.frames[key],
            imageHeader,
            key,
            metadata,
        });
    }

    if (atlasJson.meta?.size) {
        const size = atlasJson.meta.size;
        if (size.w !== imageHeader.width || size.h !== imageHeader.height) {
            errors.push(`atlas metadata size does not match image: ${metadata}`);
        }
    }
}

function validateAtlasFrameRect({
    errors,
    expectedFrameDefinition,
    frameEntry,
    imageHeader,
    key,
    metadata,
}) {
    if (!frameEntry || typeof frameEntry !== 'object') {
        errors.push(`atlas metadata frame is not an object: ${key}`);
        return;
    }

    const frame = frameEntry.frame;
    if (!frame || typeof frame !== 'object') {
        errors.push(`atlas metadata frame missing rect: ${key}`);
        return;
    }

    const rect = {
        height: Number(frame.h),
        width: Number(frame.w),
        x: Number(frame.x),
        y: Number(frame.y),
    };

    if (
        !isNonNegativeInteger(rect.x) ||
        !isNonNegativeInteger(rect.y) ||
        !isPositiveInteger(rect.width) ||
        !isPositiveInteger(rect.height)
    ) {
        errors.push(`atlas metadata frame has invalid rect: ${key}`);
        return;
    }

    if (
        rect.x + rect.width > imageHeader.width ||
        rect.y + rect.height > imageHeader.height
    ) {
        errors.push(`atlas metadata frame exceeds page bounds: ${key}`);
    }

    if (
        expectedFrameDefinition &&
        (rect.width !== expectedFrameDefinition.width ||
            rect.height !== expectedFrameDefinition.height)
    ) {
        errors.push(`atlas metadata frame dimensions mismatch: ${key}`);
    }

    if (frameEntry.rotated !== false) {
        errors.push(`atlas metadata frame must be unrotated: ${key}`);
    }

    if (frameEntry.trimmed !== false) {
        errors.push(`atlas metadata frame must be untrimmed: ${key}`);
    }

    if (containsMachineSpecificMetadata(frameEntry)) {
        errors.push(`atlas metadata frame contains unstable machine metadata: ${metadata}`);
    }
}

function createExpectedFrameDefinitions({ assetId, errors, file, frame, groupId, header }) {
    const mode = normalizeString(frame?.mode);

    if (!ATLAS_FRAME_MODES.has(mode)) {
        errors.push(
            `unsupported atlas frame mode for ${assetId} in group ${groupId}: ${mode}`,
        );
        return [];
    }

    if (mode === 'image') {
        return [
            {
                height: header.height,
                key: assetId,
                width: header.width,
            },
        ];
    }

    const frameWidth = Number(frame.frameWidth);
    const frameHeight = Number(frame.frameHeight);
    if (!isPositiveInteger(frameWidth) || !isPositiveInteger(frameHeight)) {
        errors.push(`atlas member has invalid frame size: ${assetId}`);
        return [];
    }

    if (header.width % frameWidth !== 0 || header.height % frameHeight !== 0) {
        errors.push(
            `atlas member sheet dimensions are not divisible by frame size: ${file}`,
        );
        return [];
    }

    const totalFrames = (header.width / frameWidth) * (header.height / frameHeight);
    const selectedFrames = Array.isArray(frame.frames)
        ? frame.frames.map((value) => Number(value))
        : Array.from({ length: totalFrames }, (_, index) => index);
    const frameDefinitions = [];

    for (const frameIndex of selectedFrames) {
        if (!isNonNegativeInteger(frameIndex) || frameIndex >= totalFrames) {
            errors.push(`atlas member frame index out of range for ${assetId}: ${frameIndex}`);
            continue;
        }

        frameDefinitions.push({
            height: frameHeight,
            key: `${assetId}/frame-${String(frameIndex).padStart(4, '0')}`,
            width: frameWidth,
        });
    }

    return frameDefinitions;
}

function readAtlasInputPngHeader(rootDir, file, errors) {
    const resolvedFile = resolvePath(rootDir, file);
    if (!file || !existsSync(resolvedFile)) {
        errors.push(`atlas member file missing: ${file}`);
        return undefined;
    }

    const header = readPngHeader(rootDir, file);
    if (!header) {
        errors.push(`atlas member PNG is not readable: ${file}`);
        return undefined;
    }

    if (
        header.bitDepth !== 8 ||
        header.interlace !== 0 ||
        !SUPPORTED_ATLAS_INPUT_COLOR_TYPES.has(header.colorType)
    ) {
        errors.push(
            `unsupported atlas input PNG format: ${file} bit depth ${header.bitDepth}, color type ${header.colorType}, interlace ${header.interlace}`,
        );
    }

    return header;
}

function validateAtlasOutputPath(path, label, groupId, errors) {
    const normalizedPath = normalizePath(path ?? '');

    if (!normalizedPath) {
        errors.push(`atlas group missing output ${label}: ${groupId}`);
        return;
    }

    if (!normalizedPath.startsWith('assets/atlases/')) {
        errors.push(`atlas output ${label} must live under assets/atlases: ${normalizedPath}`);
    }

    if (label === 'image' && extname(normalizedPath).toLowerCase() !== '.png') {
        errors.push(`atlas output image must be PNG: ${normalizedPath}`);
    }

    if (label === 'metadata' && extname(normalizedPath).toLowerCase() !== '.json') {
        errors.push(`atlas output metadata must be JSON: ${normalizedPath}`);
    }
}

function validateMaxPageSize(maxPageSize, groupId, errors) {
    if (
        !maxPageSize ||
        !isPositiveInteger(maxPageSize.width) ||
        !isPositiveInteger(maxPageSize.height)
    ) {
        errors.push(`atlas group has invalid maxPageSize: ${groupId}`);
    }
}

function expectString(value, message, errors) {
    if (typeof value !== 'string' || value.trim().length === 0) {
        errors.push(message);
    }
}

function expectEqual(actual, expected, message, errors) {
    if (actual !== expected) {
        errors.push(message);
    }
}

function expectSortedArray(actual, expected, message, errors) {
    if (!Array.isArray(actual)) {
        errors.push(message);
        return;
    }

    const normalizedActual = actual.map(String).sort((left, right) =>
        left.localeCompare(right),
    );
    const normalizedExpected = [...expected].map(String).sort((left, right) =>
        left.localeCompare(right),
    );

    if (JSON.stringify(normalizedActual) !== JSON.stringify(normalizedExpected)) {
        errors.push(message);
    }
}

function parseExpectedDimensions(file) {
    const basename = file.slice(file.lastIndexOf('/') + 1, -extname(file).length);
    const match = basename.match(DIMENSIONS_IN_NAME);
    if (!match) {
        return undefined;
    }

    return {
        height: Number(match[2]),
        width: Number(match[1]),
    };
}

function readPngHeader(rootDir, file) {
    const data = readFileSync(resolvePath(rootDir, file));
    if (
        data.length < 29 ||
        !data.subarray(0, 8).equals(PNG_SIGNATURE) ||
        data.toString('ascii', 12, 16) !== 'IHDR'
    ) {
        return undefined;
    }

    return {
        bitDepth: data[24],
        colorType: data[25],
        height: data.readUInt32BE(20),
        interlace: data[28],
        width: data.readUInt32BE(16),
    };
}

function collectFiles(dir) {
    const entries = readdirSync(dir, { withFileTypes: true });
    const files = [];

    for (const entry of entries) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            files.push(...collectFiles(path));
        } else if (entry.isFile()) {
            files.push(path);
        }
    }

    return files.sort((left, right) => left.localeCompare(right));
}

function readGameplayReferences(rootDir, gameplaySourceDir) {
    const resolvedGameplaySourceDir = resolvePath(rootDir, gameplaySourceDir);
    if (!existsSync(resolvedGameplaySourceDir)) {
        return new Set();
    }

    const references = new Set();
    const files = collectFiles(resolvedGameplaySourceDir).filter((file) =>
        /\.(css|html|js|json|ts|tsx)$/.test(file),
    );

    for (const file of files) {
        const text = readFileSync(file, 'utf8');
        for (const match of text.matchAll(/assets\/processed\/[a-z0-9./-]+/g)) {
            references.add(match[0]);
        }
    }

    return references;
}

function readJsonFile(rootDir, path, errors, { missingIsError, missingWarning }) {
    const resolvedPath = resolvePath(rootDir, path);

    if (!existsSync(resolvedPath)) {
        if (missingIsError) {
            errors.push(`${missingWarning}: ${path}`);
        }
        return undefined;
    }

    try {
        return JSON.parse(readFileSync(resolvedPath, 'utf8'));
    } catch (error) {
        errors.push(
            `invalid JSON file: ${path}: ${
                error instanceof Error ? error.message : String(error)
            }`,
        );
        return undefined;
    }
}

function sha256File(rootDir, path) {
    return createHash('sha256')
        .update(readFileSync(resolvePath(rootDir, path)))
        .digest('hex');
}

function containsMachineSpecificMetadata(value) {
    if (!value || typeof value !== 'object') {
        return false;
    }

    for (const [key, child] of Object.entries(value)) {
        if (/^(date|timestamp|created|modified|absolutePath)$/i.test(key)) {
            return true;
        }

        if (typeof child === 'string' && /(?:\/Users\/|[A-Za-z]:\\)/.test(child)) {
            return true;
        }

        if (containsMachineSpecificMetadata(child)) {
            return true;
        }
    }

    return false;
}

function isPositiveInteger(value) {
    return Number.isInteger(value) && value > 0;
}

function isNonNegativeInteger(value) {
    return Number.isInteger(value) && value >= 0;
}

function resolvePath(rootDir, path) {
    if (isAbsolute(String(path))) {
        return String(path);
    }

    return resolve(rootDir, String(path));
}

function normalizePath(path) {
    return String(path).split(sep).join('/').replaceAll('\\', '/');
}

function normalizeString(value) {
    return typeof value === 'string' ? value.trim() : '';
}

function readOptionValue(args, index, optionName) {
    const nextArg = args[index + 1];

    if (!nextArg) {
        throw new Error(`Missing value for ${optionName}.`);
    }

    return nextArg;
}

function printReport(report) {
    console.log('Asset validation report');
    console.log(`Scope: ${report.scope}`);
    console.log(`Processed files scanned: ${report.processedFiles}`);
    console.log(`Manifest entries: ${report.entries}`);
    console.log(`Atlas groups scanned: ${report.atlasGroups}`);
    console.log(`Atlas manifest entries: ${report.atlasEntries}`);
    console.log(`Atlas output files found: ${report.atlasOutputs}`);
    console.log('');
    console.log('Blocking errors:');
    printMessages(report.errors);
    console.log('');
    console.log('Warnings:');
    printMessages(report.warnings);
}

function printMessages(messages) {
    if (messages.length === 0) {
        console.log('- none');
        return;
    }

    for (const message of messages) {
        console.log(`- ${message}`);
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    main();
}
