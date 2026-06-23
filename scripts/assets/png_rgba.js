import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const PNG_SIGNATURE = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

const CRC_TABLE = buildCrcTable();

export function readPngRgba(file) {
    const data = readFileSync(file);

    if (!data.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)) {
        throw new Error(`Not a PNG file: ${file}`);
    }

    const chunks = readPngChunks(data, file);
    const ihdr = chunks.find((chunk) => chunk.type === 'IHDR')?.data;
    if (!ihdr) {
        throw new Error(`PNG is missing IHDR: ${file}`);
    }

    const width = ihdr.readUInt32BE(0);
    const height = ihdr.readUInt32BE(4);
    const bitDepth = ihdr[8];
    const colorType = ihdr[9];
    const compression = ihdr[10];
    const filter = ihdr[11];
    const interlace = ihdr[12];

    if (compression !== 0 || filter !== 0) {
        throw new Error(
            `Unsupported PNG mode for ${file}: compression ${compression}, filter ${filter}`,
        );
    }

    if (bitDepth !== 8 || interlace !== 0) {
        throw new Error(
            `Unsupported PNG mode for ${file}: bit depth ${bitDepth}, interlace ${interlace}`,
        );
    }

    const idatChunks = chunks
        .filter((chunk) => chunk.type === 'IDAT')
        .map((chunk) => chunk.data);
    if (idatChunks.length === 0) {
        throw new Error(`PNG is missing IDAT: ${file}`);
    }

    const raw = inflateSync(Buffer.concat(idatChunks));

    if (colorType === 3) {
        return readIndexedPng({ chunks, file, height, raw, width });
    }

    if (colorType === 6) {
        return {
            height,
            rgba: unfilterScanlines({
                bytesPerPixel: 4,
                file,
                height,
                raw,
                scanlineBytes: width * 4,
            }),
            width,
        };
    }

    throw new Error(`Unsupported PNG color type for ${file}: ${colorType}`);
}

export function writeRgbaPng(width, height, rgba) {
    assertPositiveInteger(width, 'PNG width');
    assertPositiveInteger(height, 'PNG height');

    if (!Buffer.isBuffer(rgba)) {
        throw new Error('PNG RGBA payload must be a Buffer.');
    }

    const expectedLength = width * height * 4;
    if (rgba.length !== expectedLength) {
        throw new Error(
            `PNG RGBA payload length ${rgba.length} does not match ${width}x${height}.`,
        );
    }

    const indexed = createIndexedPngPayload(width, height, rgba);
    if (indexed) {
        return Buffer.concat([
            PNG_SIGNATURE,
            pngChunk('IHDR', createIhdr(width, height, 3)),
            pngChunk('PLTE', indexed.palette),
            ...(indexed.transparency ? [pngChunk('tRNS', indexed.transparency)] : []),
            pngChunk('IDAT', createStoredZlibStream(indexed.raw)),
            pngChunk('IEND', Buffer.alloc(0)),
        ]);
    }

    const raw = Buffer.alloc(height * (1 + width * 4));

    for (let y = 0; y < height; y += 1) {
        const rawStart = y * (1 + width * 4);
        const rgbaStart = y * width * 4;
        raw[rawStart] = 0;
        rgba.copy(raw, rawStart + 1, rgbaStart, rgbaStart + width * 4);
    }

    return Buffer.concat([
        PNG_SIGNATURE,
        pngChunk('IHDR', createIhdr(width, height, 6)),
        pngChunk('IDAT', createStoredZlibStream(raw)),
        pngChunk('IEND', Buffer.alloc(0)),
    ]);
}

