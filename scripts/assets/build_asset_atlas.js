#!/usr/bin/env node
/* global console, process */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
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

const DEFAULT_PACKAGE_PATH = 'package.json';
const DEFAULT_PROCESSED_DIR = 'assets/processed';
const DEFAULT_ATLAS_DIR = 'assets/atlases';
const DEFAULT_MANIFEST_PATH = 'assets/licenses/asset_manifest.json';
const TODO_FILE_NAME = 'ATLAS_BUILD_TODO.md';
const ATLAS_SOURCE_EXTENSION = '.png';
const KNOWN_ATLAS_PACKER_PACKAGES = Object.freeze([
  'free-tex-packer-core',
  'maxrects-packer',
  'sharp',
  'spritesmith',
  'texturepacker',
]);
const ATLAS_SCRIPT_PATTERN =
  /\b(?:atlas|texture[-_ ]?pack|sprite[-_ ]?pack)\b/i;

export function createAssetAtlasReport({
  atlasDir = DEFAULT_ATLAS_DIR,
  dryRun = false,
  manifestPath = DEFAULT_MANIFEST_PATH,
  packagePath = DEFAULT_PACKAGE_PATH,
  processedDir = DEFAULT_PROCESSED_DIR,
} = {}) {
  assertSafeAtlasDir({ atlasDir, processedDir });

  const actions = [];
  const warnings = [];
  const errors = [];
  const packageState = readPackageJson(packagePath);
  warnings.push(...packageState.warnings);
  errors.push(...packageState.errors);

  const stack = detectProjectStack(packageState.packageJson);
  const manifestState = readManifest(manifestPath);
  warnings.push(...manifestState.warnings);
  errors.push(...manifestState.errors);

  const processedState = readProcessedFiles(processedDir);
  warnings.push(...processedState.warnings);

  const candidateState = findAtlasCandidates({
    entries: manifestState.entries,
    processedFiles: processedState.files,
  });
  const pipeline = detectAtlasPipeline(packageState.packageJson);
  const shouldWriteTodo = !stack.engine || !pipeline.implemented;
  const todoPath = join(atlasDir, TODO_FILE_NAME);
  const todoContent = createTodoContent({
    candidateState,
    manifestPath,
    pipeline,
    stack,
  });

  if (dryRun) {
    actions.push(`Dry run: would ensure atlas directory exists at ${atlasDir}.`);
  } else {
    mkdirSync(atlasDir, { recursive: true });
    actions.push(`Ensured atlas directory exists at ${atlasDir}.`);
  }

  if (shouldWriteTodo) {
    const todoAction = writeTodoArtifact({
      content: todoContent,
      dryRun,
      path: todoPath,
    });
    actions.push(todoAction);
  } else {
    actions.push(
      'Detected an implemented atlas pipeline; no placeholder TODO was needed.',
    );
  }

  return {
    actions,
    atlasDir,
    candidateState,
    dryRun,
    errors,
    manifestPath,
    packagePath,
    pipeline,
    processedDir,
    processedFileCount: processedState.files.length,
    stack,
    todoPath,
    warnings,
  };
}

