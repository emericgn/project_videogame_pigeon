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
const SOURCE_URL = 'https://craftpix.net/freebies/';
const CRAFTPIX_LICENSE_URL = 'https://craftpix.net/file-licenses/';
const OWNER_APPROVAL =
    'Project owner confirmation in Codex thread on 2026-06-23: game is non-commercial and the owner has approval from the artists for the attached CraftPix batch1 packs.';
const CRAFTPIX_LICENSE =
    'CraftPix Freebie Product License; embedded license file points to https://craftpix.net/file-licenses/. This import is approved only for the owner personal non-commercial project until commercial rights are reverified.';
const CRAFTPIX_LICENSE_SOURCE =
    `Embedded License.txt or license.txt in owner-provided archive; license URL: ${CRAFTPIX_LICENSE_URL}.`;

const PACKS = {
    trees: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-385863-free-top-down-trees-pixel-art.zip',
        slug: 'craftpix-free-top-down-trees-pixel-art',
        sourceFiles: ['License.txt', 'readme.txt', 'Free Assets Craftpix!.url'],
    },
    bridges: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-668008-free-bridges-top-down-pixel-art-asset-pack.zip',
        slug: 'craftpix-free-bridges-top-down-pixel-art',
        sourceFiles: ['License.txt', 'readme.txt', 'Free Assets Craftpix!.url'],
    },
    pathRoad: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-574220-free-path-and-road-top-down-pixel-tileset.zip',
        slug: 'craftpix-free-path-and-road-top-down-pixel-tileset',
        sourceFiles: ['license.txt', 'readme.txt', 'Free Assets Craftpix!.url'],
    },
    fantasyIcons: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-994534-free-basic-pixel-art-fantasy-icons-16x16-for-ui.zip',
        slug: 'craftpix-free-basic-pixel-art-fantasy-icons-16x16',
        sourceFiles: ['License.txt', 'readme.txt', 'Free Assets Craftpix!.url'],
    },
    glassblower: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-692491-free-glassblowers-workshop-top-down-pixel-art-asset.zip',
        slug: 'craftpix-free-glassblowers-workshop-top-down',
        sourceFiles: ['License.txt', 'readme.txt', 'Free Assets Craftpix!.url'],
    },
    crystals: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-106469-top-down-crystals-pixel-art.zip',
        slug: 'craftpix-top-down-crystals-pixel-art',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    ruins: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-934618-free-top-down-ruins-pixel-art.zip',
        slug: 'craftpix-free-top-down-ruins-pixel-art',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    cursedLand: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-958568-free-cursed-land-top-down-pixel-art-tileset.zip',
        slug: 'craftpix-free-cursed-land-top-down-pixel-art-tileset',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    undeadTileset: {
        archive: '/Users/emegon/Downloads/batch1/craftpix-net-695666-free-undead-tileset-top-down-pixel-art.zip',
        slug: 'craftpix-free-undead-tileset-top-down-pixel-art',
        sourceFiles: ['License.txt', 'readme.txt', 'Free Assets Craftpix!.url'],
    },
};

