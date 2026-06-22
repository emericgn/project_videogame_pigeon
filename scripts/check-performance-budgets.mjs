#!/usr/bin/env node
/* global console, process */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const KIB = 1024;
const MIB = KIB * KIB;
const DEFAULT_DIST_DIR = 'dist';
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

export const DEFAULT_PERFORMANCE_BUDGETS = Object.freeze({
  maxLargestRuntimeFileBytes: Math.round(1.6 * MIB),
  maxRuntimeAssetBytes: 2 * MIB,
  maxRuntimePayloadBytes: 2 * MIB,
  maxRuntimeRequestCount: 12,
  maxSourceMapBytes: 12 * MIB,
  maxTotalDistBytes: 14 * MIB,
  loadTime: Object.freeze({
    browserBootMs: 500,
    maxEstimatedInitialLoadMs: 3_500,
    roundTripMs: 150,
    throughputKibPerSecond: 200,
  }),
});

export function createPerformanceBudgetReport(
  distDir = DEFAULT_DIST_DIR,
  budgets = DEFAULT_PERFORMANCE_BUDGETS,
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

  const largestRuntimeFile = runtimeFiles.reduce((largest, file) =>
    file.bytes > largest.bytes ? file : largest,
  );
  const runtimePayloadBytes = sum(runtimeFiles, 'bytes');
  const runtimeAssetBytes = sum(
    runtimeFiles.filter((file) => file.isRuntimeAsset),
    'bytes',
  );
  const sourceMapBytes = sum(
    files.filter((file) => file.isSourceMap),
    'bytes',
  );
  const totalDistBytes = sum(files, 'bytes');
  const compressedTransferBytes = sum(runtimeFiles, 'compressedTransferBytes');
  const estimatedInitialLoadMs = estimateInitialLoadMs({
    compressedTransferBytes,
    loadTimeBudget: budgets.loadTime,
    runtimeRequestCount: runtimeFiles.length,
  });

  const checks = [
    createCheck(
      'runtime payload',
      runtimePayloadBytes,
      budgets.maxRuntimePayloadBytes,
      'bytes',
    ),
    createCheck(
      'runtime assets',
      runtimeAssetBytes,
      budgets.maxRuntimeAssetBytes,
      'bytes',
    ),
    createCheck(
      'largest runtime file',
      largestRuntimeFile.bytes,
      budgets.maxLargestRuntimeFileBytes,
      'bytes',
      largestRuntimeFile.relativePath,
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
      'runtime request count',
      runtimeFiles.length,
      budgets.maxRuntimeRequestCount,
      'count',
    ),
    createCheck(
      'estimated initial load',
      estimatedInitialLoadMs,
      budgets.loadTime.maxEstimatedInitialLoadMs,
      'ms',
    ),
  ];

  return {
    budgets,
    checks,
    distDir,
    files,
    metrics: {
      compressedTransferBytes,
      estimatedInitialLoadMs,
      largestRuntimeFile: {
        bytes: largestRuntimeFile.bytes,
        relativePath: largestRuntimeFile.relativePath,
      },
      runtimeAssetBytes,
      runtimePayloadBytes,
      runtimeRequestCount: runtimeFiles.length,
      sourceMapBytes,
      totalDistBytes,
    },
  };
}

export function formatPerformanceBudgetReport(report) {
  const lines = [
    'Performance budget report',
    `dist: ${report.distDir}`,
    '',
    'Metrics:',
    `- runtime payload: ${formatBytes(report.metrics.runtimePayloadBytes)}`,
    `- runtime assets: ${formatBytes(report.metrics.runtimeAssetBytes)}`,
    `- largest runtime file: ${formatBytes(
      report.metrics.largestRuntimeFile.bytes,
    )} (${report.metrics.largestRuntimeFile.relativePath})`,
    `- source maps: ${formatBytes(report.metrics.sourceMapBytes)}`,
    `- total dist output: ${formatBytes(report.metrics.totalDistBytes)}`,
    `- compressed transfer estimate: ${formatBytes(
      report.metrics.compressedTransferBytes,
    )}`,
    `- runtime requests: ${report.metrics.runtimeRequestCount}`,
    `- estimated initial load: ${formatMilliseconds(
      report.metrics.estimatedInitialLoadMs,
    )}`,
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

function sum(files, key) {
  return files.reduce((total, file) => total + file[key], 0);
}

function printHelp() {
  console.log(`Usage: node scripts/check-performance-budgets.mjs [--dist dist] [--json]

Checks production build output against the project performance budgets.
Run npm run build before checking an existing dist directory, or use
npm run performance:budgets to build and check in one step.`);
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