export function formatAssetAtlasReport(report) {
  return [
    'Asset atlas build report',
    `package: ${report.packagePath}`,
    `processed dir: ${report.processedDir}`,
    `atlas dir: ${report.atlasDir}`,
    `manifest: ${report.manifestPath}`,
    `runtime engine: ${formatDetection(report.stack.engine, 'unknown')}`,
    `build tool: ${formatDetection(report.stack.buildTool, 'unknown')}`,
    `atlas pipeline: ${report.pipeline.status}`,
    `processed files scanned: ${report.processedFileCount}`,
    `approved PNG atlas candidates: ${report.candidateState.candidates.length}`,
    `skipped processed files: ${report.candidateState.skipped.length}`,
    '',
    'How atlases will be built:',
    '1. Read only project-approved PNG runtime assets from assets/processed.',
    '2. Group entries by visual theme, zone, scene, or player slice.',
    '3. Pack mobile-safe pages under assets/atlases/<theme-id>/ with padding.',
    '4. Emit stable Phaser atlas JSON frame keys beside each atlas image.',
    '5. Update asset_manifest.json with atlas_paths and sha256 hashes.',
    '6. Load generated atlases through Phaser this.load.atlas in Vite-served runtime code.',
    '',
    'Current atlas status:',
    ...formatPipelineMessages(report.pipeline.messages),
    '',
    'Actions:',
    ...formatMessages(report.actions),
    '',
    'Safety:',
    '- assets/processed is read-only input for this command.',
    '- No processed files are written, renamed, deleted, or optimized.',
    '- Atlas PNG/JSON generation is not implemented in this placeholder.',
    '',
    'Candidate assets:',
    ...formatCandidates(report.candidateState.candidates),
    '',
    'Skipped assets:',
    ...formatSkipped(report.candidateState.skipped),
    '',
    'Warnings:',
    ...formatMessages(report.warnings),
    '',
    'Errors:',
    ...formatMessages(report.errors),
  ].join('\n');
}