const ASSETS = [
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-tree-plain-1.png',
        member: 'PNG/Assets_separately/Trees/Tree1.png',
        pack: 'trees',
        role: 'Top-down park tree candidate for Bois de Vincennes and city greenery.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-tree-plain-2.png',
        member: 'PNG/Assets_separately/Trees/Tree2.png',
        pack: 'trees',
        role: 'Top-down park tree candidate for Bois de Vincennes and city greenery.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-tree-moss-1.png',
        member: 'PNG/Assets_separately/Trees/Moss_tree1.png',
        pack: 'trees',
        role: 'Mossy tree candidate for nature-zone depth and Catacombes-adjacent damp routes.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-tree-broken-4.png',
        member: 'PNG/Assets_separately/Trees/Broken_tree4.png',
        pack: 'trees',
        role: 'Broken tree candidate for rougher park edges and blocked nature paths.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-bridges-topdown-tileset.png',
        member: 'PNG_n_Tiled/Bridges.png',
        pack: 'bridges',
        role: 'Bridge and crossing tiles for river/quais traversal planning.',
    },
    {
        category: 'vfx',
        file: 'assets/processed/vfx/craftpix-bridges-water-animation-sheet.png',
        member: 'PNG_n_Tiled/Water_animation.png',
        pack: 'bridges',
        role: 'Water animation candidate for Seine and lake-edge feedback.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-path-road1-tileset.png',
        member: 'PNG_Tiled/Road1.png',
        pack: 'pathRoad',
        role: 'Neutral path and road tiles for city street and terrace route overlays.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-path-road2-tileset.png',
        member: 'PNG_Tiled/Road2.png',
        pack: 'pathRoad',
        role: 'Narrow route tiles for street, metro approach, and inspection-lane planning.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-path-road1-grass-tileset.png',
        member: 'PNG_Tiled/Road1_grass.png',
        pack: 'pathRoad',
        role: 'Grass-edged path tiles for Bois service paths.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-path-ground-grass-tileset.png',
        member: 'PNG_Tiled/Ground_grass.png',
        pack: 'pathRoad',
        role: 'Small grass ground tiles for park and foreground detail.',
    },
    {
        category: 'ui',
        file: 'assets/processed/ui/craftpix-fantasy-ui-icons-16x16-sheet.png',
        member: 'PNG/Gui_icons2.png',
        pack: 'fantasyIcons',
        role: 'Basic 16x16 UI icon sheet candidate; exact cells require review before runtime UI use.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-glassblower-interior-objects-sheet.png',
        member: 'PNG/Interior_objects.png',
        pack: 'glassblower',
        role: 'Interior prop sheet candidate for cafe/gallery and workshop-like clutter.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-glassblower-doors-windows-sheet.png',
        member: 'PNG/Doors_windows_animations.png',
        pack: 'glassblower',
        role: 'Door and window state sheet candidate for interior entrances and animated blockers.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-glassblower-walls-interior-tileset.png',
        member: 'PNG/Walls_interior.png',
        pack: 'glassblower',
        role: 'Interior wall tiles for cafe/gallery blockout refinement.',
    },
    {
        category: 'vfx',
        file: 'assets/processed/vfx/craftpix-glassblower-light-animation-sheet.png',
        member: 'PNG/Light_animation.png',
        pack: 'glassblower',
        role: 'Small warm light loop candidate for cafe, gallery, and Catacombes markers.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-glassblower-forge-prop.png',
        member: 'PNG/Forge.png',
        pack: 'glassblower',
        role: 'Warm workshop prop candidate; held from direct Paris runtime use unless rethemed as cafe/gallery object.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-crystal-black-1.png',
        member: 'PNG/Assets/Black_crystal1.png',
        pack: 'crystals',
        role: 'Dark crystal prop candidate for Catacombes clue lighting and underground decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-crystal-white-1.png',
        member: 'PNG/Assets/White_crystal1.png',
        pack: 'crystals',
        role: 'Pale crystal prop candidate for readable underground pickup markers.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-crystal-yellow-3.png',
        member: 'PNG/Assets/Yellow_crystal3.png',
        pack: 'crystals',
        role: 'Small warm crystal candidate for hint highlights and cave light accents.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-ruins-blue-gray-1.png',
        member: 'PNG/Assets/Blue-gray_ruins1.png',
        pack: 'ruins',
        role: 'Blue-gray ruin prop candidate for Catacombes and civic stone blockouts.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-ruins-blue-gray-3.png',
        member: 'PNG/Assets/Blue-gray_ruins3.png',
        pack: 'ruins',
        role: 'Small blue-gray ruin prop candidate for underground foreground detail.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-ruins-brown-gray-2.png',
        member: 'PNG/Assets/Brown-gray_ruins2.png',
        pack: 'ruins',
        role: 'Neutral broken-stone candidate for plaza, corridor, and Catacombes blockers.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-cursed-land-ground-tileset.png',
        member: 'PNG/Ground.png',
        pack: 'cursedLand',
        role: 'Dark terrain sheet candidate; held for tone review before runtime use.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-cursed-land-bridges-tileset.png',
        member: 'PNG/bridges.png',
        pack: 'cursedLand',
        role: 'Dark bridge tiles candidate for underground crossings; held for tone review.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-cursed-land-water-coasts-tileset.png',
        member: 'PNG/Water_coasts.png',
        pack: 'cursedLand',
        role: 'Dark water-coast tiles candidate for cave water edges; held for tone review.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-cursed-land-rock-1.png',
        member: 'PNG/Objects_separetely/Rock1_shadow1_1.png',
        pack: 'cursedLand',
        role: 'Neutral dark rock prop candidate for Catacombes and underground blockers.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-cursed-land-ruins-2-1.png',
        member: 'PNG/Objects_separetely/Ruins_shadow2_1.png',
        pack: 'cursedLand',
        role: 'Dark ruin prop candidate; held unless an underground scene needs stronger decay.',
    },
    {
        category: 'tilesets',
        file: 'assets/processed/tilesets/craftpix-undead-ground-rocks-tileset.png',
        member: 'PNG/Ground_rocks.png',
        pack: 'undeadTileset',
        role: 'Underground rocky ground sheet for Catacombes route planning.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-undead-bones-6.png',
        member: 'PNG/Objects_separately/Bones_shadow1_6.png',
        pack: 'undeadTileset',
        role: 'Readable bone pile candidate for Catacombes decorative overlays.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-undead-skull-pile.png',
        member: 'PNG/Objects_separately/Pile_sculls_shadow1.png',
        pack: 'undeadTileset',
        role: 'Skull pile candidate for Catacombes echo alcove decoration; use sparingly.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-undead-ruin-1.png',
        member: 'PNG/Objects_separately/Ruin_shadow1_1.png',
        pack: 'undeadTileset',
        role: 'Ruin prop candidate for Catacombes and civic underground edges.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-undead-crystal-1.png',
        member: 'PNG/Objects_separately/Crystal_shadow1_1.png',
        pack: 'undeadTileset',
        role: 'Small underground crystal candidate for route-glint feedback.',
    },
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

    console.log('CraftPix batch1 asset import report');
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

