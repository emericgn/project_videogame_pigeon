#!/usr/bin/env node
/* global console, process */
import { Buffer } from 'node:buffer';
import {
  existsSync,
  readFileSync,
  readdirSync,
} from 'node:fs';
import {
  extname,
  join,
  relative,
  sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';

const PROCESSED_DIR = 'assets/processed';
const MANIFEST_PATH = 'assets/licenses/asset_manifest.json';
const GAMEPLAY_SOURCE_DIR = 'src';
const KEBAB_CASE_FILE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DIMENSIONS_IN_NAME = /(?:^|-)(\d+)x(\d+)(?:-|$)/;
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

function main() {
  const options = parseArgs(process.argv.slice(2));
  const report = validateAssets(options);
  printReport(report);
  if (report.errors.length > 0) {
    process.exitCode = 1;
  }
}

function parseArgs(args) {
  const options = { scope: 'project' };

  for (const arg of args) {
    if (arg === '--scope=project') {
      options.scope = 'project';
      continue;
    }

    if (arg === '--scope=commercial') {
      options.scope = 'commercial';
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return options;
}

function validateAssets({ scope = 'project' } = {}) {
  const errors = [];
  const warnings = [];
  const processedFiles = existsSync(PROCESSED_DIR)
    ? collectFiles(PROCESSED_DIR)
        .filter((path) => !path.split(sep).some((part) => part.startsWith('.')))
        .map((path) => normalizePath(relative(process.cwd(), path)))
    : [];

  const manifest = readManifest(errors);
  const entries = Array.isArray(manifest?.assets) ? manifest.assets : [];
  const entriesByFile = new Map();
  const gameplayReferences = readGameplayReferences();

  for (const entry of entries) {
    validateManifestEntry(entry, entriesByFile, errors, warnings);
  }

  for (const file of processedFiles) {
    const entry = entriesByFile.get(file);
    validateProcessedPath(file, warnings);

    if (!entry) {
      errors.push(`processed asset missing from manifest: ${file}`);
      continue;
    }

    validateReadableFile(file, errors);
    validatePng(file, warnings);
    validateDimensions(file, warnings);
    validateApproval(entry, gameplayReferences, errors, warnings, scope);
    validateSourceFile(entry, errors);
  }

  for (const file of entriesByFile.keys()) {
    if (!processedFiles.includes(file)) {
      warnings.push(`manifest entry points to missing processed file: ${file}`);
    }
  }

  return {
    errors,
    entries: entries.length,
    processedFiles: processedFiles.length,
    scope,
    warnings,
  };
}

function readManifest(errors) {
  if (!existsSync(MANIFEST_PATH)) {
    errors.push(`invalid JSON manifest: missing ${MANIFEST_PATH}`);
    return undefined;
  }

  try {
    const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
    if (!manifest || typeof manifest !== 'object' || !Array.isArray(manifest.assets)) {
      errors.push(`invalid JSON manifest: ${MANIFEST_PATH} must contain { "assets": [] }`);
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

function validateManifestEntry(entry, entriesByFile, errors, warnings) {
  if (!entry || typeof entry !== 'object') {
    errors.push('invalid manifest entry: entry must be an object');
    return;
  }

  const file = normalizePath(entry.file ?? '');
  if (!file) {
    errors.push('invalid manifest entry: missing file');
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
    errors.push(`manifest entry missing boolean approved_for_commercial_use: ${file}`);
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
      errors.push(`external asset without source URL or owner approval reference: ${file}`);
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

function validateReadableFile(file, errors) {
  try {
    readFileSync(file);
  } catch (error) {
    errors.push(
      `processed asset is not readable: ${file}: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }
}

function validatePng(file, warnings) {
  if (extname(file).toLowerCase() !== '.png') {
    return;
  }

  const data = readFileSync(file);
  if (data.length < 33 || !data.subarray(0, 8).equals(PNG_SIGNATURE)) {
    warnings.push(`PNG is not readable: ${file}`);
  }
}

function validateDimensions(file, warnings) {
  const expected = parseExpectedDimensions(file);
  if (!expected || extname(file).toLowerCase() !== '.png') {
    return;
  }

  const actual = readPngDimensions(file);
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
    warnings.push(`project-use only; not approved for commercial release: ${entry.file}`);
  }
}

function isApprovedForRuntime(entry, scope = 'project') {
  if (scope === 'commercial') {
    return entry.approved_for_commercial_use === true;
  }

  return entry.approved_for_project_use === true;
}

function validateSourceFile(entry, errors) {
  if (entry.source_type !== 'external' && entry.source_type !== 'generated') {
    return;
  }

  const sourceFile = normalizePath(entry.source_file ?? '');
  if (!sourceFile || !existsSync(sourceFile)) {
    errors.push(`missing source file for external/generated asset: ${entry.file}`);
  }
}

function parseExpectedDimensions(file) {
  const basename = file.slice(file.lastIndexOf('/') + 1, -extname(file).length);
  const match = basename.match(DIMENSIONS_IN_NAME);
  if (!match) {
    return undefined;
  }

  return {
    width: Number(match[1]),
    height: Number(match[2]),
  };
}

function readPngDimensions(file) {
  const data = readFileSync(file);
  if (data.length < 24 || !data.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return undefined;
  }

  return {
    width: data.readUInt32BE(16),
    height: data.readUInt32BE(20),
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

function readGameplayReferences() {
  if (!existsSync(GAMEPLAY_SOURCE_DIR)) {
    return new Set();
  }

  const references = new Set();
  const files = collectFiles(GAMEPLAY_SOURCE_DIR).filter((file) =>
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

function normalizePath(path) {
  return String(path).split(sep).join('/');
}

function printReport(report) {
  console.log('Asset validation report');
  console.log(`Scope: ${report.scope}`);
  console.log(`Processed files scanned: ${report.processedFiles}`);
  console.log(`Manifest entries: ${report.entries}`);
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
