#!/usr/bin/env node
/* global console, process */
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import {
    existsSync,
    mkdirSync,
    readFileSync,
    writeFileSync,
} from 'node:fs';
import {
    basename,
    dirname,
    extname,
    isAbsolute,
    sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    blitRgbaRect,
    readPngRgba,
    writeRgbaPng,
} from './png_rgba.js';

const DEFAULT_GROUPS_PATH = 'assets/atlases/paris_paper_cutout/atlas-groups.json';
const DEFAULT_MANIFEST_PATH = 'assets/licenses/asset_manifest.json';
const MAX_PAGE_DIMENSION = 2048;
const FRAME_INDEX_WIDTH = 4;
const PACKER_NAME = 'paris-pigeon-adventure deterministic atlas packer';

export function parseArgs(args) {
    const options = {
        groupsPath: DEFAULT_GROUPS_PATH,
        help: false,
        manifestPath: DEFAULT_MANIFEST_PATH,
        mode: undefined,
    };

    for (let index = 0; index < args.length; index += 1) {
        const arg = args[index];

        if (arg === '--help' || arg === '-h') {
            options.help = true;
            continue;
        }

        if (arg === '--write' || arg === '--check' || arg === '--dry-run') {
            const mode = arg.slice(2);
            if (options.mode && options.mode !== mode) {
                throw new Error(
                    `Choose exactly one mode: --write, --check, or --dry-run. Received --${options.mode} and ${arg}.`,
                );
            }
            options.mode = mode;
            continue;
        }

        if (arg === '--groups') {
            options.groupsPath = readOptionValue(args, index, '--groups');
            index += 1;
            continue;
        }

        if (arg.startsWith('--groups=')) {
            options.groupsPath = arg.slice('--groups='.length);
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

        throw new Error(`Unknown argument: ${arg}`);
    }

    return options;
}

export function buildAssetAtlases({
    groupsPath = DEFAULT_GROUPS_PATH,
    manifestPath = DEFAULT_MANIFEST_PATH,
    mode = 'dry-run',
} = {}) {
    if (!['write', 'check', 'dry-run'].includes(mode)) {
        throw new Error(`Unsupported atlas build mode: ${mode}`);
    }

    const atlasGroups = readJsonFile(groupsPath, 'Atlas groups');
    const manifest = readJsonFile(manifestPath, 'Asset manifest');
    const config = normalizeAtlasGroups(atlasGroups, {
        allowAbsolutePaths: isAbsolute(groupsPath) || isAbsolute(manifestPath),
        groupsPath,
    });
    const manifestEntriesById = indexManifestAssets(manifest, manifestPath);
    const imageCache = new Map();
    const groups = config.groups.map((group) =>
        buildAtlasGroup({
            config,
            group,
            imageCache,
            manifestEntriesById,
        }),
    );
    const expectedAtlasEntries = groups.map((group) => group.manifestEntry);
    const actions = [];
    const errors = [];

    if (mode === 'write') {
        actions.push(...writeAtlasOutputs(groups));
        actions.push(writeManifestAtlases({ expectedAtlasEntries, manifest, manifestPath }));
    } else {
        actions.push(...describeAtlasOutputPlan(groups, mode));

        if (mode === 'check') {
            errors.push(
                ...checkAtlasOutputs({
                    expectedAtlasEntries,
                    groups,
                    manifest,
                }),
            );
        }
    }

    return {
        errors,
        groups: groups.map(summarizeBuiltGroup),
        groupsPath,
        manifestPath,
        mode,
        actions,
    };
}

export function formatAtlasBuildReport(report) {
    return [
        'Asset atlas build report',
        `mode: ${report.mode}`,
        `groups: ${report.groups.length}`,
        `frames: ${report.groups.reduce((total, group) => total + group.frameCount, 0)}`,
        `groups file: ${report.groupsPath}`,
        `manifest: ${report.manifestPath}`,
        '',
        'Atlas groups:',
        ...formatGroups(report.groups),
        '',
        'Actions:',
        ...formatMessages(report.actions),
        '',
        'Errors:',
        ...formatMessages(report.errors),
    ].join('\n');
}

function buildAtlasGroup({ config, group, imageCache, manifestEntriesById }) {
    const maxPageSize = readGroupMaxPageSize(config, group);
    const members = group.members.map((member) =>
        readAtlasMember({
            config,
            imageCache,
            manifestEntriesById,
            member,
        }),
    );
    const frames = members.flatMap((member) => member.frames);

    if (frames.length === 0) {
        throw new Error(`Atlas group "${group.id}" does not contain any frames.`);
    }

    assertNoDuplicateFrameKeys(group.id, frames);

    const page = packFrames({
        frames,
        groupId: group.id,
        maxPageSize,
        padding: config.padding,
    });
    const imageBuffer = renderAtlasPage(page);
    const metadata = createTexturePackerMetadata({ config, group, page });
    const metadataContent = `${JSON.stringify(metadata, null, 2)}\n`;
    const metadataBuffer = Buffer.from(metadataContent, 'utf8');
    const manifestEntry = createAtlasManifestEntry({
        config,
        group,
        imageBuffer,
        members,
        metadataBuffer,
    });

    return {
        frameCount: frames.length,
        groupId: group.id,
        imageBuffer,
        manifestEntry,
        maxPageSize,
        members,
        metadataBuffer,
        metadataContent,
        output: group.output,
        page,
    };
}

function readAtlasMember({ config, imageCache, manifestEntriesById, member }) {
    if (!isObject(member)) {
        throw new Error('Atlas group member must be a JSON object.');
    }

    const assetId = readRequiredString(member, 'assetId', 'atlas member');
    const file = normalizeManifestPath(readRequiredString(member, 'file', `atlas member "${assetId}"`));
    const frame = isObject(member.frame) ? member.frame : undefined;

    assertSafePath(file, `atlas member "${assetId}" file`, {
        allowAbsolutePaths: config.allowAbsolutePaths,
    });
    assertPathStartsWith(file, config.assetRoot, `atlas member "${assetId}" file`, {
        allowAbsolutePaths: config.allowAbsolutePaths,
    });

    const manifestEntry = manifestEntriesById.get(assetId);
    if (!manifestEntry) {
        throw new Error(`Missing manifest entry for atlas member "${assetId}".`);
    }

    const manifestFile = normalizeManifestPath(manifestEntry.file);
    if (manifestFile !== file) {
        throw new Error(
            `Atlas member "${assetId}" file mismatch: groups file ${file}, manifest file ${manifestFile}.`,
        );
    }

    if (manifestEntry.approved_for_project_use !== true) {
        throw new Error(`Atlas member "${assetId}" is not approved_for_project_use.`);
    }

    if (manifestEntry.source_type === 'placeholder') {
        throw new Error(`Atlas member "${assetId}" is a placeholder and cannot be packed.`);
    }

    if (extname(file).toLowerCase() !== '.png') {
        throw new Error(`Atlas member "${assetId}" must be a PNG file: ${file}`);
    }

    if (!existsSync(file)) {
        throw new Error(`Missing atlas source PNG for "${assetId}": ${file}`);
    }

    const source = readCachedPng(imageCache, file);
    const frames = createFramesForMember({
        assetId,
        frame,
        file,
        manifestEntry,
        source,
    });

    return {
        assetId,
        file,
        frames,
        manifestEntry,
    };
}

function createFramesForMember({ assetId, frame, file, manifestEntry, source }) {
    const mode = readRequiredString(frame, 'mode', `atlas member "${assetId}" frame`);

    if (mode === 'image') {
        return [
            {
                assetId,
                file,
                key: assetId,
                manifestEntry,
                source,
                sourceRect: {
                    height: source.height,
                    width: source.width,
                    x: 0,
                    y: 0,
                },
            },
        ];
    }

    if (mode !== 'sheet' && mode !== 'tileset') {
        throw new Error(`Unsupported frame mode for "${assetId}": ${mode}`);
    }

    const frameWidth = readPositiveInteger(frame.frameWidth, `frameWidth for "${assetId}"`);
    const frameHeight = readPositiveInteger(frame.frameHeight, `frameHeight for "${assetId}"`);

    if (source.width % frameWidth !== 0 || source.height % frameHeight !== 0) {
        throw new Error(
            `Non-divisible sheet for "${assetId}": source ${source.width}x${source.height} is not divisible by frame ${frameWidth}x${frameHeight}.`,
        );
    }

    const columns = source.width / frameWidth;
    const rows = source.height / frameHeight;
    const totalFrames = columns * rows;
    const sourceFrameIndexes = readSourceFrameIndexes({
        assetId,
        frame,
        totalFrames,
    });

    return sourceFrameIndexes.map((sourceFrameIndex) => ({
        assetId,
        file,
        key: `${assetId}/frame-${String(sourceFrameIndex).padStart(FRAME_INDEX_WIDTH, '0')}`,
        manifestEntry,
        source,
        sourceRect: {
            height: frameHeight,
            width: frameWidth,
            x: (sourceFrameIndex % columns) * frameWidth,
            y: Math.floor(sourceFrameIndex / columns) * frameHeight,
        },
    }));
}

function readSourceFrameIndexes({ assetId, frame, totalFrames }) {
    if (!Array.isArray(frame.frames)) {
        return Array.from({ length: totalFrames }, (_value, index) => index);
    }

    if (frame.frames.length === 0) {
        throw new Error(`Frame list for "${assetId}" must not be empty.`);
    }

    const seen = new Set();

    return frame.frames.map((sourceFrameIndex) => {
        if (
            !Number.isInteger(sourceFrameIndex) ||
            sourceFrameIndex < 0 ||
            sourceFrameIndex >= totalFrames
        ) {
            throw new Error(
                `Frame index for "${assetId}" is outside 0..${totalFrames - 1}: ${sourceFrameIndex}`,
            );
        }

        if (seen.has(sourceFrameIndex)) {
            throw new Error(`Duplicate source frame index for "${assetId}": ${sourceFrameIndex}`);
        }

        seen.add(sourceFrameIndex);
        return sourceFrameIndex;
    });
}

function packFrames({ frames, groupId, maxPageSize, padding }) {
    const widestFrame = Math.max(...frames.map((frame) => frame.sourceRect.width));
    const tallestFrame = Math.max(...frames.map((frame) => frame.sourceRect.height));
    const minimumWidth = widestFrame + padding * 2;
    const minimumHeight = tallestFrame + padding * 2;

    if (minimumWidth > maxPageSize.width || minimumHeight > maxPageSize.height) {
        throw new Error(
            `Oversized atlas group "${groupId}": frame ${widestFrame}x${tallestFrame} plus padding ${padding} exceeds ${maxPageSize.width}x${maxPageSize.height}.`,
        );
    }

    const paddedArea = frames.reduce(
        (total, frame) =>
            total + (frame.sourceRect.width + padding) * (frame.sourceRect.height + padding),
        padding * padding,
    );
    const firstCandidateWidth = Math.min(
        maxPageSize.width,
        nextPowerOfTwo(Math.max(minimumWidth, Math.ceil(Math.sqrt(paddedArea)))),
    );
    const candidateWidths = [];

    for (
        let candidateWidth = firstCandidateWidth;
        candidateWidth <= maxPageSize.width;
        candidateWidth *= 2
    ) {
        candidateWidths.push(candidateWidth);

        if (candidateWidth === maxPageSize.width) {
            break;
        }

        if (candidateWidth * 2 > maxPageSize.width) {
            candidateWidths.push(maxPageSize.width);
            break;
        }
    }

    for (const pageWidth of candidateWidths) {
        const packed = packFramesIntoShelves({ frames, padding, pageWidth });

        if (packed.height <= maxPageSize.height) {
            return {
                frames: packed.frames,
                height: packed.height,
                width: packed.width,
            };
        }
    }

    throw new Error(
        `Oversized atlas group "${groupId}": frames do not fit within ${maxPageSize.width}x${maxPageSize.height} with padding ${padding}.`,
    );
}

function packFramesIntoShelves({ frames, padding, pageWidth }) {
    let x = padding;
    let y = padding;
    let rowHeight = 0;
    let usedWidth = padding;
    const placedFrames = [];

    for (const frame of frames) {
        const frameWidth = frame.sourceRect.width;
        const frameHeight = frame.sourceRect.height;

        if (frameWidth + padding * 2 > pageWidth) {
            return {
                frames: [],
                height: Number.POSITIVE_INFINITY,
                width: Number.POSITIVE_INFINITY,
            };
        }

        if (rowHeight > 0 && x + frameWidth + padding > pageWidth) {
            y += rowHeight + padding;
            x = padding;
            rowHeight = 0;
        }

        placedFrames.push({
            ...frame,
            targetX: x,
            targetY: y,
        });

        x += frameWidth + padding;
        rowHeight = Math.max(rowHeight, frameHeight);
        usedWidth = Math.max(usedWidth, x);
    }

    return {
        frames: placedFrames,
        height: y + rowHeight + padding,
        width: usedWidth,
    };
}

function renderAtlasPage(page) {
    const rgba = Buffer.alloc(page.width * page.height * 4);

    for (const frame of page.frames) {
        blitRgbaRect({
            source: frame.source,
            sourceRect: frame.sourceRect,
            target: rgba,
            targetWidth: page.width,
            targetX: frame.targetX,
            targetY: frame.targetY,
        });
    }

    return writeRgbaPng(page.width, page.height, rgba);
}

function createTexturePackerMetadata({ config, group, page }) {
    const frames = {};

    for (const frame of page.frames) {
        frames[frame.key] = {
            frame: {
                h: frame.sourceRect.height,
                w: frame.sourceRect.width,
                x: frame.targetX,
                y: frame.targetY,
            },
            rotated: false,
            trimmed: false,
            spriteSourceSize: {
                h: frame.sourceRect.height,
                w: frame.sourceRect.width,
                x: 0,
                y: 0,
            },
            sourceSize: {
                h: frame.sourceRect.height,
                w: frame.sourceRect.width,
            },
        };
    }

    return {
        frames,
        meta: {
            app: PACKER_NAME,
            format: 'RGBA8888',
            group: group.id,
            image: basename(group.output.image),
            scale: '1',
            size: {
                h: page.height,
                w: page.width,
            },
            theme: config.themeId,
        },
    };
}

function createAtlasManifestEntry({ config, group, imageBuffer, members, metadataBuffer }) {
    const projectUseOnlyAssetIds = members
        .filter((member) => member.manifestEntry.approved_for_commercial_use !== true)
        .map((member) => member.assetId)
        .sort((left, right) => left.localeCompare(right));

    return {
        id: `${config.themeId}-${group.id}-atlas`,
        theme_id: config.themeId,
        group_id: group.id,
        scope: config.scope,
        image: group.output.image,
        metadata: group.output.metadata,
        image_sha256: sha256(imageBuffer),
        metadata_sha256: sha256(metadataBuffer),
        approved_for_project_use: members.every(
            (member) => member.manifestEntry.approved_for_project_use === true,
        ),
        approved_for_commercial_use: members.every(
            (member) => member.manifestEntry.approved_for_commercial_use === true,
        ),
        project_use_only_asset_ids: projectUseOnlyAssetIds,
        members: members.map((member) => ({
            asset_id: member.assetId,
            file: member.file,
            frame_keys: member.frames.map((frame) => frame.key),
        })),
    };
}

function writeAtlasOutputs(groups) {
    return groups.flatMap((group) => [
        writeBufferIfChanged(group.output.image, group.imageBuffer, 'atlas image'),
        writeBufferIfChanged(group.output.metadata, group.metadataBuffer, 'atlas metadata'),
    ]);
}

function writeManifestAtlases({ expectedAtlasEntries, manifest, manifestPath }) {
    const updatedManifest = createManifestWithAtlases({ expectedAtlasEntries, manifest });
    const content = `${JSON.stringify(updatedManifest, null, 2)}\n`;
    return writeBufferIfChanged(manifestPath, Buffer.from(content, 'utf8'), 'asset manifest');
}

function createManifestWithAtlases({ expectedAtlasEntries, manifest }) {
    const expectedIds = new Set(expectedAtlasEntries.map((entry) => entry.id));
    const expectedImages = new Set(expectedAtlasEntries.map((entry) => entry.image));
    const expectedMetadata = new Set(expectedAtlasEntries.map((entry) => entry.metadata));
    const existingAtlases = Array.isArray(manifest.atlases)
        ? manifest.atlases.filter(isObject)
        : [];
    const updatedManifest = { ...manifest };

    updatedManifest.atlases = [
        ...existingAtlases.filter(
            (entry) =>
                !expectedIds.has(entry.id) &&
                !expectedImages.has(entry.image) &&
                !expectedMetadata.has(entry.metadata),
        ),
        ...expectedAtlasEntries,
    ];

    return updatedManifest;
}

function describeAtlasOutputPlan(groups, mode) {
    return groups.flatMap((group) => {
        const verb = mode === 'check' ? 'Check' : 'Dry run: would check or write';

        return [
            `${verb} atlas image ${group.output.image} (${group.page.width}x${group.page.height}, ${group.frameCount} frames).`,
            `${verb} atlas metadata ${group.output.metadata}.`,
        ];
    });
}

function checkAtlasOutputs({ expectedAtlasEntries, groups, manifest }) {
    const errors = [];

    for (const group of groups) {
        errors.push(
            ...checkBufferMatches(group.output.image, group.imageBuffer, 'atlas image'),
            ...checkBufferMatches(group.output.metadata, group.metadataBuffer, 'atlas metadata'),
        );
    }

    if (!Array.isArray(manifest.atlases)) {
        errors.push('Asset manifest is missing top-level atlases[] array.');
        return errors;
    }

    const atlasById = new Map(
        manifest.atlases
            .filter(isObject)
            .filter((entry) => typeof entry.id === 'string')
            .map((entry) => [entry.id, entry]),
    );

    for (const expectedEntry of expectedAtlasEntries) {
        const actualEntry = atlasById.get(expectedEntry.id);

        if (!actualEntry) {
            errors.push(`Asset manifest is missing atlases[] entry "${expectedEntry.id}".`);
            continue;
        }

        const actualJson = JSON.stringify(actualEntry);
        const expectedJson = JSON.stringify(expectedEntry);

        if (actualJson !== expectedJson) {
            errors.push(`Asset manifest atlases[] entry is out of date: ${expectedEntry.id}.`);
        }
    }

    return errors;
}

function checkBufferMatches(path, expected, label) {
    if (!existsSync(path)) {
        return [`Missing ${label}: ${path}`];
    }

    const actual = readFileSync(path);
    if (!actual.equals(expected)) {
        return [`Out-of-date ${label}: ${path}`];
    }

    return [];
}

function writeBufferIfChanged(path, content, label) {
    mkdirSync(dirname(path), { recursive: true });

    if (existsSync(path) && readFileSync(path).equals(content)) {
        return `${label} already up to date: ${path}`;
    }

    const action = existsSync(path) ? 'Updated' : 'Created';
    writeFileSync(path, content);
    return `${action} ${label}: ${path}`;
}

function normalizeAtlasGroups(atlasGroups, { allowAbsolutePaths, groupsPath }) {
    if (!isObject(atlasGroups)) {
        throw new Error(`Atlas groups must be a JSON object: ${groupsPath}`);
    }

    const themeId = readRequiredString(atlasGroups, 'themeId', groupsPath);
    const scope = readRequiredString(atlasGroups, 'scope', groupsPath);
    const assetRoot = normalizeManifestPath(readRequiredString(atlasGroups, 'assetRoot', groupsPath));
    const atlasRoot = normalizeManifestPath(readRequiredString(atlasGroups, 'atlasRoot', groupsPath));
    const padding = readNonNegativeInteger(atlasGroups.padding, 'atlas padding');
    const maxPageSize = normalizeMaxPageSize(atlasGroups.maxPageSize, 'atlas maxPageSize');

    assertSafePath(assetRoot, 'assetRoot', { allowAbsolutePaths });
    assertSafePath(atlasRoot, 'atlasRoot', { allowAbsolutePaths });

    if (!Array.isArray(atlasGroups.groups) || atlasGroups.groups.length === 0) {
        throw new Error(`Atlas groups must contain a non-empty groups[] array: ${groupsPath}`);
    }

    const groupIds = new Set();
    const groups = atlasGroups.groups.map((group) =>
        normalizeGroup({ allowAbsolutePaths, atlasRoot, group, groupIds, maxPageSize }),
    );

    return {
        allowAbsolutePaths,
        assetRoot,
        atlasRoot,
        groups,
        maxPageSize,
        padding,
        scope,
        themeId,
    };
}

function normalizeGroup({ allowAbsolutePaths, atlasRoot, group, groupIds, maxPageSize }) {
    if (!isObject(group)) {
        throw new Error('Atlas group must be a JSON object.');
    }

    const id = readRequiredString(group, 'id', 'atlas group');
    if (groupIds.has(id)) {
        throw new Error(`Duplicate atlas group id: ${id}`);
    }
    groupIds.add(id);

    if (!isObject(group.output)) {
        throw new Error(`Atlas group "${id}" must define output image and metadata paths.`);
    }

    const image = normalizeManifestPath(readRequiredString(group.output, 'image', `atlas group "${id}" output`));
    const metadata = normalizeManifestPath(
        readRequiredString(group.output, 'metadata', `atlas group "${id}" output`),
    );

    assertSafePath(image, `atlas group "${id}" output image`, { allowAbsolutePaths });
    assertSafePath(metadata, `atlas group "${id}" output metadata`, { allowAbsolutePaths });
    assertPathStartsWith(image, atlasRoot, `atlas group "${id}" output image`, {
        allowAbsolutePaths,
    });
    assertPathStartsWith(metadata, atlasRoot, `atlas group "${id}" output metadata`, {
        allowAbsolutePaths,
    });

    if (extname(image).toLowerCase() !== '.png') {
        throw new Error(`Atlas group "${id}" image output must be a PNG: ${image}`);
    }

    if (extname(metadata).toLowerCase() !== '.json') {
        throw new Error(`Atlas group "${id}" metadata output must be JSON: ${metadata}`);
    }

    if (!Array.isArray(group.members) || group.members.length === 0) {
        throw new Error(`Atlas group "${id}" must contain at least one member.`);
    }

    return {
        id,
        maxPageSize: group.maxPageSize
            ? normalizeMaxPageSize(group.maxPageSize, `atlas group "${id}" maxPageSize`)
            : maxPageSize,
        members: group.members,
        output: {
            image,
            metadata,
        },
    };
}

function normalizeMaxPageSize(maxPageSize, label) {
    if (!isObject(maxPageSize)) {
        throw new Error(`${label} must be an object with width and height.`);
    }

    const width = readPositiveInteger(maxPageSize.width, `${label}.width`);
    const height = readPositiveInteger(maxPageSize.height, `${label}.height`);

    if (width > MAX_PAGE_DIMENSION || height > MAX_PAGE_DIMENSION) {
        throw new Error(
            `${label} exceeds the supported ${MAX_PAGE_DIMENSION}x${MAX_PAGE_DIMENSION} maximum: ${width}x${height}.`,
        );
    }

    return { height, width };
}

function readGroupMaxPageSize(config, group) {
    const maxPageSize = group.maxPageSize ?? config.maxPageSize;

    if (
        maxPageSize.width > MAX_PAGE_DIMENSION ||
        maxPageSize.height > MAX_PAGE_DIMENSION
    ) {
        throw new Error(
            `Atlas group "${group.id}" exceeds max ${MAX_PAGE_DIMENSION}x${MAX_PAGE_DIMENSION}: ${maxPageSize.width}x${maxPageSize.height}.`,
        );
    }

    return maxPageSize;
}

function indexManifestAssets(manifest, manifestPath) {
    if (!isObject(manifest)) {
        throw new Error(`Asset manifest must be a JSON object: ${manifestPath}`);
    }

    if (!Array.isArray(manifest.assets)) {
        throw new Error(`Asset manifest must contain assets[]: ${manifestPath}`);
    }

    const entriesById = new Map();

    for (const entry of manifest.assets) {
        if (!isObject(entry) || typeof entry.id !== 'string') {
            continue;
        }

        if (entriesById.has(entry.id)) {
            throw new Error(`Duplicate asset manifest id: ${entry.id}`);
        }

        entriesById.set(entry.id, entry);
    }

    return entriesById;
}

function assertNoDuplicateFrameKeys(groupId, frames) {
    const seen = new Set();

    for (const frame of frames) {
        if (seen.has(frame.key)) {
            throw new Error(`Duplicate atlas frame key in group "${groupId}": ${frame.key}`);
        }

        seen.add(frame.key);
    }
}

function readCachedPng(imageCache, file) {
    if (!imageCache.has(file)) {
        imageCache.set(file, readPngRgba(file));
    }

    return imageCache.get(file);
}

function summarizeBuiltGroup(group) {
    return {
        approvedForCommercialUse: group.manifestEntry.approved_for_commercial_use,
        frameCount: group.frameCount,
        groupId: group.groupId,
        image: group.output.image,
        imageSha256: group.manifestEntry.image_sha256,
        metadata: group.output.metadata,
        metadataSha256: group.manifestEntry.metadata_sha256,
        pageHeight: group.page.height,
        pageWidth: group.page.width,
        projectUseOnlyAssetIds: group.manifestEntry.project_use_only_asset_ids,
    };
}

function formatGroups(groups) {
    if (groups.length === 0) {
        return ['- none'];
    }

    return groups.map((group) => {
        const projectOnly = group.projectUseOnlyAssetIds.length > 0
            ? ` project-only: ${group.projectUseOnlyAssetIds.join(', ')}`
            : ' commercial-ready';

        return `- ${group.groupId}: ${group.frameCount} frames, ${group.pageWidth}x${group.pageHeight}, image sha256:${group.imageSha256}, metadata sha256:${group.metadataSha256};${projectOnly}`;
    });
}

function formatMessages(messages) {
    if (messages.length === 0) {
        return ['- none'];
    }

    return messages.map((message) => `- ${message}`);
}

function readJsonFile(path, label) {
    if (!existsSync(path)) {
        throw new Error(`${label} file not found: ${path}`);
    }

    try {
        return JSON.parse(readFileSync(path, 'utf8'));
    } catch (error) {
        throw new Error(`${label} file is not readable JSON: ${path}. ${formatError(error)}`);
    }
}

function sha256(content) {
    return createHash('sha256').update(content).digest('hex');
}

function nextPowerOfTwo(value) {
    let power = 1;

    while (power < value) {
        power *= 2;
    }

    return power;
}

function readRequiredString(source, key, context) {
    if (!isObject(source)) {
        throw new Error(`${context} must be an object.`);
    }

    const value = source[key];
    if (typeof value !== 'string' || value.trim().length === 0) {
        throw new Error(`${context} must define string field "${key}".`);
    }

    return value.trim();
}

function readPositiveInteger(value, label) {
    if (!Number.isInteger(value) || value <= 0) {
        throw new Error(`${label} must be a positive integer: ${value}`);
    }

    return value;
}

function readNonNegativeInteger(value, label) {
    if (!Number.isInteger(value) || value < 0) {
        throw new Error(`${label} must be a non-negative integer: ${value}`);
    }

    return value;
}

function assertSafePath(path, label, { allowAbsolutePaths }) {
    if (allowAbsolutePaths && isAbsolute(path)) {
        return;
    }

    const parts = path.split('/');

    if (isAbsolute(path) || parts.includes('..') || parts.includes('')) {
        throw new Error(`${label} must be a safe relative path: ${path}`);
    }
}

function assertPathStartsWith(path, root, label, { allowAbsolutePaths } = {}) {
    if (allowAbsolutePaths && isAbsolute(path) && !isAbsolute(root)) {
        return;
    }

    if (path !== root && !path.startsWith(`${root}/`)) {
        throw new Error(`${label} must live under ${root}: ${path}`);
    }
}

function normalizeManifestPath(path) {
    return String(path).split(sep).join('/').replaceAll('\\', '/');
}

function readOptionValue(args, index, optionName) {
    const nextArg = args[index + 1];

    if (!nextArg) {
        throw new Error(`Missing value for ${optionName}.`);
    }

    return nextArg;
}

function printHelp() {
    console.log(`Usage: node scripts/assets/build_asset_atlas.js --write|--check|--dry-run [options]

Builds deterministic one-page TexturePacker JSON Hash atlases from
assets/atlases/paris_paper_cutout/atlas-groups.json.

Options:
  --write              Write atlas PNG/JSON outputs and update manifest atlases[]
  --check              Verify generated outputs and manifest atlases[] are current
  --dry-run            Validate inputs and report expected outputs without writing
  --groups <path>      Atlas groups JSON. Default: ${DEFAULT_GROUPS_PATH}
  --manifest <path>    Asset manifest JSON. Default: ${DEFAULT_MANIFEST_PATH}
  -h, --help           Show this help.`);
}

function formatError(error) {
    return error instanceof Error ? error.message : String(error);
}

function isObject(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function main() {
    try {
        const options = parseArgs(process.argv.slice(2));

        if (options.help) {
            printHelp();
            return;
        }

        if (!options.mode) {
            throw new Error('Choose one mode: --write, --check, or --dry-run. Use --help for usage.');
        }

        const report = buildAssetAtlases(options);
        console.log(formatAtlasBuildReport(report));

        if (report.errors.length > 0) {
            console.error('Atlas output is stale; run node scripts/assets/build_asset_atlas.js --write.');
            process.exitCode = 1;
        }
    } catch (error) {
        console.error(formatError(error));
        process.exitCode = 1;
    }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    main();
}
