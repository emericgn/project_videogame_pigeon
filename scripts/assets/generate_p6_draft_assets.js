#!/usr/bin/env node
/* global console, process */
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname } from 'node:path';
import { deflateSync } from 'node:zlib';

const MANIFEST_PATH = 'assets/licenses/asset_manifest.json';
const PLAYER_SOURCE_PNG_PATH =
  'assets/source/generated/player-pose-coverage-p6-22-source.png';
const PLAYER_SOURCE_JSON_PATH =
  'assets/source/generated/player-pose-coverage-p6-22-source.json';
const QUEST_SOURCE_ROOT = 'assets/source/generated/p6-23';
const CREATED_ON = '2026-06-23';
const AUTHOR =
  'Codex deterministic pixel export from project-owned P6 asset briefs';

const PLAYER_ASSETS = [
  {
    action: 'interact',
    file: 'assets/processed/characters/player-interact-48x64-sheet.png',
    frames: 4,
    height: 64,
    id: 'player-interact-48x64-sheet',
    note: 'Interact pose sheet with inspect, lean, activate, and recover beats.',
    width: 48,
  },
  {
    action: 'peck',
    file: 'assets/processed/characters/player-peck-48x64-sheet.png',
    frames: 4,
    height: 64,
    id: 'player-peck-48x64-sheet',
    note: 'Peck pose sheet for crumbs, switches, route tags, and clue taps.',
    width: 48,
  },
  {
    action: 'carry',
    file: 'assets/processed/characters/player-carry-48x64-sheet.png',
    frames: 6,
    height: 64,
    id: 'player-carry-48x64-sheet',
    note: 'Carry pose sheet with generic item-holding posture and stable pivot.',
    width: 48,
  },
  {
    action: 'success',
    file: 'assets/processed/characters/player-success-48x64-sheet.png',
    frames: 4,
    height: 64,
    id: 'player-success-48x64-sheet',
    note: 'Success pose sheet with wing lift and compact sparkle feedback.',
    width: 48,
  },
  {
    action: 'hurt-fail',
    file: 'assets/processed/characters/player-hurt-fail-48x64-sheet.png',
    frames: 4,
    height: 64,
    id: 'player-hurt-fail-48x64-sheet',
    note: 'Non-graphic hurt/fail pose sheet with brief flinch and recovery.',
    width: 48,
  },
  {
    action: 'death',
    file: 'assets/processed/characters/player-death-48x64-sheet.png',
    frames: 5,
    height: 64,
    id: 'player-death-48x64-sheet',
    note: 'Comic non-graphic death/faint pose sheet with final hold frame.',
    width: 48,
  },
];

const SETTINGS = [
  {
    id: 'bois-de-vincennes-free-party',
    label: 'Bois de Vincennes free party',
    questId: 'bois_de_vincennes_free_party',
    motifs: ['bass map', 'cables', 'speaker stacks', 'party lights'],
    palette: {
      accent: 0xd67e50,
      bg: 0x1f3140,
      dark: 0x111820,
      ground: 0x3f6f55,
      highlight: 0xdbe8b8,
      mid: 0x5f8f79,
      warning: 0xf0cf72,
    },
  },
  {
    id: 'catacombes-bass-below',
    label: 'Catacombes bass below',
    questId: 'catacombes_bass_below',
    motifs: ['bone fragment', 'candles', 'damp stone', 'signboards'],
    palette: {
      accent: 0xe0b36a,
      bg: 0x191b20,
      dark: 0x0d1014,
      ground: 0x4a4a4f,
      highlight: 0xe7dfc5,
      mid: 0x74706a,
      warning: 0xd6a94f,
    },
  },
  {
    id: 'cafe-marais-gallery-gaze',
    label: 'Le Marais cafe/gallery',
    questId: 'cafe_marais_gallery_gaze',
    motifs: ['red ribbon', 'espresso', 'plinths', 'gallery lights'],
    palette: {
      accent: 0xb84d45,
      bg: 0x5a3b43,
      dark: 0x1d2732,
      ground: 0xb88458,
      highlight: 0xffe0a3,
      mid: 0xd8a866,
      warning: 0xf0cf72,
    },
  },
  {
    id: 'river-quais-fanfare-signal',
    label: 'Seine fanfare signal',
    questId: 'river_quais_fanfare_signal',
    motifs: ['score pages', 'quay stone', 'horn cues', 'river marks'],
    palette: {
      accent: 0x2f6f99,
      bg: 0x66889a,
      dark: 0x243448,
      ground: 0x9b8e76,
      highlight: 0xf4efe0,
      mid: 0x6f7480,
      warning: 0xf0cf72,
    },
  },
  {
    id: 'street-terrasses-table-republic',
    label: 'Terrasses table republic',
    questId: 'street_terrasses_table_republic',
    motifs: ['chalkboards', 'umbrellas', 'table stands', 'tray blockers'],
    palette: {
      accent: 0xb84d45,
      bg: 0x6a897f,
      dark: 0x1d2732,
      ground: 0x8d806c,
      highlight: 0xfff8e8,
      mid: 0xd8a866,
      warning: 0xd6a94f,
    },
  },
  {
    id: 'stalingrad-crumb-constitution',
    label: 'Stalingrad crumb constitution',
    questId: 'stalingrad_crumb_constitution',
    motifs: ['route scraps', 'broken screens', 'benches', 'cleaner spray'],
    palette: {
      accent: 0x4e8fa8,
      bg: 0x29343f,
      dark: 0x111820,
      ground: 0x4e5968,
      highlight: 0xe7dfc5,
      mid: 0x6f7480,
      warning: 0xd6a94f,
    },
  },
  {
    id: 'ratp-controller-checkpoint',
    label: 'RATP controller checkpoint',
    questId: 'ratp_controller_checkpoint',
    motifs: ['decoy ticket', 'validators', 'cones', 'route tags'],
    palette: {
      accent: 0x2f6f66,
      bg: 0x232a34,
      dark: 0x111820,
      ground: 0x303946,
      highlight: 0xe7dfc5,
      mid: 0x4e5968,
      warning: 0xf0cf72,
    },
  },
  {
    id: 'republique-president-strike',
    label: 'Republique president strike',
    questId: 'republique_president_strike',
    motifs: ['route tags', 'banners', 'signal cart', 'crowd openings'],
    palette: {
      accent: 0xc84f55,
      bg: 0x56606d,
      dark: 0x1d2732,
      ground: 0x7f7a6d,
      highlight: 0xfff8e8,
      mid: 0x9a5d6c,
      warning: 0xf0cf72,
    },
  },
];

