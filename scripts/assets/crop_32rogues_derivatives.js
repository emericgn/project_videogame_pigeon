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
import { dirname } from 'node:path';
import { deflateSync, inflateSync } from 'node:zlib';

const PNG_SIGNATURE = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);
const MANIFEST_PATH = 'assets/licenses/asset_manifest.json';

const CROPS = [
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-animals-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-animal-cat-32x32.png',
        cellId: 'cat',
        label: 'small cafe or terrace cat',
        row: 4,
        column: 1,
        rect: [0, 96, 32, 32],
        intendedUse:
            'cafe_marais_gallery_gaze and street_terrasses_table_republic as a small cafe or terrace cat',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-animals-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-animal-dog-32x32.png',
        cellId: 'dog',
        label: 'small table dog',
        row: 5,
        column: 1,
        rect: [0, 128, 32, 32],
        intendedUse:
            'street_terrasses_table_republic as a table-dog social obstacle or ambience prop',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-animals-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-animal-puppy-32x32.png',
        cellId: 'puppy',
        label: 'small park dog',
        row: 5,
        column: 2,
        rect: [32, 128, 32, 32],
        intendedUse:
            'bois_de_vincennes_free_party and street_terrasses_table_republic as a small park or terrace dog',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-animals-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-animal-rat-32x32.png',
        cellId: 'rat',
        label: 'metro rat',
        row: 7,
        column: 9,
        rect: [256, 192, 32, 32],
        intendedUse:
            'stalingrad_crumb_constitution and ratp_controller_checkpoint as metro rat ambience or route clue',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-animals-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-animal-boar-32x32.png',
        cellId: 'boar',
        label: 'future Bois obstacle',
        row: 10,
        column: 8,
        rect: [224, 288, 32, 32],
        intendedUse:
            'bois_de_vincennes_free_party as a future nature obstacle candidate',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-animals-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-animal-seagull-32x32.png',
        cellId: 'seagull',
        label: 'quais bird',
        row: 12,
        column: 1,
        rect: [0, 352, 32, 32],
        intendedUse:
            'river_quais_fanfare_signal as quay bird ambience or music-page pressure',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-animals-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-animal-mallard-32x32.png',
        cellId: 'mallard',
        label: 'river duck',
        row: 15,
        column: 3,
        rect: [64, 448, 32, 32],
        intendedUse:
            'river_quais_fanfare_signal and bois_de_vincennes_free_party as river or lake bird ambience',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-animals-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-animal-swan-32x32.png',
        cellId: 'swan',
        label: 'park or river swan',
        row: 15,
        column: 4,
        rect: [96, 448, 32, 32],
        intendedUse:
            'river_quais_fanfare_signal and bois_de_vincennes_free_party as a readable park or river obstacle',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-rogues-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-rogue-baker-32x32.png',
        cellId: 'baker',
        label: 'cafe staff',
        row: 6,
        column: 4,
        rect: [96, 160, 32, 32],
        intendedUse:
            'cafe_marais_gallery_gaze and street_terrasses_table_republic as cafe staff or terrace service ambience',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-rogues-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-rogue-scholar-32x32.png',
        cellId: 'scholar',
        label: 'critic or gallery crowd',
        row: 6,
        column: 6,
        rect: [160, 160, 32, 32],
        intendedUse:
            'cafe_marais_gallery_gaze as critic, gallery crowd, or small social-stealth read',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-rogues-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-rogue-shopkeep-32x32.png',
        cellId: 'shopkeep',
        label: 'shopkeeper or stand operator',
        row: 7,
        column: 3,
        rect: [64, 192, 32, 32],
        intendedUse:
            'river_quais_fanfare_signal and republique_president_strike as stand operator, bouquiniste-adjacent crowd, or snack-stand candidate',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-rogues-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-rogue-elderly-woman-32x32.png',
        cellId: 'elderly-woman',
        label: 'ambient pedestrian',
        row: 7,
        column: 4,
        rect: [96, 192, 32, 32],
        intendedUse:
            'cafe_marais_gallery_gaze and republique_president_strike as ambient pedestrian or crowd texture',
    },
    {
        category: 'enemies',
        sourceAssetId: 'seth-boyles-32rogues-rogues-sheet',
        sourceSheet: 'assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png',
        file: 'assets/processed/enemies/seth-boyles-32rogues-rogue-elderly-man-32x32.png',
        cellId: 'elderly-man',
        label: 'ambient pedestrian',
        row: 7,
        column: 5,
        rect: [128, 192, 32, 32],
        intendedUse:
            'stalingrad_crumb_constitution and ratp_controller_checkpoint as ambient metro pedestrian or commuter social obstacle',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-scroll-32x32.png',
        cellId: 'scroll',
        label: 'route scrap',
        row: 22,
        column: 1,
        rect: [0, 672, 32, 32],
        intendedUse:
            'stalingrad_crumb_constitution and ratp_controller_checkpoint as route scrap, ticket clue, or checkpoint paper',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-book-32x32.png',
        cellId: 'book',
        label: 'gallery or cafe book',
        row: 22,
        column: 2,
        rect: [32, 672, 32, 32],
        intendedUse:
            'cafe_marais_gallery_gaze as gallery book, cafe list, or critic clue',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-scroll-2-32x32.png',
        cellId: 'scroll-2',
        label: 'score or route page',
        row: 22,
        column: 7,
        rect: [192, 672, 32, 32],
        intendedUse:
            'river_quais_fanfare_signal as score fragment or route page',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-page-32x32.png',
        cellId: 'page',
        label: 'loose page',
        row: 22,
        column: 8,
        rect: [224, 672, 32, 32],
        intendedUse:
            'river_quais_fanfare_signal and republique_president_strike as loose score page, flyer, or civic route paper',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-coin-32x32.png',
        cellId: 'coin',
        label: 'small token',
        row: 25,
        column: 1,
        rect: [0, 768, 32, 32],
        intendedUse:
            'street_terrasses_table_republic and ratp_controller_checkpoint as tiny token, bottle-cap ticket, or table marker',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-coin-stack-32x32.png',
        cellId: 'coin-stack',
        label: 'bottle-cap ticket token',
        row: 25,
        column: 2,
        rect: [32, 768, 32, 32],
        intendedUse:
            'ratp_controller_checkpoint as bottle-cap ticket token or decoy-ticket prop',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-bread-32x32.png',
        cellId: 'bread',
        label: 'crumb or terrace prop',
        row: 26,
        column: 2,
        rect: [32, 800, 32, 32],
        intendedUse:
            'street_terrasses_table_republic and bois_de_vincennes_free_party as bread, crumb source, or party snack prop',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-bottle-32x32.png',
        cellId: 'bottle',
        label: 'small bottle',
        row: 26,
        column: 4,
        rect: [96, 800, 32, 32],
        intendedUse:
            'street_terrasses_table_republic as terrace bottle or small table prop',
    },
    {
        category: 'props',
        sourceAssetId: 'seth-boyles-32rogues-items-sheet',
        sourceSheet: 'assets/processed/props/seth-boyles-32rogues-items-sheet.png',
        file: 'assets/processed/props/seth-boyles-32rogues-item-water-bottle-32x32.png',
        cellId: 'water-bottle',
        label: 'blue bottle',
        row: 26,
        column: 5,
        rect: [128, 800, 32, 32],
        intendedUse:
            'stalingrad_crumb_constitution and ratp_controller_checkpoint as station bottle, carried object, or route clue prop',
    },
];

