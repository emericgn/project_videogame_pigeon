#!/usr/bin/env node
/* global console, process */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const CREATED_ON = '2026-06-23';
const MANIFEST_PATH = 'assets/licenses/asset_manifest.json';
const ATTRIBUTION_PATH = 'assets/licenses/ATTRIBUTION.md';
const OWNER_APPROVAL =
  'Project owner confirmation in Codex thread on 2026-06-23: game is non-commercial and the owner has approval from the artists for the attached packs.';

const PACKS = {
  kipperfalconIndoor: {
    archive: '/Users/emericota/Downloads/[Free] modular isometric walls_floors.zip',
    author: 'KipperFalcon',
    extractor: 'unzip',
    license:
      'KipperFalcon README: nonstandard CC BY 0.0 label; commercial and non-commercial project use and modification allowed; standalone redistribution/repackaging forbidden.',
    licenseSource: 'Embedded README.txt in owner-provided archive.',
    requiresAttribution: false,
    slug: 'kipperfalcon-modular-isometric-walls-floors',
    sourceUrl: '',
    sourceFiles: ['README.txt'],
    commercialApproved: false,
  },
  kipperfalconCave: {
    archive: '/Users/emericota/Downloads/2D Isometric Cave tiles - Free package.rar',
    author: 'KipperFalcon',
    extractor: 'bsdtar',
    license:
      'KipperFalcon README: nonstandard CC BY 0.0 label; commercial and non-commercial project use and modification allowed; standalone redistribution/repackaging forbidden.',
    licenseSource: 'Embedded Free/README.txt in owner-provided archive.',
    requiresAttribution: false,
    slug: 'kipperfalcon-2d-isometric-cave-free',
    sourceUrl: '',
    sourceFiles: ['Free/README.txt'],
    commercialApproved: false,
  },
  kipperfalconForest: {
    archive: '/Users/emericota/Downloads/Forest Isometric Pack Free.zip',
    author: 'KipperFalcon',
    extractor: 'unzip',
    license:
      'KipperFalcon README: CC0 1.0 Universal label; commercial and non-commercial project use and modification allowed; standalone redistribution/repackaging forbidden.',
    licenseSource: 'Embedded README.txt in owner-provided archive.',
    requiresAttribution: false,
    slug: 'kipperfalcon-forest-isometric-pack-free',
    sourceUrl: '',
    sourceFiles: ['Forest Isometric Pack Free/README.txt'],
    commercialApproved: false,
  },
  philtacularJumpstart: {
    archive: '/Users/emericota/Downloads/isometric_jumpstart_v230311.zip',
    author: 'Philtacular',
    extractor: 'unzip',
    license:
      'Philtacular custom itch.io asset license; commercial product use and modification allowed; printed products, asset redistribution, ML datasets, blockchain/NFT/crypto/Web3, and generative individual products forbidden.',
    licenseSource: 'Embedded isometric_jumpstart_v230311/license.txt.',
    requiresAttribution: false,
    slug: 'philtacular-isometric-jumpstart',
    sourceUrl: 'https://philtacular.itch.io/pixel-art-tileset-isometric-starter-pack',
    sourceFiles: ['isometric_jumpstart_v230311/license.txt'],
    commercialApproved: false,
  },
  foozleTrap: {
    archive: '/Users/emericota/Downloads/Foozle_2DS0007_Pixel_Trap_Pack.zip',
    author:
      'Baldur per embedded README; current itch.io page credits David; distributed by Foozle',
    extractor: 'unzip',
    license: 'Creative Commons Zero 1.0 Universal (CC0-1.0)',
    licenseSource:
      'Embedded Foozle_2DTR0001_Pixel_Trap_Pack/Readme.txt; current itch.io page reviewed on 2026-06-23 credits David instead of Baldur.',
    requiresAttribution: false,
    slug: 'foozle-pixel-trap-pack',
    sourceUrl: 'https://foozlecc.itch.io/trap-pack',
    sourceFiles: ['Foozle_2DTR0001_Pixel_Trap_Pack/Readme.txt'],
    commercialApproved: true,
  },
  craftpixMinerals: {
    archive: '/Users/emericota/Downloads/48 Free Minerals Pixel Art Icons Pack.zip',
    author: 'CraftPix',
    extractor: 'unzip',
    license:
      'CraftPix Freebie Product License; project use, modification, and game distribution allowed; source-file resale/redistribution and AI/ML use forbidden.',
    licenseSource:
      'Embedded License.txt points to https://craftpix.net/file-licenses/; license page reviewed on 2026-06-23.',
    requiresAttribution: false,
    slug: 'craftpix-48-free-minerals-icons',
    sourceUrl: 'https://craftpix.net/freebies/',
    sourceFiles: ['License.txt', 'readme.txt'],
    commercialApproved: true,
  },
  craftpixCyberpunk: {
    archive: '/Users/emericota/Downloads/Free-Cyberpunk-Resource-Pixel-Art-32x32-Icons.zip',
    author: 'CraftPix',
    extractor: 'unzip',
    license:
      'CraftPix Freebie Product License; project use, modification, and game distribution allowed; source-file resale/redistribution and AI/ML use forbidden.',
    licenseSource:
      'Embedded License.txt points to https://craftpix.net/file-licenses/; license page reviewed on 2026-06-23.',
    requiresAttribution: false,
    slug: 'craftpix-free-cyberpunk-resource-icons',
    sourceUrl: 'https://craftpix.net/freebies/',
    sourceFiles: ['License.txt'],
    commercialApproved: true,
  },
  craftpixUndead: {
    archive: '/Users/emericota/Downloads/free-undead-loot-pixel-art-icons.zip',
    author: 'CraftPix',
    extractor: 'unzip',
    license:
      'CraftPix Freebie Product License; project use, modification, and game distribution allowed; source-file resale/redistribution and AI/ML use forbidden.',
    licenseSource:
      'Embedded License.txt points to https://craftpix.net/file-licenses/; license page reviewed on 2026-06-23.',
    requiresAttribution: false,
    slug: 'craftpix-free-undead-loot-icons',
    sourceUrl: 'https://craftpix.net/freebies/',
    sourceFiles: ['License.txt', 'readme.txt'],
    commercialApproved: true,
  },
  craftpixTinyHero: {
    archive: '/Users/emericota/Downloads/free-pixel-art-tiny-hero-sprites.zip',
    author: 'CraftPix',
    extractor: 'unzip',
    license:
      'CraftPix Freebie Product License; project use, modification, and game distribution allowed; source-file resale/redistribution and AI/ML use forbidden.',
    licenseSource:
      'Embedded license.txt points to https://craftpix.net/file-licenses/; license page reviewed on 2026-06-23.',
    requiresAttribution: false,
    slug: 'craftpix-free-pixel-art-tiny-hero-sprites',
    sourceUrl: 'https://craftpix.net/freebies/',
    sourceFiles: ['license.txt', 'Free Assets Craftpix!.url'],
    commercialApproved: true,
  },
  rogues32: {
    archive: '/Users/emericota/Downloads/32rogues-0.5.0.zip',
    author: 'Seth Boyles',
    extractor: 'unzip',
    license:
      'Seth Boyles custom 32rogues license; non-commercial and commercial project use and modification allowed; redistribution/resale, NFT/blockchain, generative AI, and machine-learning project use forbidden.',
    licenseSource: 'Embedded 32rogues/LICENSE.txt.',
    requiresAttribution: false,
    slug: 'seth-boyles-32rogues-0-5-0',
    sourceUrl: '',
    sourceFiles: [
      '32rogues/LICENSE.txt',
      '32rogues/animals.txt',
      '32rogues/monsters.txt',
      '32rogues/rogues.txt',
      '32rogues/items.txt',
    ],
    commercialApproved: false,
  },
  critters: {
    archive: '/Users/emericota/Downloads/critters.zip',
    author: 'Unknown artist; project owner has artist approval',
    extractor: 'unzip',
    license:
      'Owner-approved personal non-commercial project use; archive lacks embedded license/readme metadata. Project owner will obtain and record artist approval before any commercial use.',
    licenseSource: `${OWNER_APPROVAL} Commercial use requires future recorded artist approval.`,
    requiresAttribution: true,
    slug: 'owner-approved-critters',
    sourceUrl: '',
    sourceFiles: [],
    commercialApproved: false,
  },
};