function main() {
  const writtenAssets = [];
  const playerImages = [];

  for (const asset of PLAYER_ASSETS) {
    const image = renderPlayerSheet(asset);
    writePngFile(asset.file, image);
    playerImages.push({ asset, image });
    writtenAssets.push({
      ...asset,
      atlasGroup: 'player-draft-poses',
      author: 'OpenAI image generation concept refined by Codex deterministic pixel export',
      category: 'characters',
      kind: 'player-pose-sheet',
      modified: true,
      modifications:
        'Processed and redrawn into exact transparent 48x64 frame sheets with alpha cleanup, fixed pivots, and palette/outline alignment.',
      outputHeight: asset.height,
      outputWidth: asset.width * asset.frames,
      sourceFile: PLAYER_SOURCE_PNG_PATH,
    });
  }

  writePngFile(PLAYER_SOURCE_PNG_PATH, renderPlayerSourceOverview(playerImages));

  for (const setting of SETTINGS) {
    const packAssets = createSettingAssets(setting);
    const settingWrittenAssets = [];
    for (const asset of packAssets) {
      writePngFile(asset.file, asset.image);
      const manifestAsset = {
        ...asset,
        atlasGroup: `${setting.id}-draft-pack`,
        image: undefined,
        modified: false,
        modifications: '',
        sourceFile: `${QUEST_SOURCE_ROOT}/${setting.id}/source.json`,
      };
      writtenAssets.push(manifestAsset);
      settingWrittenAssets.push(manifestAsset);
    }
    writePngFile(
      `${QUEST_SOURCE_ROOT}/${setting.id}/source-preview.png`,
      renderSettingSourcePreview(setting),
    );
    writeSettingSourceMetadata(setting, settingWrittenAssets);
  }

  const assetSummaries = writtenAssets.map((asset) => {
    const stats = statSync(asset.file);
    return {
      atlas_group: asset.atlasGroup,
      category: asset.category,
      file: asset.file,
      height: asset.outputHeight,
      id: asset.id,
      kind: asset.kind,
      notes: asset.note,
      quest_id: asset.questId,
      sha256: sha256(asset.file),
      size_bytes: stats.size,
      status: 'draft-unapproved',
      width: asset.outputWidth,
    };
  });

  writeSourceMetadata(PLAYER_SOURCE_JSON_PATH, {
    asset_family: 'p6-player-pose-coverage',
    assets: assetSummaries.filter(
      (asset) => asset.atlas_group === 'player-draft-poses',
    ),
    frame_contract: {
      frame_rect_order: 'left-to-right',
      normalized_pivot: {
        x: 0.5,
        y: 0.76,
      },
      pixel_pivot: {
        x: 24,
        y: 49,
      },
    },
    purpose:
      'P6.22 remaining player pose coverage for interact, peck, carry, success, hurt/fail, and death/faint.',
  });
  writeSourceMetadata(`${QUEST_SOURCE_ROOT}/source-index.json`, {
    asset_family: 'p6-per-setting-quest-pack-coverage',
    assets: assetSummaries.filter(
      (asset) => asset.atlas_group !== 'player-draft-poses',
    ),
    performance_budgets: createPerformanceBudgets(assetSummaries),
    purpose:
      'P6.23 per-setting generated-original draft asset packs for the quest bible settings.',
    settings: SETTINGS.map((setting) => ({
      atlas_group: `${setting.id}-draft-pack`,
      label: setting.label,
      motifs: setting.motifs,
      quest_id: setting.questId,
    })),
  });

  updateManifest(writtenAssets);
  console.log(`Generated ${writtenAssets.length} P6 draft assets.`);
}

function renderPlayerSheet(asset) {
  const image = new RgbaImage(asset.width * asset.frames, asset.height);

  for (let frame = 0; frame < asset.frames; frame += 1) {
    drawPlayerFrame(image, frame * asset.width, asset.width, asset.height, {
      action: asset.action,
      frame,
      frames: asset.frames,
    });
  }

  return image;
}

function renderPlayerSourceOverview(playerImages) {
  const width = Math.max(...playerImages.map(({ image }) => image.width));
  const height = playerImages.reduce((total, { image }) => total + image.height, 0);
  const overview = new RgbaImage(width, height);
  let offsetY = 0;

  for (const { image } of playerImages) {
    overview.blit(image, 0, offsetY);
    offsetY += image.height;
  }

  return overview;
}