const CRC_TABLE = buildCrcTable();

function main() {
    const args = process.argv.slice(2);

    if (args.includes('--write')) {
        writeCrops();
        writeManifestEntries();
    } else if (args.includes('--check')) {
        checkCrops();
    } else {
        throw new Error('Usage: node scripts/assets/crop_32rogues_derivatives.js --write|--check');
    }
}

function writeCrops() {
    const sources = readSourceSheets();

    for (const crop of CROPS) {
        const source = sources.get(crop.sourceSheet);
        const cropped = cropRgba(source, crop);
        mkdirSync(dirname(crop.file), { recursive: true });
        writeFileSync(crop.file, writeRgbaPng(32, 32, cropped));
    }

    console.log(`wrote ${CROPS.length} 32rogues derivative crops`);
}

function writeManifestEntries() {
    const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
    const sourceEntries = new Map(
        manifest.assets
            .filter((entry) => typeof entry?.id === 'string')
            .map((entry) => [entry.id, entry]),
    );
    const plannedIds = new Set(CROPS.map((crop) => assetIdFromFile(crop.file)));
    const plannedFiles = new Set(CROPS.map((crop) => crop.file));

    manifest.assets = manifest.assets.filter(
        (entry) => !plannedIds.has(entry.id) && !plannedFiles.has(entry.file),
    );

    for (const crop of CROPS) {
        const sourceEntry = sourceEntries.get(crop.sourceAssetId);
        if (!sourceEntry) {
            throw new Error(`Missing source manifest entry: ${crop.sourceAssetId}`);
        }

        const hash = createHash('sha256')
            .update(readFileSync(crop.file))
            .digest('hex');

        manifest.assets.push({
            approved_for_commercial_use: false,
            approved_for_project_use: true,
            author: sourceEntry.author,
            category: crop.category,
            file: crop.file,
            id: assetIdFromFile(crop.file),
            license: sourceEntry.license,
            license_verified_from: sourceEntry.license_verified_from,
            modified: true,
            modifications:
                `Derivative 32x32 crop from source asset ${crop.sourceAssetId}; ` +
                `cell ${crop.cellId} (${crop.label}); row ${crop.row}, column ${crop.column}; ` +
                `rect [${crop.rect.join(', ')}] in ${crop.sourceSheet}.`,
            notes:
                `Project-only Seth Boyles 32rogues derivative crop for ${crop.intendedUse}. ` +
                `Source sheet: ${crop.sourceSheet}; source_file lineage: ${sourceEntry.source_file}. ` +
                `Not wired into runtime or gameplay by this crop batch. sha256:${hash}`,
            owner_approval_reference: sourceEntry.owner_approval_reference,
            project_use_scope: 'non-commercial',
            requires_attribution: sourceEntry.requires_attribution,
            source_file: sourceEntry.source_file,
            source_type: sourceEntry.source_type,
            source_url: sourceEntry.source_url,
        });
    }

    writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
    console.log(`updated ${CROPS.length} 32rogues derivative manifest entries`);
}

