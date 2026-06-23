#!/usr/bin/env node
/* global console, process */
import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
} from 'node:fs';
import {
  basename,
  extname,
  join,
  relative,
  sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const KIB = 1024;
const MIB = KIB * KIB;
const DEFAULT_DIST_DIR = 'dist';
const DEFAULT_ROOT_DIR = process.cwd();
const DEFAULT_ATLAS_GROUPS_PATH =
  'assets/atlases/paris_paper_cutout/atlas-groups.json';
const DEFAULT_ASSET_MANIFEST_PATH = 'assets/licenses/asset_manifest.json';
const DEFAULT_RUNTIME_PACKS_PATH =
  'assets/atlases/paris_paper_cutout/runtime-packs.json';
const COMPRESSIBLE_EXTENSIONS = new Set([
  '.css',
  '.html',
  '.js',
  '.json',
  '.svg',
  '.txt',
  '.webmanifest',
  '.xml',
]);
const ART_CONTENT_EXTENSIONS = new Set([
  '.avif',
  '.json',
  '.mp3',
  '.ogg',
  '.png',
  '.webp',
  '.wav',
]);

export const DEFAULT_PERFORMANCE_BUDGETS = Object.freeze({
  maxEstimatedFirstLoadMs: 3_500,
  maxFirstLoadPayloadBytes: 2 * MIB,
  maxFirstLoadRequestCount: 12,
  maxLargestAtlasPageBytes: 512 * KIB,
  maxLargestFirstLoadFileBytes: Math.round(1.6 * MIB),
  maxNormalZoneVisualPackBytes: 512 * KIB,
  maxSourceMapBytes: 12 * MIB,
  maxTotalDistBytes: 16 * MIB,
  maxTotalRuntimeArtContentBytes: 8 * MIB,
  loadTime: Object.freeze({
    browserBootMs: 500,
    roundTripMs: 150,
    throughputKibPerSecond: 200,
  }),
});

export function createPerformanceBudgetReport(
  distDir = DEFAULT_DIST_DIR,
  budgets = DEFAULT_PERFORMANCE_BUDGETS,
  rootDir = DEFAULT_ROOT_DIR,
) {
  if (!existsSync(distDir)) {
    throw new Error(
      `Production output directory not found: ${distDir}. Run npm run build first.`,
    );
  }

  const files = collectFiles(distDir).map((absolutePath) => {
    const relativePath = normalizePath(relative(distDir, absolutePath));
    const bytes = statSync(absolutePath).size;
    const isSourceMap = relativePath.endsWith('.map');
    const isRuntime = !isSourceMap;

    return {
      absolutePath,
      bytes,
      compressedTransferBytes: isRuntime
        ? estimateTransferBytes(absolutePath, relativePath, bytes)
        : 0,
      isRuntime,
      isRuntimeAsset: isRuntime && relativePath.startsWith('assets/'),
      isRuntimeArtContent:
        isRuntime &&
        relativePath.startsWith('assets/') &&
        ART_CONTENT_EXTENSIONS.has(extname(relativePath)),
      isSourceMap,
      relativePath,
    };
  });

  if (files.length === 0) {
    throw new Error(`Production output directory is empty: ${distDir}`);
  }

  const runtimeFiles = files.filter((file) => file.isRuntime);
  if (runtimeFiles.length === 0) {
    throw new Error(`Production output has no runtime files: ${distDir}`);
  }

  const metadata = collectPackMetadata(rootDir);
  const firstLoadFiles = classifyFirstLoadFiles({
    distDir,
    files: runtimeFiles,
    startupSourcePaths: metadata.startupSourcePaths,
  });
  const lazyLoadedFiles = runtimeFiles.filter(
    (file) => !firstLoadFiles.includes(file),
  );
  const largestFirstLoadFile = maxByBytes(firstLoadFiles);
  const firstLoadPayloadBytes = sum(firstLoadFiles, 'bytes');
  const firstLoadCompressedTransferBytes = sum(
    firstLoadFiles,
    'compressedTransferBytes',
  );
  const estimatedFirstLoadMs = estimateInitialLoadMs({
    compressedTransferBytes: firstLoadCompressedTransferBytes,
    loadTimeBudget: budgets.loadTime,
    runtimeRequestCount: firstLoadFiles.length,
  });
  const sourceMapBytes = sum(
    files.filter((file) => file.isSourceMap),
    'bytes',
  );
  const totalDistBytes = sum(files, 'bytes');
  const totalRuntimeArtContentBytes = sum(
    metadata.themePackTotals,
    'totalBytes',
  );
  const largestAtlasPage = maxByBytes(metadata.atlasPacks, 'pageBytes');

  const checks = [
    createCheck(
      'first-load payload',
      firstLoadPayloadBytes,
      budgets.maxFirstLoadPayloadBytes,
      'bytes',
    ),
    createCheck(
      'largest first-load file',
      largestFirstLoadFile.bytes,
      budgets.maxLargestFirstLoadFileBytes,
      'bytes',
      largestFirstLoadFile.relativePath,
    ),
    createCheck(
      'first-load request count',
      firstLoadFiles.length,
      budgets.maxFirstLoadRequestCount,
      'count',
    ),
    createCheck(
      'estimated first load',
      estimatedFirstLoadMs,
      budgets.maxEstimatedFirstLoadMs,
      'ms',
    ),
    createCheck(
      'source maps',
      sourceMapBytes,
      budgets.maxSourceMapBytes,
      'bytes',
    ),
    createCheck(
      'total dist output',
      totalDistBytes,
      budgets.maxTotalDistBytes,
      'bytes',
    ),
    createCheck(
      'total runtime art/content',
      totalRuntimeArtContentBytes,
      budgets.maxTotalRuntimeArtContentBytes,
      'bytes',
    ),
    createCheck(
      'largest atlas page',
      largestAtlasPage.pageBytes,
      budgets.maxLargestAtlasPageBytes,
      'bytes',
      largestAtlasPage.groupId,
    ),
    ...metadata.themePackTotals
      .filter((pack) => pack.loadPhase !== 'startup' && !pack.optional)
      .map((pack) =>
        createCheck(
          `zone/theme pack ${pack.packId}`,
          pack.totalBytes,
          budgets.maxNormalZoneVisualPackBytes,
          'bytes',
          `${pack.budgetGroup}/${pack.loadPhase}`,
        ),
      ),
  ];

  return {
    budgets,
    checks,
    distDir,
    files,
    metrics: {
      atlasPacks: metadata.atlasPacks,
      estimatedFirstLoadMs,
      firstLoadCompressedTransferBytes,
      firstLoadFiles: firstLoadFiles.map(toPublicFile),
      firstLoadPayloadBytes,
      firstLoadRequestCount: firstLoadFiles.length,
      largestAtlasPage,
      largestFirstLoadFile: toPublicFile(largestFirstLoadFile),
      lazyLoadedBytes: sum(lazyLoadedFiles, 'bytes'),
      lazyLoadedFiles: lazyLoadedFiles.map(toPublicFile),
      lazyLoadedRequestCount: lazyLoadedFiles.length,
      runtimeArtContentBytes: sum(
        runtimeFiles.filter((file) => file.isRuntimeArtContent),
        'bytes',
      ),
      runtimeOutputBytes: sum(runtimeFiles, 'bytes'),
      runtimeRequestCount: runtimeFiles.length,
      sourceMapBytes,
      themePackTotals: metadata.themePackTotals,
      totalDistBytes,
      totalRuntimeArtContentBytes,
      zonePackTotals: metadata.zonePackTotals,
    },
  };
}

export function formatPerformanceBudgetReport(report) {
  const lines = [
    'Performance budget report',
    `dist: ${report.distDir}`,
    '',
    'First-load metrics:',
    `- first-load payload: ${formatBytes(
      report.metrics.firstLoadPayloadBytes,
    )}`,
    `- largest first-load file: ${formatBytes(
      report.metrics.largestFirstLoadFile.bytes,
    )} (${report.metrics.largestFirstLoadFile.relativePath})`,
    `- compressed first-load transfer estimate: ${formatBytes(
      report.metrics.firstLoadCompressedTransferBytes,
    )}`,
    `- first-load requests: ${report.metrics.firstLoadRequestCount}`,
    `- estimated first load: ${formatMilliseconds(
      report.metrics.estimatedFirstLoadMs,
    )}`,
    '',
    'Runtime output:',
    `- runtime output: ${formatBytes(report.metrics.runtimeOutputBytes)}`,
    `- runtime art/content emitted by dist: ${formatBytes(
      report.metrics.runtimeArtContentBytes,
    )}`,
    `- lazy-loaded files: ${formatBytes(
      report.metrics.lazyLoadedBytes,
    )} across ${report.metrics.lazyLoadedRequestCount} files`,
    `- source maps: ${formatBytes(report.metrics.sourceMapBytes)}`,
    `- total dist output: ${formatBytes(report.metrics.totalDistBytes)}`,
    '',
    'Lazy-loaded files:',
    ...formatFileList(report.metrics.lazyLoadedFiles),
    '',
    'Theme pack totals:',
    ...report.metrics.themePackTotals.map(formatPackTotal),
    '',
    'Atlas pages:',
    ...report.metrics.atlasPacks.map(formatAtlasPack),
    '',
    'Checks:',
    ...report.checks.map(formatCheck),
  ];

  const failedChecks = report.checks.filter((check) => !check.passed);
  if (failedChecks.length > 0) {
    lines.push(
      '',
      `Failed ${failedChecks.length} performance budget check(s). See docs/performance-budgets.md.`,
    );
  }

  return lines.join('\n');
}

export function parseArgs(args) {
  const options = {
    distDir: DEFAULT_DIST_DIR,
    help: false,
    json: false,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }

    if (arg === '--json') {
      options.json = true;
      continue;
    }

    if (arg === '--dist') {
      const nextArg = args[index + 1];
      if (!nextArg) {
        throw new Error('Missing value for --dist.');
      }
      options.distDir = nextArg;
      index += 1;
      continue;
    }

    if (arg.startsWith('--dist=')) {
      options.distDir = arg.slice('--dist='.length);
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return options;
}

function collectPackMetadata(rootDir) {
  const assetManifest = readJsonIfExists(
    join(rootDir, DEFAULT_ASSET_MANIFEST_PATH),
    { assets: [] },
  );
  const atlasGroups = readJsonIfExists(
    join(rootDir, DEFAULT_ATLAS_GROUPS_PATH),
    { groups: [] },
  );
  const runtimePacks = readJsonIfExists(
    join(rootDir, DEFAULT_RUNTIME_PACKS_PATH),
    { packs: [] },
  );
  const assetFilesById = new Map(
    (assetManifest.assets ?? []).map((asset) => [asset.id, asset.file]),
  );
  const atlasGroupsById = new Map(
    (atlasGroups.groups ?? []).map((group) => [group.id, group]),
  );
  const atlasPacks = (atlasGroups.groups ?? []).map((group) =>
    createAtlasPackSummary(rootDir, group),
  );
  const atlasPackByAtlasId = new Map(
    atlasPacks.map((pack) => [pack.groupId, pack]),
  );
  const startupSourcePaths = [];
  const themePackTotals = (runtimePacks.packs ?? []).map((pack) => {
    const directSourcePaths = (pack.spriteIds ?? [])
      .filter((spriteId) => !isSpriteCoveredByPackAtlas(spriteId, pack, atlasGroupsById))
      .map((spriteId) => assetFilesById.get(spriteId))
      .filter((file) => typeof file === 'string');
    const directBytes = sumSourceFiles(rootDir, directSourcePaths);
    const atlasBytes = (pack.atlasIds ?? [])
      .map((atlasId) => atlasPackByAtlasId.get(atlasId)?.totalBytes ?? 0)
      .reduce((total, bytes) => total + bytes, 0);
    const totalBytes = directBytes + atlasBytes;
    const summary = {
      atlasBytes,
      atlasIds: pack.atlasIds ?? [],
      budgetGroup: pack.budgetGroup,
      directBytes,
      loadPhase: pack.loadPhase,
      optional: pack.optional === true,
      packId: pack.id,
      spriteIds: pack.spriteIds ?? [],
      totalBytes,
      zoneIds: pack.zoneIds ?? [],
      zoneKinds: pack.zoneKinds ?? [],
    };

    if (pack.loadPhase === 'startup') {
      startupSourcePaths.push(...directSourcePaths);
      for (const atlasId of pack.atlasIds ?? []) {
        const atlasGroup = atlasGroupsById.get(atlasId);
        if (atlasGroup?.output?.image) {
          startupSourcePaths.push(atlasGroup.output.image);
        }
        if (atlasGroup?.output?.metadata) {
          startupSourcePaths.push(atlasGroup.output.metadata);
        }
      }
    }

    return summary;
  });

  return {
    atlasPacks,
    startupSourcePaths,
    themePackTotals,
    zonePackTotals: createZonePackTotals(themePackTotals),
  };
}

function createAtlasPackSummary(rootDir, group) {
  const image = normalizePath(group.output?.image ?? '');
  const metadata = normalizePath(group.output?.metadata ?? '');
  const metadataJson = readJsonIfExists(join(rootDir, metadata), {});
  const pageBytes = getFileBytes(rootDir, image);
  const metadataBytes = getFileBytes(rootDir, metadata);

  return {
    budgetGroup: group.runtime?.budgetGroup ?? 'unassigned',
    frameCount: Object.keys(metadataJson.frames ?? {}).length,
    groupId: group.id,
    image,
    loadPhase: group.runtime?.loadPhase ?? 'unassigned',
    metadata,
    metadataBytes,
    optional: group.runtime?.optional === true,
    packId: group.runtime?.packId ?? group.id,
    pageBytes,
    pageSize: metadataJson.meta?.size ?? null,
    totalBytes: pageBytes + metadataBytes,
    zoneIds: group.runtime?.zoneIds ?? [],
    zoneKinds: group.runtime?.zoneKinds ?? [],
  };
}

function classifyFirstLoadFiles({
  distDir,
  files,
  startupSourcePaths,
}) {
  const firstLoadPaths = new Set();
  const htmlFiles = files.filter((file) => file.relativePath.endsWith('.html'));

  for (const file of htmlFiles) {
    firstLoadPaths.add(file.relativePath);
    for (const reference of collectHtmlReferences(file.absolutePath)) {
      firstLoadPaths.add(reference);
    }
  }

  for (const file of files) {
    if (
      startupSourcePaths.some((sourcePath) =>
        distFileMatchesSource(file.relativePath, sourcePath),
      )
    ) {
      firstLoadPaths.add(file.relativePath);
    }
  }

  const filesByRelativePath = new Map(
    files.map((file) => [file.relativePath, file]),
  );
  const filesByAbsolutePath = new Map(
    files.map((file) => [
      normalizePath(join(distDir, file.relativePath)),
      file,
    ]),
  );
  const orderedFirstLoadFiles = [];

  for (const firstLoadPath of firstLoadPaths) {
    const file =
      filesByRelativePath.get(firstLoadPath) ??
      filesByAbsolutePath.get(firstLoadPath);

    if (file && !orderedFirstLoadFiles.includes(file)) {
      orderedFirstLoadFiles.push(file);
    }
  }

  return orderedFirstLoadFiles;
}

function collectHtmlReferences(absolutePath) {
  const html = readFileSync(absolutePath, 'utf8');
  const references = [];
  const referencePattern = /\b(?:src|href)="([^"]+)"/g;
  let match = referencePattern.exec(html);

  while (match) {
    references.push(normalizePath(match[1]).replace(/^\//, ''));
    match = referencePattern.exec(html);
  }

  return references;
}

function distFileMatchesSource(relativePath, sourcePath) {
  const sourceBase = stripExtension(basename(sourcePath));
  const distBase = stripExtension(basename(relativePath));

  return distBase === sourceBase || distBase.startsWith(`${sourceBase}-`);
}

function isSpriteCoveredByPackAtlas(spriteId, pack, atlasGroupsById) {
  return (pack.atlasIds ?? []).some((atlasId) =>
    (atlasGroupsById.get(atlasId)?.members ?? []).some(
      (member) => member.assetId === spriteId,
    ),
  );
}

function createZonePackTotals(themePackTotals) {
  const totalsByZone = new Map();

  for (const pack of themePackTotals) {
    const zoneKeys = [
      ...pack.zoneIds.map((zoneId) => `zone:${zoneId}`),
      ...pack.zoneKinds.map((zoneKind) => `kind:${zoneKind}`),
    ];

    for (const zoneKey of zoneKeys.length > 0 ? zoneKeys : ['unassigned']) {
      const existing = totalsByZone.get(zoneKey) ?? {
        packIds: [],
        totalBytes: 0,
        zoneKey,
      };
      existing.packIds.push(pack.packId);
      existing.totalBytes += pack.totalBytes;
      totalsByZone.set(zoneKey, existing);
    }
  }

  return [...totalsByZone.values()].sort((left, right) =>
    left.zoneKey.localeCompare(right.zoneKey),
  );
}

function collectFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const entryPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectFiles(entryPath));
      continue;
    }

    if (entry.isFile()) {
      files.push(entryPath);
    }
  }

  return files.sort((left, right) => left.localeCompare(right));
}