function drawPlayerFrame(image, originX, frameWidth, frameHeight, pose) {
  const scale = frameWidth === 48 ? 1.22 : 1;
  const cx = originX + Math.floor(frameWidth / 2);
  const groundY = frameHeight === 64 ? 55 : 42;
  const bob = pose.frame % 2 === 0 ? 0 : -1;
  const lean = getPoseLean(pose);
  const bodyX = cx + lean;
  const bodyY = groundY - Math.round(17 * scale) + bob;
  const headX = bodyX + Math.round(getHeadOffset(pose) * scale);
  const headY = bodyY - Math.round(13 * scale) + getHeadDrop(pose);
  const ink = 0x1d2732;
  const feather = pose.action === 'hurt-fail' ? 0x7f8792 : 0x87909b;
  const featherLight = 0xa9b1bb;
  const wing = 0x596879;
  const scarf = 0xb84d45;
  const satchel = 0x8b5a3c;
  const beak = 0xe0a23a;
  const foot = 0xd67e50;

  if (pose.action === 'dash-roll') {
    const alpha = 112 + pose.frame * 14;
    image.fillRect(originX + 3, groundY - 23, 16, 2, 0xfff8e8, alpha);
    image.fillRect(originX + 2, groundY - 15, 20, 2, 0xd6a94f, 108);
    image.fillRect(originX + 5, groundY - 8, 12, 2, 0xffffff, 80);
  }

  image.fillEllipse(cx, groundY + 1, Math.round(11 * scale), 3, 0x111820, 72);

  if (pose.action === 'death') {
    drawDeathPose(image, bodyX, bodyY, scale);
    return;
  }

  image.fillEllipse(
    bodyX - Math.round(1 * scale),
    bodyY + Math.round(2 * scale),
    Math.round(11 * scale),
    Math.round(13 * scale),
    ink,
  );
  image.fillEllipse(
    bodyX,
    bodyY + Math.round(1 * scale),
    Math.round(9 * scale),
    Math.round(11 * scale),
    feather,
  );
  image.fillRect(
    bodyX - Math.round(3 * scale),
    bodyY - Math.round(9 * scale),
    Math.round(8 * scale),
    Math.max(2, Math.round(2 * scale)),
    featherLight,
    180,
  );

  const wingLift = pose.action === 'success' ? -10 - pose.frame : 0;
  image.fillEllipse(
    bodyX - Math.round(5 * scale),
    bodyY + Math.round(5 * scale) + wingLift,
    Math.round(6 * scale),
    Math.round(9 * scale),
    ink,
  );
  image.fillEllipse(
    bodyX - Math.round(5 * scale),
    bodyY + Math.round(4 * scale) + wingLift,
    Math.round(4 * scale),
    Math.round(7 * scale),
    wing,
  );

  if (pose.action === 'carry') {
    image.fillRect(
      bodyX + Math.round(4 * scale),
      bodyY + Math.round(7 * scale),
      Math.round(8 * scale),
      Math.round(8 * scale),
      ink,
    );
    image.fillRect(
      bodyX + Math.round(5 * scale),
      bodyY + Math.round(8 * scale),
      Math.round(6 * scale),
      Math.round(6 * scale),
      satchel,
    );
    image.fillRect(bodyX + Math.round(6 * scale), bodyY + 10, 4, 2, 0xf0cf72);
  } else {
    image.fillRect(
      bodyX + Math.round(3 * scale),
      bodyY + Math.round(8 * scale),
      Math.round(7 * scale),
      Math.round(9 * scale),
      ink,
    );
    image.fillRect(
      bodyX + Math.round(4 * scale),
      bodyY + Math.round(9 * scale),
      Math.round(5 * scale),
      Math.round(7 * scale),
      satchel,
    );
  }

  image.fillEllipse(headX, headY, Math.round(8 * scale), Math.round(8 * scale), ink);
  image.fillEllipse(
    headX,
    headY,
    Math.round(6 * scale),
    Math.round(6 * scale),
    featherLight,
  );
  image.fillRect(headX - Math.round(2 * scale), headY - Math.round(6 * scale), 5, 2, 0xffffff, 120);

  const beakDown = pose.action === 'peck' || (pose.action === 'interact' && pose.frame > 0);
  if (beakDown) {
    image.fillTriangle(headX + 5, headY + 1, headX + 14, headY + 5, headX + 5, headY + 7, ink);
    image.fillTriangle(headX + 6, headY + 2, headX + 13, headY + 5, headX + 6, headY + 6, beak);
  } else {
    image.fillTriangle(headX + 5, headY - 2, headX + 15, headY + 1, headX + 5, headY + 4, ink);
    image.fillTriangle(headX + 6, headY - 1, headX + 14, headY + 1, headX + 6, headY + 3, beak);
  }

  const eyeColor = pose.action === 'hurt-fail' && pose.frame > 0 ? 0xffffff : 0x111820;
  image.fillRect(headX + 2, headY - 3, 2, 2, eyeColor);
  if (pose.action === 'hurt-fail' && pose.frame > 0) {
    image.fillRect(headX + 1, headY - 4, 4, 1, ink);
  }

  image.fillRect(bodyX - 4, bodyY - 8, Math.round(10 * scale), 2, scarf);
  image.fillRect(bodyX + 3, bodyY - 6, 3, 5, scarf);

  const legOffset = pose.action === 'dash-roll' ? pose.frame % 3 : pose.frame % 2;
  image.fillRect(bodyX - 5, groundY - 7 + legOffset, 2, 8, foot);
  image.fillRect(bodyX + 3, groundY - 6 - legOffset, 2, 7, foot);
  image.fillRect(bodyX - 7, groundY, 5, 2, foot);
  image.fillRect(bodyX + 2, groundY, 5, 2, foot);

  drawPoseExtra(image, originX, frameWidth, frameHeight, pose, {
    bodyX,
    bodyY,
    cx,
    groundY,
    headX,
    headY,
  });
}

function getPoseLean(pose) {
  if (pose.action === 'interact') return pose.frame === 0 ? 0 : 2 + pose.frame;
  if (pose.action === 'peck') return 2;
  if (pose.action === 'hurt-fail') return pose.frame === 0 ? 0 : -2 - pose.frame;
  if (pose.action === 'dash-roll') return 4 - (pose.frame % 3);
  return 0;
}