function checkCrops() {
    const sources = readSourceSheets();
    const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
    const entriesById = new Map(manifest.assets.map((entry) => [entry.id, entry]));

    for (const crop of CROPS) {
        if (!existsSync(crop.file)) {
            throw new Error(`Missing crop output: ${crop.file}`);
        }

        const expected = cropRgba(sources.get(crop.sourceSheet), crop);
        const actual = readPngRgba(crop.file);
        const entry = entriesById.get(assetIdFromFile(crop.file));

        if (actual.width !== 32 || actual.height !== 32) {
            throw new Error(`Invalid crop dimensions for ${crop.file}: ${actual.width}x${actual.height}`);
        }

        if (!actual.rgba.equals(expected)) {
            throw new Error(`Crop pixels do not match source rect for ${crop.file}`);
        }

        checkManifestEntry(crop, entry);
    }

    console.log(`checked ${CROPS.length} crops against source rectangles and manifest entries`);
}

function checkManifestEntry(crop, entry) {
    if (!entry) {
        throw new Error(`Missing manifest entry for ${crop.file}`);
    }

    const requiredText = [
        crop.sourceAssetId,
        crop.cellId,
        `row ${crop.row}`,
        `column ${crop.column}`,
        `rect [${crop.rect.join(', ')}]`,
    ];
    const provenance = `${entry.modifications ?? ''} ${entry.notes ?? ''}`;

    for (const text of requiredText) {
        if (!provenance.includes(text)) {
            throw new Error(`Manifest provenance for ${crop.file} is missing "${text}"`);
        }
    }

    if (
        entry.file !== crop.file ||
        entry.category !== crop.category ||
        entry.source_type !== 'external' ||
        entry.modified !== true ||
        entry.approved_for_project_use !== true ||
        entry.project_use_scope !== 'non-commercial' ||
        entry.approved_for_commercial_use !== false
    ) {
        throw new Error(`Manifest entry has invalid derivative crop metadata: ${crop.file}`);
    }
}