function normalizePath(path) {
  return path.split(sep).join('/');
}

function readJsonIfExists(path, fallback) {
  if (!existsSync(path)) {
    return fallback;
  }

  return JSON.parse(readFileSync(path, 'utf8'));
}

function getFileBytes(rootDir, path) {
  const absolutePath = join(rootDir, path);

  return existsSync(absolutePath) ? statSync(absolutePath).size : 0;
}

function sumSourceFiles(rootDir, paths) {
  return paths.reduce((total, path) => total + getFileBytes(rootDir, path), 0);
}

function estimateTransferBytes(absolutePath, relativePath, bytes) {
  if (!COMPRESSIBLE_EXTENSIONS.has(extname(relativePath))) {
    return bytes;
  }

  return gzipSync(readFileSync(absolutePath)).length;
}

function estimateInitialLoadMs({
  compressedTransferBytes,
  loadTimeBudget,
  runtimeRequestCount,
}) {
  const throughputBytesPerMs =
    (loadTimeBudget.throughputKibPerSecond * KIB) / 1_000;
  const transferMs = compressedTransferBytes / throughputBytesPerMs;
  const requestMs = runtimeRequestCount * loadTimeBudget.roundTripMs;

  return Math.ceil(loadTimeBudget.browserBootMs + requestMs + transferMs);
}