function getHeadOffset(pose) {
  if (pose.action === 'peck') return 4 + pose.frame;
  if (pose.action === 'interact') return 2 + pose.frame;
  if (pose.action === 'hurt-fail') return -1;
  return 2;
}

function getHeadDrop(pose) {
  if (pose.action === 'peck') return 4 + pose.frame;
  if (pose.action === 'interact' && pose.frame > 1) return 2;
  if (pose.action === 'hurt-fail') return pose.frame;
  return 0;
}

function drawPoseExtra(image, originX, frameWidth, _frameHeight, pose, anchors) {
  const { bodyX, bodyY, cx, groundY, headX, headY } = anchors;
  if (pose.action === 'interact') {
    const x = originX + frameWidth - 8;
    image.fillRect(x, groundY - 24, 5, 18, 0x1d2732);
    image.fillRect(x + 1, groundY - 23, 3, 16, 0xd6a94f);
    if (pose.frame >= 2) {
      drawSpark(image, x + 2, groundY - 28, 0xf0cf72);
    }
  }
  if (pose.action === 'peck') {
    image.fillRect(headX + 8, headY + 7, 2, 2, 0xf0cf72);
    image.fillRect(headX + 13, headY + 8, 2, 2, 0xd8a866);
  }
  if (pose.action === 'success') {
    drawSpark(image, bodyX + 12, bodyY - 16, 0xf0cf72);
    drawSpark(image, bodyX - 12, bodyY - 12, 0xffffff);
  }
  if (pose.action === 'hurt-fail') {
    image.fillRect(cx + 10, groundY - 34, 2, 2, 0xf0cf72);
    image.fillRect(cx + 13, groundY - 31, 2, 2, 0xf0cf72);
    image.fillRect(cx + 8, groundY - 29, 2, 2, 0xf0cf72);
  }
}

function drawDeathPose(image, bodyX, bodyY, scale) {
  const ink = 0x1d2732;
  image.fillEllipse(bodyX, bodyY + Math.round(9 * scale), Math.round(12 * scale), Math.round(7 * scale), ink);
  image.fillEllipse(bodyX, bodyY + Math.round(8 * scale), Math.round(10 * scale), Math.round(5 * scale), 0x87909b);
  image.fillEllipse(bodyX + Math.round(10 * scale), bodyY + Math.round(4 * scale), Math.round(6 * scale), Math.round(5 * scale), ink);
  image.fillEllipse(bodyX + Math.round(10 * scale), bodyY + Math.round(4 * scale), Math.round(4 * scale), Math.round(3 * scale), 0xa9b1bb);
  image.fillRect(bodyX + Math.round(8 * scale), bodyY + 3, 5, 1, ink);
  image.fillRect(bodyX + Math.round(10 * scale), bodyY + 1, 1, 5, ink);
  image.fillTriangle(bodyX + 14, bodyY + 3, bodyX + 21, bodyY + 5, bodyX + 14, bodyY + 7, 0xe0a23a);
  image.fillRect(bodyX - 8, bodyY + 14, 4, 2, 0xd67e50);
  image.fillRect(bodyX + 2, bodyY + 15, 4, 2, 0xd67e50);
}

function createSettingAssets(setting) {
  return [
    {
      category: 'tilesets',
      file: `assets/processed/tilesets/${setting.id}-tileset-32x32.png`,
      id: `${setting.id}-tileset-32x32`,
      image: renderTileset(setting),
      kind: 'tiles',
      note: `${setting.label} draft tile materials for walkable, trim, hazard, and route language.`,
      outputHeight: 64,
      outputWidth: 256,
      questId: setting.questId,
    },
    {
      category: 'props',
      file: `assets/processed/props/${setting.id}-props-64x64-sheet.png`,
      id: `${setting.id}-props-64x64-sheet`,
      image: renderLargeProps(setting),
      kind: 'props',
      note: `${setting.label} draft local prop sheet for landmark and dressing objects.`,
      outputHeight: 64,
      outputWidth: 256,
      questId: setting.questId,
    },
    {
      category: 'backgrounds',
      file: `assets/processed/backgrounds/${setting.id}-background-far-960x270.png`,
      id: `${setting.id}-background-far-960x270`,
      image: renderFarBackground(setting),
      kind: 'background-far',
      note: `${setting.label} draft far background concept layer.`,
      outputHeight: 270,
      outputWidth: 960,
      questId: setting.questId,
    },
    {
      category: 'backgrounds',
      file: `assets/processed/backgrounds/${setting.id}-background-mid-960x270.png`,
      id: `${setting.id}-background-mid-960x270`,
      image: renderMidBackground(setting),
      kind: 'background-mid',
      note: `${setting.label} draft mid background concept layer.`,
      outputHeight: 270,
      outputWidth: 960,
      questId: setting.questId,
    },
    {
      category: 'backgrounds',
      file: `assets/processed/backgrounds/${setting.id}-foreground-layer-960x270.png`,
      id: `${setting.id}-foreground-layer-960x270`,
      image: renderForeground(setting),
      kind: 'foreground',
      note: `${setting.label} draft sparse foreground framing layer with gameplay visibility gaps.`,
      outputHeight: 270,
      outputWidth: 960,
      questId: setting.questId,
    },
    {
      category: 'props',
      file: `assets/processed/props/${setting.id}-blockers-64x64-sheet.png`,
      id: `${setting.id}-blockers-64x64-sheet`,
      image: renderLargeBlockers(setting),
      kind: 'blockers',
      note: `${setting.label} draft blocker silhouettes and collision-authoring references.`,
      outputHeight: 64,
      outputWidth: 256,
      questId: setting.questId,
    },
    {
      category: 'enemies',
      file: `assets/processed/enemies/${setting.id}-social-obstacles-32x48-sheet.png`,
      id: `${setting.id}-social-obstacles-32x48-sheet`,
      image: renderSocialObstacles(setting),
      kind: 'social-obstacles',
      note: `${setting.label} draft NPC/social pressure silhouettes for obstacle planning.`,
      outputHeight: 48,
      outputWidth: 256,
      questId: setting.questId,
    },
    {
      category: 'puzzles',
      file: `assets/processed/puzzles/${setting.id}-quest-objects-64x64-sheet.png`,
      id: `${setting.id}-quest-objects-64x64-sheet`,
      image: renderLargeQuestObjects(setting),
      kind: 'quest-objects',
      note: `${setting.label} draft quest-object states and pickup silhouettes.`,
      outputHeight: 64,
      outputWidth: 256,
      questId: setting.questId,
    },
    {
      category: 'vfx',
      file: `assets/processed/vfx/${setting.id}-quest-vfx-32x32-sheet.png`,
      id: `${setting.id}-quest-vfx-32x32-sheet`,
      image: renderVfx(setting),
      kind: 'vfx',
      note: `${setting.label} draft compact feedback VFX sheet.`,
      outputHeight: 32,
      outputWidth: 256,
      questId: setting.questId,
    },
    {
      category: 'ui',
      file: `assets/processed/ui/${setting.id}-quest-icons-32x32-sheet.png`,
      id: `${setting.id}-quest-icons-32x32-sheet`,
      image: renderUi(setting),
      kind: 'ui-icons',
      note: `${setting.label} draft map, marker, inventory, and route-state icons.`,
      outputHeight: 32,
      outputWidth: 256,
      questId: setting.questId,
    },
  ];
}