const ASSETS = [
  {
    category: 'tilesets',
    file: 'assets/processed/tilesets/interior-isometric-floor-atlas-96x96.png',
    member: 'Indoor_walls_floor_atlas/floor.png',
    pack: 'kipperfalconIndoor',
    role: 'Indoor floor tiles for cafe, metro, and catacomb blockouts.',
  },
  {
    category: 'tilesets',
    file: 'assets/processed/tilesets/interior-isometric-walls-atlas-704x520.png',
    member: 'Indoor_walls_floor_atlas/Walls.png',
    pack: 'kipperfalconIndoor',
    role: 'Indoor wall tiles for layered 2.5D rooms.',
  },
  {
    category: 'tilesets',
    file: 'assets/processed/tilesets/catacombes-cave-tileset-32x32.png',
    member: 'Free/Atlas/Tileset_cave.png',
    pack: 'kipperfalconCave',
    role: 'Catacombes cave tileset atlas.',
  },
  {
    category: 'props',
    file: 'assets/processed/props/catacombes-cave-decorations-32x32-sheet.png',
    member: 'Free/Atlas/Decorations_cave.png',
    pack: 'kipperfalconCave',
    role: 'Catacombes decoration and blocker props.',
  },
  {
    category: 'props',
    file: 'assets/processed/props/catacombes-cave-minerals-32x32-sheet.png',
    member: 'Free/Atlas/Minerals_cave.png',
    pack: 'kipperfalconCave',
    role: 'Catacombes minerals and collectible props.',
  },
  {
    category: 'tilesets',
    file: 'assets/processed/tilesets/bois-de-vincennes-forest-tileset-32x32.png',
    member: 'Forest Isometric Pack Free/Atlas_files/Tileset_Atlas.png',
    pack: 'kipperfalconForest',
    role: 'Bois de Vincennes forest ground and edge tiles.',
  },
  {
    category: 'props',
    file: 'assets/processed/props/bois-de-vincennes-forest-rocks-124x124-sheet.png',
    member: 'Forest Isometric Pack Free/Atlas_files/Rocks.png',
    pack: 'kipperfalconForest',
    role: 'Forest rock blockers and decoration.',
  },
  {
    category: 'props',
    file: 'assets/processed/props/bois-de-vincennes-forest-leaves-32x32-sheet.png',
    member: 'Forest Isometric Pack Free/Atlas_files/Leaves.png',
    pack: 'kipperfalconForest',
    role: 'Forest leaves for readable foreground/background decoration.',
  },
  {
    category: 'props',
    file: 'assets/processed/props/bois-de-vincennes-forest-tree-1.png',
    member: 'Forest Isometric Pack Free/Trees/Tree_1.png',
    pack: 'kipperfalconForest',
    role: 'Forest foreground/background tree prop.',
  },
  {
    category: 'props',
    file: 'assets/processed/props/bois-de-vincennes-forest-tree-2.png',
    member: 'Forest Isometric Pack Free/Trees/Tree_2.png',
    pack: 'kipperfalconForest',
    role: 'Forest foreground/background tree prop.',
  },
  {
    category: 'props',
    file: 'assets/processed/props/bois-de-vincennes-forest-tree-3.png',
    member: 'Forest Isometric Pack Free/Trees/Tree_3.png',
    pack: 'kipperfalconForest',
    role: 'Forest foreground/background tree prop.',
  },
  {
    category: 'tilesets',
    file: 'assets/processed/tilesets/generic-isometric-jumpstart-tileset.png',
    member: 'isometric_jumpstart_v230311/iso_tile_export.png',
    pack: 'philtacularJumpstart',
    role: 'Generic isometric tile reference sheet.',
  },
  ...[
    ['Fire Trap/PNGs/Fire Trap - Level 1.png', 'foozle-fire-trap-level-1-sheet'],
    [
      'Lightning Trap/PNGs/Lightning Trap - Level 1.png',
      'foozle-lightning-trap-level-1-sheet',
    ],
    ['Magic trap/PNGs/Magic trap - Level 1.png', 'foozle-magic-trap-level-1-sheet'],
    ['Saw Trap/PNGs/Saw Trap - Level 1.png', 'foozle-saw-trap-level-1-sheet'],
    ['Toxic Trap/PNGs/Toxic Trap - Level 1.png', 'foozle-toxic-trap-level-1-sheet'],
    [
      'Saw Trap/Transitions/PNGs/Saw Trap - Level 1 - Transition.png',
      'foozle-saw-trap-level-1-transition-sheet',
    ],
  ].map(([memberSuffix, id]) => ({
    category: 'puzzles',
    file: `assets/processed/puzzles/${id}.png`,
    member: `Foozle_2DTR0001_Pixel_Trap_Pack/${memberSuffix}`,
    pack: 'foozleTrap',
    role: 'Puzzle hazard trap sheet for environmental puzzle planning.',
  })),
  ...['Icon1.png', 'Icon10.png', 'Icon20.png', 'Icon36.png'].map((icon) => ({
    category: 'ui',
    file: `assets/processed/ui/craftpix-mineral-icon-${iconNumber(icon)}-32x32.png`,
    member: `PNG/Transperent/${icon}`,
    pack: 'craftpixMinerals',
    role: 'Inventory, collectible, or quest reward mineral icon.',
  })),
  ...['Icon14_01.png', 'Icon14_08.png', 'Icon14_19.png', 'Icon14_33.png'].map(
    (icon) => ({
      category: 'ui',
      file: `assets/processed/ui/craftpix-cyberpunk-icon-${icon.match(/_(\d+)/)[1]}-32x32.png`,
      member: `1 Icons/${icon}`,
      pack: 'craftpixCyberpunk',
      role: 'Metro, route, RATP, terminal, or signal UI icon candidate.',
    }),
  ),
  ...['Icon1.png', 'Icon7.png', 'Icon25.png', 'Icon40.png'].map((icon) => ({
    category: 'ui',
    file: `assets/processed/ui/craftpix-undead-loot-icon-${iconNumber(icon)}-32x32.png`,
    member: `PNG/Transperent/${icon}`,
    pack: 'craftpixUndead',
    role: 'Catacombes inventory, spooky pickup, or quest-object icon.',
  })),
  ...[
    ['2 Owlet_Monster/Owlet_Monster_Idle_4.png', 'craftpix-owlet-monster-idle-sheet'],
    ['2 Owlet_Monster/Owlet_Monster_Run_6.png', 'craftpix-owlet-monster-run-sheet'],
    ['2 Owlet_Monster/Owlet_Monster_Attack1_4.png', 'craftpix-owlet-monster-attack-sheet'],
    ['2 Owlet_Monster/Owlet_Monster_Death_8.png', 'craftpix-owlet-monster-death-sheet'],
  ].map(([member, id]) => ({
    category: 'enemies',
    file: `assets/processed/enemies/${id}.png`,
    member,
    pack: 'craftpixTinyHero',
    role: 'Small enemy animation candidate; style review required before runtime use.',
  })),
  ...[
    ['1 Pink_Monster/Walk_Run_Push_Dust_6.png', 'craftpix-tiny-hero-walk-dust-sheet'],
    ['1 Pink_Monster/Double_Jump_Dust_5.png', 'craftpix-tiny-hero-jump-dust-sheet'],
  ].map(([member, id]) => ({
    category: 'vfx',
    file: `assets/processed/vfx/${id}.png`,
    member,
    pack: 'craftpixTinyHero',
    role: 'Small movement dust VFX candidate for player, enemy, or puzzle feedback.',
  })),
  ...[
    ['32rogues/animals.png', 'assets/processed/enemies/seth-boyles-32rogues-animals-sheet.png', 'Animal/NPC obstacle sheet.'],
    ['32rogues/monsters.png', 'assets/processed/enemies/seth-boyles-32rogues-monsters-sheet.png', 'Small monster/enemy candidate sheet.'],
    ['32rogues/rogues.png', 'assets/processed/enemies/seth-boyles-32rogues-rogues-sheet.png', 'Humanoid NPC/social obstacle candidate sheet.'],
    ['32rogues/items.png', 'assets/processed/props/seth-boyles-32rogues-items-sheet.png', 'Inventory and prop candidate sheet.'],
  ].map(([member, file, role]) => ({
    category: file.includes('/props/') ? 'props' : 'enemies',
    file,
    member,
    pack: 'rogues32',
    role,
  })),
  ...[
    ['critters/wolf/no shadow & effects/wolf-idle.png', 'owner-approved-critter-wolf-idle-sheet'],
    ['critters/wolf/no shadow & effects/wolf-run.png', 'owner-approved-critter-wolf-run-sheet'],
    ['critters/boar/boar_SE_idle_sheet.png', 'owner-approved-critter-boar-idle-sheet'],
    ['critters/stag/critter_stag_SE_idle.png', 'owner-approved-critter-stag-idle-sheet'],
  ].map(([member, id]) => ({
    category: 'enemies',
    file: `assets/processed/enemies/${id}.png`,
    member,
    pack: 'critters',
    role: 'Nature creature, ambient NPC, or obstacle candidate for Bois de Vincennes.',
  })),
];

