# Recommended GitHub Labels

This repository does not apply labels automatically. Maintainers can create
these labels manually in GitHub when the private repo workflow is configured.

## Priority

| Label | Color | Use |
| --- | --- | --- |
| `priority: P0` | `B60205` | Foundation work blocking other agents. |
| `priority: P1` | `D93F0B` | Core prototype work. |
| `priority: P2` | `FBCA04` | Modular systems work. |
| `priority: P3` | `0E8A16` | Game feel and polish work. |
| `priority: P4` | `5319E7` | Production readiness work. |

## Type

| Label | Color | Use |
| --- | --- | --- |
| `type: bug` | `D73A4A` | Defect, regression, or broken validation. |
| `type: feature` | `1D76DB` | New gameplay, tooling, or documentation capability. |
| `type: task` | `C5DEF5` | Scoped implementation or maintenance work. |
| `type: docs` | `0075CA` | Documentation-only change. |
| `type: decision` | `5319E7` | ADR or durable design choice. |

## Area

| Label | Color | Use |
| --- | --- | --- |
| `area: engine` | `0052CC` | Rendering, input, camera, physics, scenes, save/load, assets. |
| `area: content` | `0E8A16` | Story, quests, dialogue, zones, NPCs, items, localization. |
| `area: visual-theme` | `FBCA04` | Sprites, tiles, animation sets, UI skin tokens, effects. |
| `area: audio-theme` | `C2E0C6` | Music, stingers, ambience, sound effect mappings. |
| `area: player-data` | `BFD4F2` | Appearance, equipment, inventory, save contract data. |
| `area: ui` | `D4C5F9` | HUD, menus, dialogue, quest log, accessibility-facing UI. |
| `area: tooling` | `F9D0C4` | Package manager, CI, templates, scripts, developer workflow. |
| `area: docs` | `0075CA` | Specs, ADRs, contribution notes, content guides. |
| `area: accessibility` | `A2EEEF` | Controls, readability, subtitles, reduced motion. |
| `area: performance` | `FEF2C0` | Asset size, load time, frame rate, memory. |

## Status

| Label | Color | Use |
| --- | --- | --- |
| `status: blocked` | `000000` | Cannot proceed without a decision, permission, or dependency. |
| `status: needs-adr` | `5319E7` | Requires a new or updated ADR before implementation. |
| `status: needs-validation` | `FBCA04` | Implementation exists but evidence is missing. |
| `status: ready-for-review` | `0E8A16` | PR is scoped, validated, and ready for maintainer review. |