function renderTileset(setting) {
  const image = new RgbaImage(256, 64);
  for (let i = 0; i < 8; i += 1) {
    const x = (i % 4) * 32;
    const y = Math.floor(i / 4) * 32;
    drawTileCell(image, x, y, setting, i);
  }
  return image;
}

function drawTileCell(image, x, y, setting, index) {
  const p = setting.palette;
  image.fillRect(x, y, 32, 32, index % 2 === 0 ? p.ground : shade(p.ground, -18));
  image.strokeRect(x, y, 32, 32, shade(p.dark, 12));
  if (index === 1 || index === 5) {
    image.fillRect(x, y + 24, 32, 4, p.accent, 160);
  }
  if (index === 2 || index === 6) {
    image.fillRect(x + 4, y + 4, 24, 5, p.highlight, 120);
    image.fillRect(x + 6, y + 17, 18, 3, p.dark, 72);
  }
  if (index === 3) {
    image.fillRect(x + 4, y + 6, 24, 3, p.warning);
    image.fillRect(x + 4, y + 18, 24, 3, p.warning);
  }
  if (index === 4) {
    for (let px = x + 4; px < x + 30; px += 8) {
      image.fillRect(px, y + 7 + ((px + y) % 10), 3, 11, p.mid, 180);
    }
  }
  if (index === 7) {
    image.fillRect(x + 4, y + 4, 24, 24, p.dark, 90);
    image.fillRect(x + 8, y + 8, 16, 16, p.accent, 180);
  }
}

function renderLargeProps(setting) {
  const image = new RgbaImage(256, 64);
  for (let i = 0; i < 4; i += 1) {
    const x = i * 64;
    drawPropIcon(image, x + 16, 10, setting, i);
    drawPropIcon(image, x + 8, 28, setting, i + 4);
    image.strokeRect(x + 1, 1, 62, 62, setting.palette.dark, 80);
  }
  return image;
}

function drawPropIcon(image, x, y, setting, index) {
  const p = setting.palette;
  image.fillEllipse(x + 16, y + 27, 10, 2, p.dark, 70);
  const shapeColor = [p.accent, p.mid, p.highlight, p.warning][index % 4];
  if (index % 4 === 0) {
    image.fillRect(x + 8, y + 8, 16, 14, p.dark);
    image.fillRect(x + 10, y + 10, 12, 10, shapeColor);
    image.fillRect(x + 13, y + 13, 6, 3, p.highlight, 140);
  } else if (index % 4 === 1) {
    image.fillRect(x + 6, y + 17, 20, 4, p.dark);
    image.fillRect(x + 8, y + 10, 16, 8, shapeColor);
    image.fillRect(x + 12, y + 6, 8, 4, p.highlight);
  } else if (index % 4 === 2) {
    image.fillTriangle(x + 16, y + 5, x + 25, y + 23, x + 7, y + 23, p.dark);
    image.fillTriangle(x + 16, y + 8, x + 22, y + 21, x + 10, y + 21, shapeColor);
  } else {
    image.fillRect(x + 12, y + 5, 8, 20, p.dark);
    image.fillRect(x + 14, y + 7, 4, 16, shapeColor);
    image.fillRect(x + 8, y + 11, 16, 3, p.highlight, 140);
  }
}

function renderLargeBlockers(setting) {
  const image = new RgbaImage(256, 64);
  for (let i = 0; i < 4; i += 1) {
    const x = i * 64;
    const p = setting.palette;
    image.fillEllipse(x + 32, 57, 23, 5, p.dark, 76);
    image.fillRect(x + 11, 42, 42, 10, p.dark);
    image.fillRect(x + 14, 24, 36, 18, i % 2 === 0 ? p.mid : p.accent);
    image.fillRect(x + 20, 12, 24, 12, i % 3 === 0 ? p.warning : p.highlight);
    image.fillRect(x + 12, 7, 6, 45, p.dark);
    image.fillRect(x + 47, 7, 6, 45, p.dark);
    image.fillRect(x + 21, 31, 22, 4, p.highlight, 150);
    image.strokeRect(x + 1, 1, 62, 62, p.dark, 80);
  }
  return image;
}

