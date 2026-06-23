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
    'Project owner confirmation in Codex thread on 2026-06-23: game is non-commercial and the owner has approval from the artists for the attached CraftPix batch2 packs.';
const CRAFTPIX_LICENSE =
    'CraftPix Freebie Product License; embedded license file points to https://craftpix.net/file-licenses/. This import is approved only for the owner personal non-commercial project until commercial rights are reverified.';
const CRAFTPIX_LICENSE_SOURCE =
    `Embedded License.txt, license.txt, or Licens.txt in owner-provided archive; license URL: ${CRAFTPIX_LICENSE_URL}.`;

const PACKS = {
    topDownBushes: {
        archive: '/Users/emegon/Downloads/craftpix-net-141354-free-top-down-bushes-pixel-art.zip',
        slug: 'craftpix-free-top-down-bushes-pixel-art',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    rocksAndStones: {
        archive: '/Users/emegon/Downloads/craftpix-net-974061-free-rocks-and-stones-top-down-pixel-art.zip',
        slug: 'craftpix-free-rocks-and-stones-top-down-pixel-art',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    caveObjects: {
        archive: '/Users/emegon/Downloads/craftpix-net-266622-free-top-down-pixel-art-cave-objects.zip',
        slug: 'craftpix-free-top-down-pixel-art-cave-objects',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    clouds: {
        archive: '/Users/emegon/Downloads/craftpix-net-801184-free-clouds-pixel-art-asset-pack.zip',
        slug: 'craftpix-free-clouds-pixel-art-asset-pack',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    skyClouds: {
        archive: '/Users/emegon/Downloads/craftpix-net-558275-free-sky-with-clouds-background-pixel-art-set.zip',
        slug: 'craftpix-free-sky-with-clouds-background-pixel-art-set',
        sourceFiles: ['License.txt', 'Free Assets Craftpix!.url'],
    },
    natureBackgrounds: {
        archive: '/Users/emegon/Downloads/craftpix-net-823949-free-nature-backgrounds-pixel-art.zip',
        slug: 'craftpix-free-nature-backgrounds-pixel-art',
        sourceFiles: ['License.txt', 'Free Assets Craftpix!.url'],
    },
    streetBackgrounds: {
        archive: '/Users/emegon/Downloads/craftpix-891123-free-pixel-art-street-2d-backgrounds.zip',
        slug: 'craftpix-free-pixel-art-street-2d-backgrounds',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    forestObjects: {
        archive: '/Users/emegon/Downloads/craftpix-net-505052-free-forest-objects-top-down-pixel-art.zip',
        slug: 'craftpix-free-forest-objects-top-down-pixel-art',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    greenZone: {
        archive: '/Users/emegon/Downloads/craftpix-net-846754-free-green-zone-tileset-pixel-art.zip',
        slug: 'craftpix-free-green-zone-tileset-pixel-art',
        sourceFiles: ['license.txt', 'Font.txt', 'Free Assets Craftpix!.url'],
    },
    mineIcons: {
        archive: '/Users/emegon/Downloads/craftpix-net-703342-free-pixel-art-icons-for-mine-location.zip',
        slug: 'craftpix-free-pixel-art-icons-for-mine-location',
        sourceFiles: ['License.txt', 'Icons_name.txt', 'Font.txt'],
    },
    paintIcons: {
        archive: '/Users/emegon/Downloads/craftpix-net-253495-free-paint-pixel-art-icon-pack.zip',
        slug: 'craftpix-free-paint-pixel-art-icon-pack',
        sourceFiles: ['License.txt', 'readme.txt'],
    },
    lootIcons: {
        archive: '/Users/emegon/Downloads/craftpix-net-972304-free-40-loot-icons-pixel-art.zip',
        slug: 'craftpix-free-40-loot-icons-pixel-art',
        sourceFiles: ['License.txt', 'Icons_name.txt', 'Font.txt'],
    },
    huntAnimals: {
        archive: '/Users/emegon/Downloads/craftpix-net-789196-free-top-down-hunt-animals-pixel-sprite-pack.zip',
        slug: 'craftpix-free-top-down-hunt-animals-pixel-sprite-pack',
        sourceFiles: ['License.txt', 'readme.txt', 'Free Assets Craftpix!.url'],
    },
    streetAnimals: {
        archive: '/Users/emegon/Downloads/craftpix-net-610575-free-street-animal-pixel-art-asset-pack.zip',
        slug: 'craftpix-free-street-animal-pixel-art-asset-pack',
        sourceFiles: ['license.txt', 'Font.txt', 'Free Assets Craftpix!.url'],
    },
};

const ASSETS = [
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-bush-simple-1-32x32.png',
        member: 'PNG/Assets/Bush_simple1_1.png',
        pack: 'topDownBushes',
        role: 'No-shadow simple bush for Bois de Vincennes and park-edge decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-bush-simple-2-32x32.png',
        member: 'PNG/Assets/Bush_simple2_1.png',
        pack: 'topDownBushes',
        role: 'No-shadow simple bush variant for nature-zone decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-bush-blue-flowers-32x32.png',
        member: 'PNG/Assets/Bush_blue_flowers2.png',
        pack: 'topDownBushes',
        role: 'Small flower bush candidate for park and terrace accent color.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-bush-pink-flowers-32x32.png',
        member: 'PNG/Assets/Bush_pink_flowers2.png',
        pack: 'topDownBushes',
        role: 'Small flower bush candidate for park, Marais, and terrace accent color.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-fern-1-32x32.png',
        member: 'PNG/Assets/Fern1_2.png',
        pack: 'topDownBushes',
        role: 'No-shadow fern for Bois undergrowth and Catacombes-adjacent damp routes.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-rock-1-no-shadow-64x64.png',
        member: 'PNG/Objects_separately/Rock1_1_no_shadow.png',
        pack: 'rocksAndStones',
        role: 'No-shadow top-down rock for authored scene shadows and park/cave decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-rock-2-no-shadow-32x32.png',
        member: 'PNG/Objects_separately/Rock2_3_no_shadow.png',
        pack: 'rocksAndStones',
        role: 'Small no-shadow rock for Bois service-path and cave gravel accents.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-topdown-rock-4-no-shadow-64x64.png',
        member: 'PNG/Objects_separately/Rock4_1_no_shadow.png',
        pack: 'rocksAndStones',
        role: 'Medium no-shadow rock candidate for future non-collision blockers.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-cave-rock-beige-light-64x64.png',
        member: 'PNG/Objects_separately/64/Beige_rpck_light_shadow2.png',
        pack: 'caveObjects',
        role: 'Neutral light cave rock for Catacombes decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-cave-crystal-blue-green-32x32.png',
        member: 'PNG/Objects_separately/32/crystal_blue-green_vertical2.png',
        pack: 'caveObjects',
        role: 'Small blue-green cave crystal for Catacombes clue-light accents.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-cave-crystal-white-32x32.png',
        member: 'PNG/Objects_separately/32/white_crystal_vertical2.png',
        pack: 'caveObjects',
        role: 'Small white cave crystal candidate for underground route markers.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-cave-mushroom-1-light-32x32.png',
        member: 'PNG/Objects_separately/32/mushroom1_light_shadow3.png',
        pack: 'caveObjects',
        role: 'Small mushroom for Catacombes damp-corner decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-cave-cocoon-web-128x128.png',
        member: 'PNG/Objects_separately/128/cocoon_web.png',
        pack: 'caveObjects',
        role: 'Sparse cave web/cocoon accent; held away from body-horror framing.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-forest-chanterelles-1-32x32.png',
        member: 'PNG/Assets_no_shadow/Chanterelles1.png',
        pack: 'forestObjects',
        role: 'No-shadow chanterelles for Bois de Vincennes ground detail.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-forest-mushroom-white-red-2-64x64.png',
        member: 'PNG/Assets_no_shadow/White-red_mushroom2.png',
        pack: 'forestObjects',
        role: 'No-shadow mushroom cluster for Bois detail; not gameplay-critical.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-green-zone-bench-1-45x22.png',
        member: '3 Objects/Benches/1.png',
        pack: 'greenZone',
        role: 'Small bench candidate for quais and park promenade decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-green-zone-bush-17-50x25.png',
        member: '3 Objects/Bushes/17.png',
        pack: 'greenZone',
        role: 'Low shrub candidate for civic and quay edge decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-green-zone-stone-6-70x44.png',
        member: '3 Objects/Stones/6.png',
        pack: 'greenZone',
        role: 'Low stone candidate for plaza, park, and quay edges.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-green-zone-fountain-1-72x72.png',
        member: '3 Objects/Fountain/1.png',
        pack: 'greenZone',
        role: 'Small fountain candidate for civic and park decoration.',
    },
    {
        category: 'backgrounds',
        file: 'assets/processed/backgrounds/craftpix-cloud-white-shape-2-144x33.png',
        member: 'PNG/Clouds_white/Shape2/cloud_shape2_3.png',
        pack: 'clouds',
        role: 'Small white cloud layer for decorative sky accents.',
    },
    {
        category: 'backgrounds',
        file: 'assets/processed/backgrounds/craftpix-cloud-gray-shape-2-190x46.png',
        member: 'PNG/Clouds_gray/Shape2/cloud_shape2_2.png',
        pack: 'clouds',
        role: 'Gray cloud candidate for future storm or protest mood.',
    },
    {
        category: 'backgrounds',
        file: 'assets/processed/backgrounds/craftpix-sky-clouds-02-layer-1-576x324.png',
        member: 'Clouds/Clouds 2/1.png',
        pack: 'skyClouds',
        role: 'Sky with clouds layer candidate for parallax backdrops.',
    },
    {
        category: 'backgrounds',
        file: 'assets/processed/backgrounds/craftpix-nature-04-forest-hills-backdrop-576x324.png',
        member: 'nature_4/1.png',
        pack: 'natureBackgrounds',
        role: 'Nature backdrop candidate held for far-background review.',
    },
    {
        category: 'backgrounds',
        file: 'assets/processed/backgrounds/craftpix-street-city4-pale-houses-midground-1920x1080.png',
        member: 'PNG/City4/Pale/houses_pale.png',
        pack: 'streetBackgrounds',
        role: 'Side-view pale city facade candidate; use only as non-walkable backdrop material.',
    },
    {
        category: 'backgrounds',
        file: 'assets/processed/backgrounds/craftpix-street-city4-pale-fountain-bush-midground-1920x1080.png',
        member: 'PNG/City4/Pale/fountain&bush_pale.png',
        pack: 'streetBackgrounds',
        role: 'Side-view civic fountain/bush candidate; use only as non-walkable backdrop material.',
    },
    {
        category: 'ui',
        file: 'assets/processed/ui/craftpix-mine-lantern-32x32.png',
        member: '1 Icons/Icons_04.png',
        pack: 'mineIcons',
        role: 'Lantern icon candidate for Catacombes clue or inventory marker.',
    },
    {
        category: 'ui',
        file: 'assets/processed/ui/craftpix-mine-rope-32x32.png',
        member: '1 Icons/Icons_25.png',
        pack: 'mineIcons',
        role: 'Rope icon candidate for Catacombes or quais utility clue.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-loot-feather-32x32.png',
        member: '1 Icons/Icons_11.png',
        pack: 'lootIcons',
        role: 'Feather prop candidate for pigeon-scale rewards and clues.',
    },
    {
        category: 'ui',
        file: 'assets/processed/ui/craftpix-loot-envelope-32x32.png',
        member: '1 Icons/Icons_28.png',
        pack: 'lootIcons',
        role: 'Envelope icon candidate for route, protest, and RATP message clues.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-loot-wrench-32x32.png',
        member: '1 Icons/Icons_34.png',
        pack: 'lootIcons',
        role: 'Wrench prop candidate for metro maintenance or social-stealth item.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-paint-crate-blue-32x32.png',
        member: 'PNG/Transperent/Icon27.png',
        pack: 'paintIcons',
        role: 'Blue pigment crate prop for Marais gallery decoration.',
    },
    {
        category: 'props',
        file: 'assets/processed/props/craftpix-paint-pigment-sack-32x32.png',
        member: 'PNG/Transperent/Icon34.png',
        pack: 'paintIcons',
        role: 'Pigment sack prop candidate for gallery/cafe art supplies.',
    },
    {
        category: 'enemies',
        file: 'assets/processed/enemies/craftpix-hunt-boar-idle-32x32-sheet.png',
        member: 'PNG/Without_shadow/Boar/Boar_Idle.png',
        pack: 'huntAnimals',
        role: 'Top-down boar idle sheet candidate for future Bois obstacle.',
    },
    {
        category: 'enemies',
        file: 'assets/processed/enemies/craftpix-hunt-boar-walk-32x32-sheet.png',
        member: 'PNG/Without_shadow/Boar/Boar_Walk.png',
        pack: 'huntAnimals',
        role: 'Top-down boar walk sheet candidate for future Bois obstacle.',
    },
    {
        category: 'enemies',
        file: 'assets/processed/enemies/craftpix-hunt-boar-attack-32x32-sheet.png',
        member: 'PNG/Without_shadow/Boar/Boar_Attack.png',
        pack: 'huntAnimals',
        role: 'Top-down boar attack sheet candidate held until combat or obstacle behavior exists.',
    },
    {
        category: 'characters',
        file: 'assets/processed/characters/craftpix-hunt-hare-walk-32x32-sheet.png',
        member: 'PNG/Without_shadow/Hare/Hare_Walk.png',
        pack: 'huntAnimals',
        role: 'Top-down hare walk sheet candidate for ambient Bois wildlife.',
    },
    {
        category: 'characters',
        file: 'assets/processed/characters/craftpix-hunt-fox-walk-32x32-sheet.png',
        member: 'PNG/Without_shadow/Fox/Fox_walk.png',
        pack: 'huntAnimals',
        role: 'Top-down fox walk sheet candidate for future nature-zone ambient actor.',
    },
    {
        category: 'characters',
        file: 'assets/processed/characters/craftpix-hunt-black-grouse-flight-32x32-sheet.png',
        member: 'PNG/Without_shadow/Black_grouse/Black_grouse_Flight.png',
        pack: 'huntAnimals',
        role: 'Top-down bird flight sheet candidate for distant park wildlife.',
    },
    {
        category: 'characters',
        file: 'assets/processed/characters/craftpix-street-rat-walk-32x32-sheet.png',
        member: '5 Rat/Walk.png',
        pack: 'streetAnimals',
        role: 'Compact street rat side-view walk sheet candidate for metro flavor only.',
    },
    {
        category: 'characters',
        file: 'assets/processed/characters/craftpix-street-cat-1-walk-48x48-sheet.png',
        member: '3 Cat/Walk.png',
        pack: 'streetAnimals',
        role: 'Compact street cat side-view walk sheet candidate for terrace or Marais flavor.',
    },
    {
        category: 'characters',
        file: 'assets/processed/characters/craftpix-street-dog-1-walk-48x48-sheet.png',
        member: '1 Dog/Walk.png',
        pack: 'streetAnimals',
        role: 'Compact street dog side-view walk sheet candidate for terrace or park flavor.',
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

    console.log('CraftPix batch2 asset import report');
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
        maxBuffer: 60 * 1024 * 1024,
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

## CraftPix Batch2 Free Pixel Art Packs

- Author: CraftPix.
- Source: Owner-provided local archives; general freebie source ${SOURCE_URL}.
- License: CraftPix Freebie Product License, referenced by embedded license files at ${CRAFTPIX_LICENSE_URL}.
- Approval: owner-approved for this personal non-commercial project on ${CREATED_ON}; commercial release requires renewed verification before these entries can be marked commercial-approved.
- Changes made: selected PNG files copied unchanged and renamed into project folders.
- Used in: project-approved nature props, cave accents, sky/background candidates, utility icons, gallery props, and animal/NPC candidate sheets.
- Hold notes: duplicate batch1 bridge, top-down tree, crystal, cursed-land, undead, and glassblower archives were not reimported; side-view, horror-heavy, combat, homelessness-themed, zombie, soldier, and raider packs remain held or rejected for runtime use pending explicit tone and gameplay review.
`;

    if (!text.includes('## CraftPix Batch2 Free Pixel Art Packs')) {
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