export function copyRgbaRect(source, rect) {
    const { height, width, x, y } = rect;
    assertPositiveInteger(width, 'source rect width');
    assertPositiveInteger(height, 'source rect height');

    if (
        !source ||
        !Number.isInteger(source.width) ||
        !Number.isInteger(source.height) ||
        !Buffer.isBuffer(source.rgba)
    ) {
        throw new Error('Source RGBA image must contain width, height, and rgba.');
    }

    if (x < 0 || y < 0 || x + width > source.width || y + height > source.height) {
        throw new Error(
            `RGBA source rect ${x},${y},${width},${height} is outside ${source.width}x${source.height}.`,
        );
    }

    const copied = Buffer.alloc(width * height * 4);

    for (let row = 0; row < height; row += 1) {
        const sourceStart = ((y + row) * source.width + x) * 4;
        const targetStart = row * width * 4;
        source.rgba.copy(copied, targetStart, sourceStart, sourceStart + width * 4);
    }

    return copied;
}

export function blitRgbaRect({ source, sourceRect, target, targetWidth, targetX, targetY }) {
    const { height, width, x, y } = sourceRect;

    if (!Buffer.isBuffer(target)) {
        throw new Error('Target RGBA payload must be a Buffer.');
    }

    if (!Number.isInteger(targetWidth) || targetWidth <= 0) {
        throw new Error(`Target RGBA width must be a positive integer: ${targetWidth}`);
    }

    if (
        x < 0 ||
        y < 0 ||
        width <= 0 ||
        height <= 0 ||
        x + width > source.width ||
        y + height > source.height
    ) {
        throw new Error(
            `RGBA source rect ${x},${y},${width},${height} is outside ${source.width}x${source.height}.`,
        );
    }

    if (targetX < 0 || targetY < 0) {
        throw new Error(`Target RGBA position must be non-negative: ${targetX},${targetY}`);
    }

    const targetHeight = target.length / (targetWidth * 4);
    if (!Number.isInteger(targetHeight) || targetY + height > targetHeight) {
        throw new Error(
            `Target RGBA rect ${targetX},${targetY},${width},${height} is outside ${targetWidth}x${targetHeight}.`,
        );
    }

    if (targetX + width > targetWidth) {
        throw new Error(
            `Target RGBA rect ${targetX},${targetY},${width},${height} is outside ${targetWidth}x${targetHeight}.`,
        );
    }

    for (let row = 0; row < height; row += 1) {
        const sourceStart = ((y + row) * source.width + x) * 4;
        const targetStart = ((targetY + row) * targetWidth + targetX) * 4;
        source.rgba.copy(target, targetStart, sourceStart, sourceStart + width * 4);
    }
}

function readIndexedPng({ chunks, file, height, raw, width }) {
    const palette = chunks.find((chunk) => chunk.type === 'PLTE')?.data;
    if (!palette) {
        throw new Error(`Indexed PNG is missing PLTE: ${file}`);
    }

    if (palette.length % 3 !== 0) {
        throw new Error(`Indexed PNG has invalid PLTE length: ${file}`);
    }

    const transparency = chunks.find((chunk) => chunk.type === 'tRNS')?.data ?? Buffer.alloc(0);
    const indexed = unfilterScanlines({
        bytesPerPixel: 1,
        file,
        height,
        raw,
        scanlineBytes: width,
    });
    const rgba = Buffer.alloc(width * height * 4);

    for (let index = 0; index < indexed.length; index += 1) {
        const paletteIndex = indexed[index];
        const paletteOffset = paletteIndex * 3;

        if (paletteOffset + 2 >= palette.length) {
            throw new Error(`Indexed PNG references missing palette color ${paletteIndex}: ${file}`);
        }

        const rgbaOffset = index * 4;
        rgba[rgbaOffset] = palette[paletteOffset];
        rgba[rgbaOffset + 1] = palette[paletteOffset + 1];
        rgba[rgbaOffset + 2] = palette[paletteOffset + 2];
        rgba[rgbaOffset + 3] = transparency[paletteIndex] ?? 255;
    }

    return { height, rgba, width };
}