function renderSocialObstacles(setting) {
  const image = new RgbaImage(256, 48);
  for (let i = 0; i < 8; i += 1) {
    drawPerson(image, i * 32 + 16, 42, setting.palette, i);
  }
  return image;
}

function drawPerson(image, cx, groundY, p, index) {
  const coat = [p.accent, p.mid, p.warning, shade(p.mid, -22)][index % 4];
  image.fillEllipse(cx, groundY + 1, 10, 2, p.dark, 76);
  image.fillRect(cx - 8, groundY - 27, 16, 22, p.dark);
  image.fillRect(cx - 6, groundY - 25, 12, 18, coat);
  image.fillEllipse(cx, groundY - 34, 8, 7, p.dark);
  image.fillRect(cx - 5, groundY - 37, 10, 8, 0xe6b181);
  image.fillRect(cx - 9, groundY - 42, 18, 4, index % 2 === 0 ? p.warning : p.dark);
  image.fillRect(cx - 6, groundY - 5, 4, 7, p.dark);
  image.fillRect(cx + 2, groundY - 5, 4, 7, p.dark);
  if (index % 3 === 0) {
    image.fillRect(cx + 8, groundY - 23, 5, 13, p.highlight);
  }
}

function renderLargeQuestObjects(setting) {
  const image = new RgbaImage(256, 64);
  for (let i = 0; i < 4; i += 1) {
    const x = i * 64;
    const p = setting.palette;
    image.fillEllipse(x + 32, 56, 16, 4, p.dark, 72);
    if (i === 0) {
      image.fillRect(x + 16, 22, 32, 20, p.highlight);
      image.strokeRect(x + 16, 22, 32, 20, p.dark);
      image.fillRect(x + 22, 28, 20, 4, p.accent);
      image.fillRect(x + 22, 35, 14, 3, p.mid);
    } else if (i === 1) {
      image.fillEllipse(x + 32, 31, 17, 17, p.dark);
      image.fillEllipse(x + 32, 31, 12, 12, p.warning);
      image.fillRect(x + 30, 9, 4, 18, p.highlight);
      image.fillRect(x + 25, 46, 14, 4, p.dark);
    } else if (i === 2) {
      image.fillRect(x + 19, 13, 26, 38, p.dark);
      image.fillRect(x + 22, 17, 20, 30, p.accent);
      image.fillRect(x + 25, 22, 14, 4, p.highlight);
      image.fillRect(x + 25, 34, 14, 3, p.warning);
    } else {
      image.fillTriangle(x + 32, 9, x + 51, 50, x + 13, 50, p.dark);
      image.fillTriangle(x + 32, 15, x + 45, 46, x + 19, 46, p.mid);
      image.fillRect(x + 25, 29, 14, 6, p.warning);
    }
    image.strokeRect(x + 1, 1, 62, 62, p.dark, 80);
  }
  return image;
}

function renderVfx(setting) {
  const image = new RgbaImage(256, 32);
  for (let i = 0; i < 8; i += 1) {
    const x = i * 32;
    const p = setting.palette;
    if (i % 4 === 0) {
      image.strokeRect(x + 7, 7, 18, 18, p.accent);
      image.strokeRect(x + 11, 11, 10, 10, p.highlight);
    } else if (i % 4 === 1) {
      image.fillRect(x + 7, 15, 18, 2, p.highlight);
      image.fillRect(x + 11, 11, 10, 2, p.warning);
      image.fillRect(x + 12, 20, 8, 2, p.accent);
    } else if (i % 4 === 2) {
      drawSpark(image, x + 16, 16, p.warning);
      drawSpark(image, x + 22, 10, p.highlight);
    } else {
      image.fillTriangle(x + 7, 16, x + 25, 7, x + 20, 25, p.accent);
      image.fillRect(x + 13, 14, 12, 3, p.highlight);
    }
  }
  return image;
}

function renderUi(setting) {
  const image = new RgbaImage(256, 32);
  for (let i = 0; i < 8; i += 1) {
    const x = i * 32;
    const p = setting.palette;
    image.fillEllipse(x + 16, 16, 13, 13, p.dark);
    image.fillEllipse(x + 16, 16, 10, 10, i % 2 === 0 ? p.bg : p.mid);
    if (i % 4 === 0) {
      image.fillRect(x + 15, 8, 2, 15, p.highlight);
      image.fillRect(x + 11, 12, 10, 2, p.warning);
    } else if (i % 4 === 1) {
      image.fillTriangle(x + 16, 7, x + 24, 23, x + 8, 23, p.warning);
    } else if (i % 4 === 2) {
      image.fillRect(x + 10, 11, 12, 9, p.highlight);
      image.strokeRect(x + 10, 11, 12, 9, p.dark);
    } else {
      drawSpark(image, x + 16, 16, p.accent);
    }
  }
  return image;
}

function renderFarBackground(setting) {
  const image = new RgbaImage(960, 270);
  const p = setting.palette;
  image.fillRect(0, 0, 960, 270, p.bg);
  image.fillRect(0, 182, 960, 88, shade(p.ground, -8));
  image.fillRect(0, 156, 960, 26, shade(p.ground, -28));
  for (let x = 30; x < 960; x += 120) {
    image.fillRect(x, 86 + ((x / 30) % 3) * 7, 70, 66, shade(p.mid, -24), 150);
    image.fillRect(x + 8, 98, 18, 7, p.highlight, 45);
    image.fillRect(x + 35, 122, 26, 6, p.warning, 52);
  }
  return image;
}