export function parseArgs(args) {
  const options = {
    atlasDir: DEFAULT_ATLAS_DIR,
    dryRun: false,
    help: false,
    manifestPath: DEFAULT_MANIFEST_PATH,
    packagePath: DEFAULT_PACKAGE_PATH,
    processedDir: DEFAULT_PROCESSED_DIR,
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === '--help' || arg === '-h') {
      options.help = true;
      continue;
    }

    if (arg === '--dry-run') {
      options.dryRun = true;
      continue;
    }

    if (arg === '--atlas-dir') {
      options.atlasDir = readOptionValue(args, index, '--atlas-dir');
      index += 1;
      continue;
    }

    if (arg.startsWith('--atlas-dir=')) {
      options.atlasDir = arg.slice('--atlas-dir='.length);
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

    if (arg === '--manifest') {
      options.manifestPath = readOptionValue(args, index, '--manifest');
      index += 1;
      continue;
    }

    if (arg.startsWith('--manifest=')) {
      options.manifestPath = arg.slice('--manifest='.length);
      continue;
    }

    if (arg === '--package') {
      options.packagePath = readOptionValue(args, index, '--package');
      index += 1;
      continue;
    }

    if (arg.startsWith('--package=')) {
      options.packagePath = arg.slice('--package='.length);
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return options;
}

function assertSafeAtlasDir({ atlasDir, processedDir }) {
  const resolvedAtlasDir = resolve(atlasDir);
  const resolvedProcessedDir = resolve(processedDir);
  const relativeToProcessed = relative(resolvedProcessedDir, resolvedAtlasDir);
  const insideProcessed =
    relativeToProcessed === '' ||
    (!relativeToProcessed.startsWith('..') &&
      !isAbsolute(relativeToProcessed));

  if (insideProcessed) {
    throw new Error(
      `Refusing to write atlas output inside processed assets: ${atlasDir}`,
    );
  }
}

function readPackageJson(packagePath) {
  if (!existsSync(packagePath)) {
    return {
      errors: [],
      packageJson: undefined,
      warnings: [`package.json not found at ${packagePath}.`],
    };
  }

  try {
    const packageJson = JSON.parse(readFileSync(packagePath, 'utf8'));

    if (!isObject(packageJson)) {
      return {
        errors: [`package.json must contain a JSON object: ${packagePath}.`],
        packageJson: undefined,
        warnings: [],
      };
    }

    return {
      errors: [],
      packageJson,
      warnings: [],
    };
  } catch (error) {
    return {
      errors: [
        `package.json is not readable JSON: ${packagePath}. ${formatError(error)}`,
      ],
      packageJson: undefined,
      warnings: [],
    };
  }
}

function detectProjectStack(packageJson) {
  const packageVersions = collectPackageVersions(packageJson);
  const scripts = isObject(packageJson?.scripts) ? packageJson.scripts : {};
  const hasPhaser = packageVersions.has('phaser');
  const hasVite =
    packageVersions.has('vite') ||
    Object.values(scripts).some((script) => String(script).includes('vite'));

  return {
    buildTool: hasVite
      ? {
          detail: readPackageDetail(packageVersions, 'vite', scripts),
          name: 'Vite',
        }
      : undefined,
    engine: hasPhaser
      ? {
          detail: readPackageDetail(packageVersions, 'phaser', scripts),
          name: 'Phaser',
        }
      : undefined,
  };
}

function detectAtlasPipeline(packageJson) {
  const packageVersions = collectPackageVersions(packageJson);
  const scripts = isObject(packageJson?.scripts) ? packageJson.scripts : {};
  const packerPackages = KNOWN_ATLAS_PACKER_PACKAGES.filter((packageName) =>
    packageVersions.has(packageName),
  );
  const atlasScripts = Object.entries(scripts)
    .filter(([name, command]) => ATLAS_SCRIPT_PATTERN.test(`${name} ${command}`))
    .map(([name, command]) => `${name}: ${command}`);
  const messages = [];

  if (packerPackages.length > 0) {
    messages.push(
      `Found possible atlas-packing package(s): ${packerPackages.join(', ')}.`,
    );
  } else {
    messages.push('No reviewed atlas-packing dependency is declared.');
  }

  if (atlasScripts.length > 0) {
    messages.push(`Found possible atlas script(s): ${atlasScripts.join('; ')}.`);
  } else {
    messages.push('No package script appears to run atlas packing.');
  }

  messages.push(
    'This command is planning-only: built-in Node.js APIs do not pack image pixels into atlas pages.',
  );

  return {
    implemented: false,
    messages,
    status: 'not implemented; placeholder TODO artifact required',
  };
}

function readProcessedFiles(processedDir) {
  if (!existsSync(processedDir)) {
    return {
      files: [],
      warnings: [`Processed asset directory not found: ${processedDir}.`],
    };
  }

  return {
    files: collectFiles(processedDir).map((absolutePath) =>
      normalizePath(relative(process.cwd(), absolutePath)),
    ),
    warnings: [],
  };
}

function readManifest(manifestPath) {
  if (!existsSync(manifestPath)) {
    return {
      entries: [],
      errors: [],
      warnings: [`Asset manifest not found: ${manifestPath}.`],
    };
  }

  try {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));

    if (!isObject(manifest)) {
      return {
        entries: [],
        errors: [`Asset manifest must be a JSON object: ${manifestPath}.`],
        warnings: [],
      };
    }

    if (Array.isArray(manifest.assets)) {
      return {
        entries: manifest.assets.filter(isObject),
        errors: [],
        warnings: [],
      };
    }

    if (isObject(manifest.assets)) {
      return {
        entries: Object.entries(manifest.assets).map(([id, entry]) =>
          isObject(entry) ? { id, ...entry } : { id },
        ),
        errors: [],
        warnings: [],
      };
    }

    return {
      entries: [],
      errors: [
        `Asset manifest must contain an assets array or object: ${manifestPath}.`,
      ],
      warnings: [],
    };
  } catch (error) {
    return {
      entries: [],
      errors: [
        `Asset manifest is not readable JSON: ${manifestPath}. ${formatError(error)}`,
      ],
      warnings: [],
    };
  }
}