- Author: CraftPix.
- Source URL: ${SOURCE_URL}
- Archive: ${pack.archive}
- License: ${CRAFTPIX_LICENSE}
- License source: ${CRAFTPIX_LICENSE_SOURCE}
- Owner approval: ${OWNER_APPROVAL}
- Imported on: ${CREATED_ON}

This folder stores selected source material needed by the project. Do not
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
        dimensions,
        sha256: sha256(data),
        sizeBytes: statSync(asset.file).size,
        sourceFile,
    };
}

function extractMember(pack, member) {
    return execFileSync('unzip', ['-p', pack.archive, member], {
        maxBuffer: 30 * 1024 * 1024,
    });
}

function updateManifest(imported) {
    const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
    normalizeExistingManifest(manifest);
    const existing = new Map(manifest.assets.map((entry, index) => [entry.id, index]));

    for (const asset of imported) {
        const entry = {
            approved_for_commercial_use: false,
            approved_for_project_use: true,
            author: 'CraftPix',
            category: asset.category,
            file: asset.file,
            id: assetId(asset.file),
            license: CRAFTPIX_LICENSE,
            license_verified_from: CRAFTPIX_LICENSE_SOURCE,
            modified: false,
            modifications: 'Pixels copied unchanged from selected external source PNG; path and filename normalized for project conventions.',
            notes: `${asset.role} Owner-approved for this non-commercial project. Original archive member: ${asset.member}. Dimensions: ${asset.dimensions.width}x${asset.dimensions.height}. Size: ${asset.sizeBytes} bytes. sha256:${asset.sha256}`,
            owner_approval_reference: OWNER_APPROVAL,
            project_use_scope: 'non-commercial',
            requires_attribution: false,
            source_file: asset.sourceFile,
            source_type: 'external',
            source_url: SOURCE_URL,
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
    const section = `

## CraftPix Batch1 Free Pixel Art Packs

- Author: CraftPix.
- Source: Owner-provided local archives; general freebie source ${SOURCE_URL}.
- License: CraftPix Freebie Product License, referenced by embedded license files at ${CRAFTPIX_LICENSE_URL}.
- Approval: owner-approved for this personal non-commercial project on ${CREATED_ON}; commercial release requires renewed verification before these entries can be marked commercial-approved.
- Changes made: selected PNG files copied unchanged and renamed into project folders.
- Used in: project-approved road/path, bridge/water, tree, UI-icon, cafe/workshop, crystal, ruin, cursed-land, and undead/Catacombes candidates.
- Duplicate note: the second path-and-road archive named \`craftpix-net-574220-free-path-and-road-top-down-pixel-tileset (1).zip\` duplicates the imported path-and-road archive and was not imported separately.
`;

    if (!text.includes('## CraftPix Batch1 Free Pixel Art Packs')) {
        text = text.trimEnd() + section;
        writeFile(ATTRIBUTION_PATH, `${text.trimEnd()}\n`);
    }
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