function main() {
  const imported = [];
  for (const pack of Object.values(PACKS)) {
    ensureSourceFolder(pack);
  }

  for (const asset of ASSETS) {
    imported.push(importAsset(asset));
  }

  updateManifest(imported);
  updateAttribution();

  console.log('Curated external asset import report');
  console.log(`Imported processed assets: ${imported.length}`);
  for (const asset of imported) {
    console.log(`- ${asset.file}`);
  }
}

function ensureSourceFolder(pack) {
  const sourceDir = `assets/source/external/${pack.slug}`;
  mkdirSync(sourceDir, { recursive: true });
  for (const member of pack.sourceFiles) {
    const target = `${sourceDir}/${normalizeMemberName(member)}`;
    writeFile(target, extractMember(pack, member));
  }

  writeFile(
    `${sourceDir}/SOURCE.md`,
    `# ${pack.slug}

- Author: ${pack.author}
- Source URL: ${pack.sourceUrl || 'Owner-provided local archive; original page not embedded in archive.'}
- Archive: ${pack.archive}
- License: ${pack.license}
- License source: ${pack.licenseSource}
- Owner approval: ${OWNER_APPROVAL}
- Imported on: ${CREATED_ON}

This folder stores only selected source material needed by the project. Do not
redistribute it as a standalone asset pack.
`,
  );
}