function readSourceSheets() {
    const sources = new Map();

    for (const crop of CROPS) {
        if (!sources.has(crop.sourceSheet)) {
            sources.set(crop.sourceSheet, readPngRgba(crop.sourceSheet));
        }
    }

    return sources;
}

function cropRgba(source, crop) {
    const [x, y, width, height] = crop.rect;

    if (width !== 32 || height !== 32) {
        throw new Error(`Crop must be exactly 32x32: ${crop.file}`);
    }

    if (x < 0 || y < 0 || x + width > source.width || y + height > source.height) {
        throw new Error(`Crop rectangle is outside source sheet: ${crop.file}`);
    }

    const cropped = Buffer.alloc(width * height * 4);

    for (let row = 0; row < height; row += 1) {
        const sourceStart = ((y + row) * source.width + x) * 4;
        const targetStart = row * width * 4;
        source.rgba.copy(cropped, targetStart, sourceStart, sourceStart + width * 4);
    }

    return cropped;
}

function readPngRgba(file) {
    const data = readFileSync(file);

    if (!data.subarray(0, 8).equals(PNG_SIGNATURE)) {
        throw new Error(`Not a PNG file: ${file}`);
    }

    const chunks = readPngChunks(data);
    const ihdr = chunks.find((chunk) => chunk.type === 'IHDR')?.data;
    if (!ihdr) {
        throw new Error(`PNG is missing IHDR: ${file}`);
    }

    const width = ihdr.readUInt32BE(0);
    const height = ihdr.readUInt32BE(4);
    const bitDepth = ihdr[8];
    const colorType = ihdr[9];
    const interlace = ihdr[12];

    if (bitDepth !== 8 || interlace !== 0) {
        throw new Error(`Unsupported PNG format for ${file}: bit depth ${bitDepth}, interlace ${interlace}`);
    }

    const idat = Buffer.concat(
        chunks.filter((chunk) => chunk.type === 'IDAT').map((chunk) => chunk.data),
    );
    const raw = inflateSync(idat);

    if (colorType === 3) {
        return readIndexedPng({ chunks, file, height, raw, width });
    }

    if (colorType === 6) {
        return {
            height,
            rgba: unfilterScanlines({ bytesPerPixel: 4, height, raw, scanlineBytes: width * 4, width }),
            width,
        };
    }

    throw new Error(`Unsupported PNG color type for ${file}: ${colorType}`);
}

function readIndexedPng({ chunks, file, height, raw, width }) {
    const palette = chunks.find((chunk) => chunk.type === 'PLTE')?.data;
    if (!palette) {
        throw new Error(`Indexed PNG is missing PLTE: ${file}`);
    }

    const transparency = chunks.find((chunk) => chunk.type === 'tRNS')?.data ?? Buffer.alloc(0);
    const indexed = unfilterScanlines({ bytesPerPixel: 1, height, raw, scanlineBytes: width, width });
    const rgba = Buffer.alloc(width * height * 4);

    for (let index = 0; index < indexed.length; index += 1) {
        const paletteIndex = indexed[index];
        const paletteOffset = paletteIndex * 3;
        const rgbaOffset = index * 4;

        rgba[rgbaOffset] = palette[paletteOffset];
        rgba[rgbaOffset + 1] = palette[paletteOffset + 1];
        rgba[rgbaOffset + 2] = palette[paletteOffset + 2];
        rgba[rgbaOffset + 3] = transparency[paletteIndex] ?? 255;
    }

    return { height, rgba, width };
}