function createCheck(name, actual, budget, unit, detail = '') {
  return {
    actual,
    budget,
    detail,
    name,
    passed: actual <= budget,
    unit,
  };
}

function formatCheck(check) {
  const status = check.passed ? 'PASS' : 'FAIL';
  const detail = check.detail ? ` (${check.detail})` : '';

  return `- ${status} ${check.name}: ${formatValue(
    check.actual,
    check.unit,
  )} <= ${formatValue(check.budget, check.unit)}${detail}`;
}

function formatFileList(files) {
  if (files.length === 0) {
    return ['- none'];
  }

  return files.map(
    (file) => `- ${file.relativePath}: ${formatBytes(file.bytes)}`,
  );
}

function formatPackTotal(pack) {
  const zones = [...pack.zoneKinds, ...pack.zoneIds].join(', ') || 'unassigned';

  return `- ${pack.packId}: ${formatBytes(pack.totalBytes)} (${pack.budgetGroup}/${pack.loadPhase}; ${zones})`;
}

function formatAtlasPack(pack) {
  const size = pack.pageSize
    ? `${pack.pageSize.w ?? pack.pageSize.width} x ${
        pack.pageSize.h ?? pack.pageSize.height
      }`
    : 'unknown size';

  return `- ${pack.groupId}: ${formatBytes(pack.pageBytes)} page, ${formatBytes(pack.totalBytes)} total (${size}; ${pack.frameCount} frames; ${pack.budgetGroup}/${pack.loadPhase})`;
}