function renderMidBackground(setting) {
  const image = new RgbaImage(960, 270);
  const p = setting.palette;
  image.fillRect(0, 0, 960, 270, 0x000000, 0);
  image.fillRect(0, 170, 960, 100, p.ground, 180);
  image.fillRect(0, 150, 960, 20, shade(p.ground, -25), 190);
  for (let x = 60; x < 960; x += 160) {
    image.fillRect(x, 178, 58, 7, p.dark, 82);
    image.fillRect(x + 16, 158, 24, 20, p.accent, 130);
  }
  for (let x = 0; x < 960; x += 64) {
    image.fillRect(x + 12, 215 + ((x / 64) % 2) * 8, 38, 4, p.highlight, 60);
  }
  return image;
}

function renderForeground(setting) {
  const image = new RgbaImage(960, 270);
  const p = setting.palette;
  for (let x = 0; x < 960; x += 96) {
    image.fillRect(x, 0, 52, 28, p.dark, 90);
    image.fillRect(x + 16, 28, 8, 64, p.dark, 80);
  }
  for (let x = 24; x < 960; x += 128) {
    image.fillRect(x, 238, 72, 18, p.dark, 72);
    image.fillRect(x + 18, 226, 32, 12, p.accent, 100);
  }
  return image;
}

function drawSpark(image, cx, cy, color) {
  image.fillRect(cx - 1, cy - 6, 2, 12, color);
  image.fillRect(cx - 6, cy - 1, 12, 2, color);
  image.fillRect(cx - 3, cy - 3, 2, 2, 0xffffff);
  image.fillRect(cx + 2, cy + 2, 2, 2, 0xffffff);
}

function createPerformanceBudgets(assetSummaries) {
  const byGroup = new Map();
  for (const asset of assetSummaries) {
    const group = asset.atlas_group;
    if (!byGroup.has(group)) {
      byGroup.set(group, { assets: 0, bytes: 0, largest_asset_bytes: 0 });
    }
    const item = byGroup.get(group);
    item.assets += 1;
    item.bytes += asset.size_bytes;
    item.largest_asset_bytes = Math.max(item.largest_asset_bytes, asset.size_bytes);
  }

  return [...byGroup.entries()].map(([atlas_group, stats]) => ({
    atlas_group,
    actual_draft_assets: stats.assets,
    actual_draft_bytes: stats.bytes,
    actual_largest_asset_bytes: stats.largest_asset_bytes,
    budget_bytes_before_approval: atlas_group === 'player-draft-poses' ? 32_000 : 240_000,
    notes:
      'Draft pack budget is for repository review only. Runtime atlas budgets apply only after owner approval and visual-theme wiring.',
  }));
}

function renderSettingSourcePreview(setting) {
  const image = new RgbaImage(320, 192);
  const p = setting.palette;
  image.fillRect(0, 0, 320, 192, p.bg);
  image.fillRect(0, 126, 320, 66, p.ground);
  image.fillRect(0, 116, 320, 10, shade(p.ground, -25));
  for (let x = 20; x < 320; x += 70) {
    image.fillRect(x, 48, 44, 58, shade(p.mid, -20), 190);
    image.fillRect(x + 6, 62, 12, 6, p.highlight, 85);
    image.fillRect(x + 24, 82, 14, 5, p.warning, 90);
  }
  for (let i = 0; i < 6; i += 1) {
    drawPropIcon(image, 16 + i * 45, 128, setting, i);
  }
  for (let i = 0; i < 3; i += 1) {
    drawPerson(image, 218 + i * 26, 178, p, i);
  }
  drawSpark(image, 292, 42, p.warning);
  image.strokeRect(1, 1, 318, 190, p.dark);
  return image;
}

function writeSettingSourceMetadata(setting, assets) {
  const summaries = assets.map((asset) => ({
    atlas_group: asset.atlasGroup,
    category: asset.category,
    file: asset.file,
    height: asset.outputHeight,
    id: asset.id,
    kind: asset.kind,
    notes: asset.note,
    quest_id: asset.questId,
    sha256: sha256(asset.file),
    size_bytes: statSync(asset.file).size,
    status: 'draft-unapproved',
    width: asset.outputWidth,
  }));

  writeSourceMetadata(`${QUEST_SOURCE_ROOT}/${setting.id}/source.json`, {
    asset_family: 'p6-per-setting-quest-pack',
    atlas_groups: [
      {
        id: `${setting.id}-environment-atlas`,
        planned_files: [
          `assets/atlases/quest-bible/${setting.id}/${setting.id}-environment-atlas.png`,
          `assets/atlases/quest-bible/${setting.id}/${setting.id}-environment-atlas.json`,
        ],
      },
      {
        id: `${setting.id}-social-atlas`,
        planned_files: [
          `assets/atlases/quest-bible/${setting.id}/${setting.id}-social-atlas.png`,
          `assets/atlases/quest-bible/${setting.id}/${setting.id}-social-atlas.json`,
        ],
      },
      {
        id: `${setting.id}-feedback-ui-atlas`,
        planned_files: [
          `assets/atlases/quest-bible/${setting.id}/${setting.id}-feedback-ui-atlas.png`,
          `assets/atlases/quest-bible/${setting.id}/${setting.id}-feedback-ui-atlas.json`,
        ],
      },
    ],
    assets: summaries,
    label: setting.label,
    motifs: setting.motifs,
    performance_budget: {
      draft_pack_bytes: summaries.reduce((total, asset) => total + asset.size_bytes, 0),
      lazy_load_target: true,
      runtime_budget_bytes_before_audio: 256_000,
      runtime_note:
        'Draft pack is not runtime-loaded. If approved later, load per setting and keep atlas pages at or below 2048x2048.',
    },
    preview: `${QUEST_SOURCE_ROOT}/${setting.id}/source-preview.png`,
    purpose: `P6.23 generated-original draft asset pack for ${setting.label}.`,
    quest_id: setting.questId,
  });
}

