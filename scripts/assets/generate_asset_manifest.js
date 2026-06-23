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
  dirname,
  extname,
  join,
  relative,
  sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';

const PROCESSED_DIR = 'assets/processed';
const MANIFEST_PATH = 'assets/licenses/asset_manifest.json';

function main() {
  try {
    const added = generateManifestEntries();
    console.log('Asset manifest generation report');
    console.log(`New entries added: ${added.length}`);
    for (const entry of added) {
      console.log(`- ${entry.file}`);
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

function generateManifestEntries() {
  const manifest = readManifest();
  const processedFiles = existsSync(PROCESSED_DIR)
    ? collectFiles(PROCESSED_DIR)
        .filter((path) => !path.split(sep).some((part) => part.startsWith('.')))
        .map((path) => normalizePath(relative(process.cwd(), path)))
    : [];
  const existing = new Set(manifest.assets.map((entry) => normalizePath(entry.file)));
  const missingFiles = processedFiles.filter((file) => !existing.has(file));
  const added = missingFiles.map(createPlaceholderEntry);

  if (added.length > 0) {
    manifest.assets.push(...added);
    mkdirSync(dirname(MANIFEST_PATH), { recursive: true });
    writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
  }

  return added;
}

function readManifest() {
  if (!existsSync(MANIFEST_PATH)) {
    return { assets: [] };
  }

  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
  if (!manifest || typeof manifest !== 'object' || !Array.isArray(manifest.assets)) {
    throw new Error(`${MANIFEST_PATH} must contain { "assets": [] }`);
  }

  return manifest;
}

function createPlaceholderEntry(file) {
  return {
    id: makeAssetId(file),
    category: categoryForFile(file),
    file,
    source_type: 'placeholder',
    source_file: '',
    source_url: '',
    author: '',
    license: '',
    requires_attribution: false,
    approved_for_project_use: false,
    project_use_scope: '',
    owner_approval_reference: '',
    approved_for_commercial_use: false,
    license_verified_from: '',
    modified: false,
    modifications: '',
    notes: 'Generated placeholder manifest entry. Fill in provenance before gameplay use.',
  };
}

function makeAssetId(file) {
  const extension = extname(file);
  const basename = file.slice(file.lastIndexOf('/') + 1, -extension.length);
  return basename;
}

function categoryForFile(file) {
  const parts = file.split('/');
  return parts[2] ?? '';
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

function normalizePath(path) {
  return String(path).split(sep).join('/');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