function formatValue(value, unit) {
  if (unit === 'bytes') {
    return formatBytes(value);
  }

  if (unit === 'ms') {
    return formatMilliseconds(value);
  }

  return `${value}`;
}

function formatBytes(bytes) {
  if (bytes >= MIB) {
    return `${(bytes / MIB).toFixed(2)} MiB`;
  }

  if (bytes >= KIB) {
    return `${(bytes / KIB).toFixed(1)} KiB`;
  }

  return `${bytes} B`;
}

function formatMilliseconds(milliseconds) {
  if (milliseconds >= 1_000) {
    return `${(milliseconds / 1_000).toFixed(2)} s`;
  }

  return `${milliseconds} ms`;
}

function maxByBytes(files, key = 'bytes') {
  if (files.length === 0) {
    return {
      bytes: 0,
      pageBytes: 0,
      relativePath: 'none',
    };
  }

  return files.reduce((largest, file) =>
    file[key] > largest[key] ? file : largest,
  );
}

function stripExtension(path) {
  const extension = extname(path);

  return extension ? path.slice(0, -extension.length) : path;
}

function sum(files, key) {
  return files.reduce((total, file) => total + file[key], 0);
}

function toPublicFile(file) {
  return {
    bytes: file.bytes,
    compressedTransferBytes: file.compressedTransferBytes,
    relativePath: file.relativePath,
  };
}

function printHelp() {
  console.log(`Usage: node scripts/check-performance-budgets.mjs [--dist dist] [--json]

Checks production build output and visual pack metadata against the project
performance budgets. Run npm run build before checking an existing dist
directory, or use npm run performance:budgets to build and check in one step.`);
}

function main() {
  try {
    const options = parseArgs(process.argv.slice(2));

    if (options.help) {
      printHelp();
      return;
    }

    const report = createPerformanceBudgetReport(options.distDir);
    if (options.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(formatPerformanceBudgetReport(report));
    }

    if (report.checks.some((check) => !check.passed)) {
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