function importAsset(asset) {
  const pack = PACKS[asset.pack];
  const data = extractMember(pack, asset.member);
  const sourceFile = `assets/source/external/${pack.slug}/${assetId(asset.file)}-source.png`;
  writeFile(sourceFile, data);
  writeFile(asset.file, data);

  const dimensions = readPngDimensions(data);
  return {
    ...asset,
    author: pack.author,
    approvedForCommercialUse: pack.commercialApproved,
    dimensions,
    license: pack.license,
    licenseSource: pack.licenseSource,
    requiresAttribution: pack.requiresAttribution,
    sourceFile,
    sourceUrl: pack.sourceUrl,
    sha256: sha256(data),
    sizeBytes: statSync(asset.file).size,
  };
}

function extractMember(pack, member) {
  const command =
    pack.extractor === 'bsdtar'
      ? ['bsdtar', ['-xOf', pack.archive, member]]
      : ['unzip', ['-p', pack.archive, member]];
  return execFileSync(command[0], command[1], { maxBuffer: 20 * 1024 * 1024 });
}

function updateManifest(imported) {
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
  normalizeExistingManifest(manifest);
  const existing = new Map(manifest.assets.map((entry, index) => [entry.id, index]));

  for (const asset of imported) {
    const entry = {
      approved_for_commercial_use: asset.approvedForCommercialUse,
      approved_for_project_use: true,
      author: asset.author,
      category: asset.category,
      file: asset.file,
      id: assetId(asset.file),
      license: asset.license,
      license_verified_from: asset.licenseSource,
      modified: false,
      modifications: 'Pixels copied unchanged from selected external source PNG; path and filename normalized for project conventions.',
      notes: `${asset.role} Owner-approved for this non-commercial project. Original archive member: ${asset.member}. Dimensions: ${asset.dimensions.width}x${asset.dimensions.height}. Size: ${asset.sizeBytes} bytes. sha256:${asset.sha256}`,
      owner_approval_reference: OWNER_APPROVAL,
      project_use_scope: asset.approvedForCommercialUse
        ? 'commercial'
        : 'non-commercial',
      requires_attribution: asset.requiresAttribution,
      source_file: asset.sourceFile,
      source_type: 'external',
      source_url: asset.sourceUrl,
    };

    if (existing.has(entry.id)) {
      manifest.assets[existing.get(entry.id)] = entry;
    } else {
      manifest.assets.push(entry);
    }
  }

  writeFile(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
}

function normalizeExistingManifest(manifest) {
  for (const entry of manifest.assets) {
    if (typeof entry.approved_for_project_use !== 'boolean') {
      entry.approved_for_project_use = entry.approved_for_commercial_use === true;
    }

    if (typeof entry.approved_for_commercial_use !== 'boolean') {
      entry.approved_for_commercial_use = false;
    }

    if (entry.approved_for_project_use === true && !entry.project_use_scope) {
      entry.project_use_scope =
        entry.approved_for_commercial_use === true ? 'commercial' : 'non-commercial';
    }

    if (!entry.project_use_scope) {
      entry.project_use_scope = '';
    }

    if (!entry.owner_approval_reference) {
      entry.owner_approval_reference = '';
    }

    if (!entry.license_verified_from) {
      entry.license_verified_from = '';
    }
  }
}

function updateAttribution() {
  let text = readFileSync(ATTRIBUTION_PATH, 'utf8');
  const section = `\n## Curated External Pixel Art Batch\n\n- Author: KipperFalcon.\n- Source: Owner-provided local archives from itch.io free pixel-art packs.\n- License: Embedded README files allow non-commercial/commercial project use and modification; no standalone redistribution/repackaging.\n- Changes made: Selected PNG files copied unchanged and renamed into project folders.\n- Used in: Project-approved draft environment, cave, indoor, tree, rock, mineral, and prop candidates.\n\n## Foozle Pixel Trap Pack\n\n- Author: Baldur per embedded README; current itch.io page credits David; distributed by Foozle.\n- Source: Owner-provided local archive; source page https://foozlecc.itch.io/trap-pack.\n- License: CC0-1.0.\n- Changes made: Selected PNG trap sheets copied unchanged and renamed into project folders.\n- Used in: Project-approved puzzle hazard candidates.\n\n## CraftPix Freebie Pixel Art Packs\n\n- Author: CraftPix.\n- Source: Owner-provided local archives; license page https://craftpix.net/file-licenses/.\n- License: CraftPix Freebie Product License.\n- Changes made: Selected PNG icons, enemy sheets, and dust VFX sheets copied unchanged and renamed into project folders.\n- Used in: Project-approved UI, inventory, quest icon, VFX, and enemy candidates.\n\n## Seth Boyles 32rogues\n\n- Author: Seth Boyles.\n- Source: Owner-provided local archive.\n- License: Custom 32rogues license; commercial/non-commercial product use allowed with redistribution, AI/ML, and NFT/blockchain restrictions.\n- Changes made: Selected PNG sheets copied unchanged and renamed into project folders.\n- Used in: Project-approved animal, monster, NPC, and item candidates.\n\n## Owner-Approved Critters Pack\n\n- Author: Unknown artist; project owner has artist approval.\n- Source: Owner-provided local archive.\n- License: Owner-approved non-commercial project use; no embedded license metadata found.\n- Changes made: Selected PNG sheets copied unchanged and renamed into project folders.\n- Used in: Project-approved nature creature and obstacle candidates.\n\n## Philtacular Isometric Jumpstart\n\n- Author: Philtacular.\n- Source: Owner-provided local archive; source page https://philtacular.itch.io/pixel-art-tileset-isometric-starter-pack.\n- License: Custom itch.io asset license.\n- Changes made: Selected PNG tile export copied unchanged and renamed into project folders.\n- Used in: Project-approved isometric tile reference candidate.\n`;

  if (!text.includes('## Curated External Pixel Art Batch')) {
    text = text.trimEnd() + section;
    writeFile(ATTRIBUTION_PATH, `${text.trimEnd()}\n`);
  }
}

function iconNumber(icon) {
  const number = icon.match(/Icon(\d+)/)[1];
  return number.padStart(2, '0');
}

function assetId(file) {
  return file.slice(file.lastIndexOf('/') + 1, -'.png'.length);
}

function normalizeMemberName(member) {
  return member
    .split('/')
    .filter(Boolean)
    .map((part) =>
      part
        .replace(/\.[^.]+$/, (extension) => extension.toLowerCase())
        .replace(/[^a-zA-Z0-9.]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase(),
    )
    .join('__');
}

function readPngDimensions(data) {
  if (data.length < 24 || data.toString('ascii', 1, 4) !== 'PNG') {
    throw new Error('Selected asset is not a PNG.');
  }

  return {
    height: data.readUInt32BE(20),
    width: data.readUInt32BE(16),
  };
}

function sha256(data) {
  return createHash('sha256').update(data).digest('hex');
}

function writeFile(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, data);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