function unfilterScanlines({ bytesPerPixel, file, height, raw, scanlineBytes }) {
    const expectedLength = height * (scanlineBytes + 1);
    if (raw.length !== expectedLength) {
        throw new Error(
            `PNG inflated scanline length for ${file} is ${raw.length}, expected ${expectedLength}.`,
        );
    }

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

function createIndexedPngPayload(width, height, rgba) {
    const colorIndexes = new Map();
    const colors = [];
    const indexes = Buffer.alloc(width * height);

    for (let offset = 0; offset < rgba.length; offset += 4) {
        const color = `${rgba[offset]},${rgba[offset + 1]},${rgba[offset + 2]},${rgba[offset + 3]}`;
        let colorIndex = colorIndexes.get(color);

        if (colorIndex === undefined) {
            colorIndex = colors.length;
            if (colorIndex > 255) {
                return undefined;
            }

            colorIndexes.set(color, colorIndex);
            colors.push([
                rgba[offset],
                rgba[offset + 1],
                rgba[offset + 2],
                rgba[offset + 3],
            ]);
        }

        indexes[offset / 4] = colorIndex;
    }

    const raw = Buffer.alloc(height * (1 + width));
    for (let y = 0; y < height; y += 1) {
        const rawStart = y * (1 + width);
        const indexesStart = y * width;
        raw[rawStart] = 0;
        indexes.copy(raw, rawStart + 1, indexesStart, indexesStart + width);
    }

    const palette = Buffer.alloc(colors.length * 3);
    const transparency = Buffer.alloc(colors.length);
    let hasTransparency = false;

    colors.forEach(([red, green, blue, alpha], index) => {
        const paletteOffset = index * 3;
        palette[paletteOffset] = red;
        palette[paletteOffset + 1] = green;
        palette[paletteOffset + 2] = blue;
        transparency[index] = alpha;
        hasTransparency = hasTransparency || alpha !== 255;
    });

    return {
        palette,
        raw,
        transparency: hasTransparency ? transparency : undefined,
    };
}

function createIhdr(width, height, colorType) {
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8;
    ihdr[9] = colorType;
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;
    return ihdr;
}

function createStoredZlibStream(data) {
    const blocks = [];
    let inputOffset = 0;

    while (inputOffset < data.length || blocks.length === 0) {
        const blockLength = Math.min(0xffff, data.length - inputOffset);
        const isFinalBlock = inputOffset + blockLength >= data.length;
        const block = Buffer.alloc(5 + blockLength);
        block[0] = isFinalBlock ? 0x01 : 0x00;
        block.writeUInt16LE(blockLength, 1);
        block.writeUInt16LE((~blockLength) & 0xffff, 3);
        data.copy(block, 5, inputOffset, inputOffset + blockLength);
        blocks.push(block);
        inputOffset += blockLength;
    }

    const header = Buffer.from([0x78, 0x01]);
    const checksum = Buffer.alloc(4);
    checksum.writeUInt32BE(adler32(data), 0);

    return Buffer.concat([header, ...blocks, checksum]);
}

function adler32(buffer) {
    const modulo = 65521;
    let a = 1;
    let b = 0;

    for (const byte of buffer) {
        a = (a + byte) % modulo;
        b = (b + a) % modulo;
    }

    return ((b << 16) | a) >>> 0;
}

function readPngChunks(data, file) {
    const chunks = [];
    let offset = PNG_SIGNATURE.length;

    while (offset < data.length) {
        if (offset + 8 > data.length) {
            throw new Error(`PNG chunk header is truncated: ${file}`);
        }

        const length = data.readUInt32BE(offset);
        const type = data.toString('ascii', offset + 4, offset + 8);
        const chunkStart = offset + 8;
        const chunkEnd = chunkStart + length;
        const crcEnd = chunkEnd + 4;

        if (crcEnd > data.length) {
            throw new Error(`PNG chunk ${type} is truncated: ${file}`);
        }

        chunks.push({ data: data.subarray(chunkStart, chunkEnd), type });
        offset = crcEnd;

        if (type === 'IEND') {
            break;
        }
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

function assertPositiveInteger(value, label) {
    if (!Number.isInteger(value) || value <= 0) {
        throw new Error(`${label} must be a positive integer: ${value}`);
    }
}