function unfilterScanlines({ bytesPerPixel, height, raw, scanlineBytes }) {
    const output = Buffer.alloc(scanlineBytes * height);
    let inputOffset = 0;

    for (let y = 0; y < height; y += 1) {
        const filterType = raw[inputOffset];
        inputOffset += 1;
        const rowStart = y * scanlineBytes;
        const previousRowStart = rowStart - scanlineBytes;

        for (let x = 0; x < scanlineBytes; x += 1) {
            const rawValue = raw[inputOffset + x];
            const left = x >= bytesPerPixel ? output[rowStart + x - bytesPerPixel] : 0;
            const up = y > 0 ? output[previousRowStart + x] : 0;
            const upLeft = y > 0 && x >= bytesPerPixel
                ? output[previousRowStart + x - bytesPerPixel]
                : 0;

            output[rowStart + x] = unfilterByte(filterType, rawValue, left, up, upLeft);
        }

        inputOffset += scanlineBytes;
    }

    return output;
}

function unfilterByte(filterType, value, left, up, upLeft) {
    switch (filterType) {
        case 0:
            return value;
        case 1:
            return (value + left) & 0xff;
        case 2:
            return (value + up) & 0xff;
        case 3:
            return (value + Math.floor((left + up) / 2)) & 0xff;
        case 4:
            return (value + paethPredictor(left, up, upLeft)) & 0xff;
        default:
            throw new Error(`Unsupported PNG filter type: ${filterType}`);
    }
}

function paethPredictor(left, up, upLeft) {
    const estimate = left + up - upLeft;
    const leftDistance = Math.abs(estimate - left);
    const upDistance = Math.abs(estimate - up);
    const upLeftDistance = Math.abs(estimate - upLeft);

    if (leftDistance <= upDistance && leftDistance <= upLeftDistance) {
        return left;
    }

    if (upDistance <= upLeftDistance) {
        return up;
    }

    return upLeft;
}

function writeRgbaPng(width, height, rgba) {
    const raw = Buffer.alloc(height * (1 + width * 4));

    for (let y = 0; y < height; y += 1) {
        const rawStart = y * (1 + width * 4);
        const rgbaStart = y * width * 4;
        raw[rawStart] = 0;
        rgba.copy(raw, rawStart + 1, rgbaStart, rgbaStart + width * 4);
    }

    return Buffer.concat([
        PNG_SIGNATURE,
        pngChunk('IHDR', createIhdr(width, height)),
        pngChunk('IDAT', deflateSync(raw, { level: 9 })),
        pngChunk('IEND', Buffer.alloc(0)),
    ]);
}

function createIhdr(width, height) {
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8;
    ihdr[9] = 6;
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;
    return ihdr;
}

function readPngChunks(data) {
    const chunks = [];
    let offset = 8;

    while (offset < data.length) {
        const length = data.readUInt32BE(offset);
        const type = data.toString('ascii', offset + 4, offset + 8);
        const chunkData = data.subarray(offset + 8, offset + 8 + length);
        chunks.push({ data: chunkData, type });
        offset += 12 + length;
    }

    return chunks;
}

function pngChunk(type, data) {
    const length = Buffer.alloc(4);
    const typeBuffer = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    length.writeUInt32BE(data.length, 0);
    crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);

    return Buffer.concat([length, typeBuffer, data, crc]);
}

function crc32(buffer) {
    let crc = 0xffffffff;

    for (const byte of buffer) {
        crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
    }

    return (crc ^ 0xffffffff) >>> 0;
}

function buildCrcTable() {
    const table = new Uint32Array(256);

    for (let n = 0; n < 256; n += 1) {
        let value = n;

        for (let k = 0; k < 8; k += 1) {
            value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
        }

        table[n] = value >>> 0;
    }

    return table;
}

function assetIdFromFile(file) {
    return file.slice(file.lastIndexOf('/') + 1, -'.png'.length);
}

main();