function findAtlasCandidates({ entries, processedFiles }) {
  const entryByProcessedPath = new Map();
  const candidates = [];
  const skipped = [];

  for (const entry of entries) {
    for (const processedPath of readProcessedPaths(entry)) {
      entryByProcessedPath.set(processedPath, entry);
    }
  }

  for (const processedPath of processedFiles) {
    if (extname(processedPath).toLowerCase() !== ATLAS_SOURCE_EXTENSION) {
      skipped.push({
        path: processedPath,
        reason: 'not a PNG atlas source',
      });
      continue;
    }

    const entry = entryByProcessedPath.get(processedPath);
    if (!entry) {
      skipped.push({
        path: processedPath,
        reason: 'missing manifest entry',
      });
      continue;
    }

    if (!isApprovedAtlasInput(entry)) {
      skipped.push({
        path: processedPath,
        reason: 'manifest entry is not approved for atlas packing',
      });
      continue;
    }

    candidates.push({
      id: readStringField(entry, ['id']) || processedPath,
      kind: readStringField(entry, ['kind']) || 'custom',
      path: processedPath,
    });
  }

  return { candidates, skipped };
}

function isApprovedAtlasInput(entry) {
  const sourceType = readStringField(entry, ['source_type', 'sourceType']);

  return (
    isApprovedForRuntime(entry) &&
    sourceType.length > 0 &&
    sourceType !== 'placeholder' &&
    sourceType !== 'unknown'
  );
}

function isApprovedForRuntime(entry) {
  return (
    entry.approved_for_commercial_use === true ||
    entry.approved_for_project_use === true
  );
}

function createTodoContent({ candidateState, manifestPath, pipeline, stack }) {
  const engineLine = stack.engine
    ? `${stack.engine.name} (${stack.engine.detail})`
    : 'unknown; confirm Phaser loader target before packing';
  const buildToolLine = stack.buildTool
    ? `${stack.buildTool.name} (${stack.buildTool.detail})`
    : 'unknown; confirm Vite/static asset serving before packing';

  return `# Atlas Build TODO

Generated by \`node scripts/assets/build_asset_atlas.js\` because atlas packing
is not implemented or the runtime target is not fully known.

## Current Detection

- Runtime engine: ${engineLine}
- Build tool: ${buildToolLine}
- Atlas pipeline: ${pipeline.status}
- Manifest: ${manifestPath}
- Approved PNG atlas candidates: ${candidateState.candidates.length}

## Planned Build Behavior

1. Validate \`assets/licenses/asset_manifest.json\`.
2. Read only project-approved PNG files from \`assets/processed\`.
3. Group frames by visual theme, zone, scene, or player slice.
4. Pack mobile-safe atlas pages under \`assets/atlases/<theme-id>/\`.
5. Emit Phaser-compatible JSON metadata with stable frame keys.
6. Record atlas image and metadata paths plus sha256 hashes in the manifest.
7. Load atlases from Vite-served same-origin runtime paths with \`this.load.atlas\`.

## Implementation Tasks

- Choose and review a deterministic atlas-packing implementation.
- Define grouping metadata for theme, zone, scene, and player atlases.
- Preserve source-to-processed-to-atlas manifest traceability.
- Add validation for atlas page size, padding, duplicate frame keys, and hashes.
- Add a browser smoke check before gameplay depends on generated atlases.

## Safety Notes

- Do not write, optimize, rename, or delete files in \`assets/processed\`.
- Do not pack placeholder, unapproved, or unclear-license assets into runtime atlases.
- Keep atlas pages at or below the mobile-safe size accepted by the asset pipeline.
`;
}

function writeTodoArtifact({ content, dryRun, path }) {
  if (dryRun) {
    if (!existsSync(path)) {
      return `Dry run: would create atlas TODO artifact at ${path}.`;
    }

    const currentContent = readFileSync(path, 'utf8');
    if (currentContent === content) {
      return `Dry run: atlas TODO artifact already matches ${path}.`;
    }

    return `Dry run: would update atlas TODO artifact at ${path}.`;
  }

  if (existsSync(path) && readFileSync(path, 'utf8') === content) {
    return `Atlas TODO artifact already up to date at ${path}.`;
  }

  const action = existsSync(path) ? 'Updated' : 'Created';
  writeFileSync(path, content, 'utf8');
  return `${action} atlas TODO artifact at ${path}.`;
}