function writeSourceMetadata(path, payload) {
  ensureDir(dirname(path));
  writeFileSync(
    path,
    `${JSON.stringify(
      {
        ...payload,
        authoring_method:
          'Deterministic pixel-shape export by Codex using only project-owned briefs and repository documentation.',
        created_on: CREATED_ON,
        external_references_used: false,
        generator: 'scripts/assets/generate_p6_draft_assets.js',
        license: 'project-owned-generated-original',
        status: 'draft-unapproved',
      },
      null,
      2,
    )}\n`,
  );
}

function updateManifest(assets) {
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'));
  const existing = new Map(manifest.assets.map((entry, index) => [entry.id, index]));

  for (const asset of assets) {
    const frameNote = asset.frames
      ? `${asset.frames} frames; sheet ${asset.outputWidth}x${asset.outputHeight}. `
      : '';
    const entry = {
      approved_for_commercial_use: false,
      approved_for_project_use: false,
      author: asset.author ?? AUTHOR,
      category: asset.category,
      file: asset.file,
      id: asset.id,
      license: 'project-owned-generated-original',
      license_verified_from:
        'Generated source metadata recorded under assets/source/generated.',
      modified: asset.modified,
      modifications: asset.modifications,
      notes: `${asset.note} ${frameNote}${
        asset.kind === 'player-pose-sheet'
          ? 'Frame rects are left-to-right with a 48x64 frame, normalized pivot (0.5, 0.76), and pixel pivot about (24, 49).'
          : ''
      } Generated-original draft only; not wired into gameplay and not commercially approved until owner review. Atlas group: ${asset.atlasGroup}. sha256:${sha256(asset.file)}`,
      requires_attribution: false,
      owner_approval_reference: '',
      project_use_scope: '',
      source_file: asset.sourceFile,
      source_type: 'generated',
      source_url: '',
    };

    if (existing.has(entry.id)) {
      manifest.assets[existing.get(entry.id)] = entry;
    } else {
      manifest.assets.push(entry);
    }
  }

  writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
}

function writePngFile(path, image) {
  ensureDir(dirname(path));
  writeFileSync(path, encodePng(image.width, image.height, image.data));
}

function ensureDir(path) {
  if (!existsSync(path)) {
    mkdirSync(path, { recursive: true });
  }
}

function sha256(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

function shade(color, delta) {
  const r = clamp(((color >> 16) & 255) + delta);
  const g = clamp(((color >> 8) & 255) + delta);
  const b = clamp((color & 255) + delta);
  return (r << 16) | (g << 8) | b;
}

function clamp(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

class RgbaImage {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = Buffer.alloc(width * height * 4);
  }

  setPixel(x, y, color, alpha = 255) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height || alpha <= 0) {
      return;
    }
    const offset = (Math.floor(y) * this.width + Math.floor(x)) * 4;
    this.data[offset] = (color >> 16) & 255;
    this.data[offset + 1] = (color >> 8) & 255;
    this.data[offset + 2] = color & 255;
    this.data[offset + 3] = alpha;
  }

  fillRect(x, y, width, height, color, alpha = 255) {
    for (let py = Math.floor(y); py < Math.floor(y + height); py += 1) {
      for (let px = Math.floor(x); px < Math.floor(x + width); px += 1) {
        this.setPixel(px, py, color, alpha);
      }
    }
  }

  strokeRect(x, y, width, height, color, alpha = 255) {
    this.fillRect(x, y, width, 1, color, alpha);
    this.fillRect(x, y + height - 1, width, 1, color, alpha);
    this.fillRect(x, y, 1, height, color, alpha);
    this.fillRect(x + width - 1, y, 1, height, color, alpha);
  }

  blit(source, targetX, targetY) {
    for (let y = 0; y < source.height; y += 1) {
      for (let x = 0; x < source.width; x += 1) {
        const sourceOffset = (y * source.width + x) * 4;
        const alpha = source.data[sourceOffset + 3];
        if (alpha === 0) {
          continue;
        }
        const color =
          (source.data[sourceOffset] << 16) |
          (source.data[sourceOffset + 1] << 8) |
          source.data[sourceOffset + 2];
        this.setPixel(targetX + x, targetY + y, color, alpha);
      }
    }
  }

  fillEllipse(cx, cy, rx, ry, color, alpha = 255) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y += 1) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x += 1) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) {
          this.setPixel(x, y, color, alpha);
        }
      }
    }
  }

  fillTriangle(x1, y1, x2, y2, x3, y3, color, alpha = 255) {
    const minX = Math.floor(Math.min(x1, x2, x3));
    const maxX = Math.ceil(Math.max(x1, x2, x3));
    const minY = Math.floor(Math.min(y1, y2, y3));
    const maxY = Math.ceil(Math.max(y1, y2, y3));
    const area = edge(x1, y1, x2, y2, x3, y3);
    for (let y = minY; y <= maxY; y += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        const w1 = edge(x2, y2, x3, y3, x, y);
        const w2 = edge(x3, y3, x1, y1, x, y);
        const w3 = edge(x1, y1, x2, y2, x, y);
        if (
          (area >= 0 && w1 >= 0 && w2 >= 0 && w3 >= 0) ||
          (area < 0 && w1 <= 0 && w2 <= 0 && w3 <= 0)
        ) {
          this.setPixel(x, y, color, alpha);
        }
      }
    }
  }
}

function edge(x1, y1, x2, y2, x, y) {
  return (x - x1) * (y2 - y1) - (y - y1) * (x2 - x1);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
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

function pngChunk(type, data) {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0);
  return Buffer.concat([length, typeBuffer, data, crc]);
}

const CRC_TABLE = new Uint32Array(256).map((_, index) => {
  let c = index;
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  return c >>> 0;
});

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

if (process.argv[1]?.endsWith('generate_p6_draft_assets.js')) {
  main();
}