function collectPackageVersions(packageJson) {
  const packageVersions = new Map();

  for (const sectionName of ['dependencies', 'devDependencies']) {
    const section = packageJson?.[sectionName];

    if (!isObject(section)) {
      continue;
    }

    for (const [packageName, version] of Object.entries(section)) {
      if (typeof version === 'string') {
        packageVersions.set(packageName, {
          section: sectionName,
          version,
        });
      }
    }
  }

  return packageVersions;
}

function readPackageDetail(packageVersions, packageName, scripts) {
  const packageVersion = packageVersions.get(packageName);

  if (packageVersion) {
    return `${packageVersion.section} ${packageName}@${packageVersion.version}`;
  }

  const scriptNames = Object.entries(scripts)
    .filter(([, command]) => String(command).includes(packageName))
    .map(([name]) => name);

  return `script${scriptNames.length === 1 ? '' : 's'} ${scriptNames.join(', ')}`;
}

function collectFiles(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.name.startsWith('.')) {
      continue;
    }

    const entryPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      files.push(...collectFiles(entryPath));
      continue;
    }

    if (entry.isFile()) {
      files.push(resolve(entryPath));
    }
  }

  return files.sort((left, right) => left.localeCompare(right));
}

function readProcessedPaths(entry) {
  const file = normalizeManifestPath(entry.file);
  if (file) {
    return [file];
  }

  if (Array.isArray(entry.processed_paths)) {
    return entry.processed_paths
      .filter((path) => typeof path === 'string')
      .map(normalizePath);
  }

  const legacyPath = normalizeManifestPath(entry.path);
  return legacyPath ? [legacyPath] : [];
}

function readStringField(entry, fieldNames) {
  for (const fieldName of fieldNames) {
    const value = entry[fieldName];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value.trim();
    }
  }

  return '';
}

function formatDetection(detection, fallback) {
  if (!detection) {
    return fallback;
  }

  return `${detection.name} (${detection.detail})`;
}

function formatPipelineMessages(messages) {
  return formatMessages(messages);
}

function formatCandidates(candidates) {
  if (candidates.length === 0) {
    return ['- none'];
  }

  return candidates
    .slice(0, 20)
    .map((candidate) => `- ${candidate.id}: ${candidate.path} (${candidate.kind})`);
}

function formatSkipped(skipped) {
  if (skipped.length === 0) {
    return ['- none'];
  }

  return skipped
    .slice(0, 20)
    .map((item) => `- ${item.path}: ${item.reason}`);
}

function formatMessages(messages) {
  if (messages.length === 0) {
    return ['- none'];
  }

  return messages.map((message) => `- ${message}`);
}

function printHelp() {
  console.log(`Usage: node scripts/assets/build_asset_atlas.js [options]

Prepares assets/atlases for future atlas output, detects the Phaser/Vite stack
from package.json, reports approved processed PNG candidates, and writes a
clear atlas TODO artifact while atlas packing is not implemented.

Options:
  --atlas-dir <path>      Atlas output directory. Default: assets/atlases
  --processed-dir <path>  Processed asset directory. Default: assets/processed
  --manifest <path>       Asset manifest path. Default: assets/licenses/asset_manifest.json
  --package <path>        package.json path. Default: package.json
  --dry-run               Print what would happen without writing files
  -h, --help              Show this help.`);
}

function readOptionValue(args, index, optionName) {
  const nextArg = args[index + 1];

  if (!nextArg) {
    throw new Error(`Missing value for ${optionName}.`);
  }

  return nextArg;
}

function normalizeManifestPath(path) {
  return typeof path === 'string' ? normalizePath(path) : '';
}

function normalizePath(path) {
  return path.split(sep).join('/').replaceAll('\\', '/');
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

    const report = createAssetAtlasReport(options);
    console.log(formatAssetAtlasReport(report));

    if (report.errors.length > 0) {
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
