# P8.16 Agent Documentation Context Compression

Date: 2026-06-23
Branch: `codex/p8-16-agent-doc-compression`

## Scope

Goal: reduce agent context cost while preserving project meaning, workflow,
security posture, and durable decisions.

Compressed:

- `AGENTS.md`
- `TODO.md`
- `docs/adr/*.md`
- `docs/ART_DIRECTION.md`
- `docs/ASSET_PIPELINE.md`
- `docs/PIXEL_ART_RULES.md`
- `docs/content-authoring-guide.md`
- `docs/contracts/README.md`
- `docs/contributing.md`
- `docs/performance-budgets.md`
- `docs/specs/README.md`
- `docs/testing/accessibility.md`
- `docs/testing/player-behavior/README.md`
- `tests/e2e/README.md`

Intentionally left uncompressed:

- `VISUAL_ASSET_IMPORT_GUIDE.md`: user-facing import guide.
- `assets/licenses/ATTRIBUTION.md`: attribution/provenance record.
- `assets/source/external/*/SOURCE.md`: per-pack source/license records.
- `docs/EXTERNAL_ASSET_WANTED_LIST.md`: sourcing/commissioning list.
- `docs/ASSET_TODO.md`: active backlog tables; exact statuses and missing
  asset rows are more valuable than shorter prose.
- `docs/P6_QUEST_ASSET_REUSE_PLAN.md`: active asset-selection plan with exact
  promoted/held/rejected IDs.
- Dated reports under `docs/testing/player-behavior/` and review folders under
  `docs/review/`: evidence artifacts, already concise.
- `docs/paris-quest-bible.md`: content bible; compression risks losing authored
  quest detail rather than agent-only instruction text.

## Preservation Checklist

Verified preserved in compressed text:

- ADR numbers, titles, `Status: Accepted`, dates, and amendment links.
- `$caveman` communication policy from ADR `0018`, including preserving exact
  technical content and allowing normal precise prose for safety, approvals,
  irreversible actions, ordered instructions, or ambiguity.
- `AGENTS.md` workflow: read `TODO.md` and ADRs, fresh task branch, PR required,
  no direct `main`, small scoped PRs, partial-work TODO handoff, PR validation
  notes.
- PR autonomy from ADR `0016`: routine completed PRs may be merged after clear
  requirements, validation, passing checks, and verified identity.
- Exact GitHub identity and commands:
  `JeanMichelChien`,
  `GH_CONFIG_DIR="$(git rev-parse --path-format=absolute --git-dir)/gh-auth" gh <command>`,
  `GH_CONFIG_DIR="$(git rev-parse --path-format=absolute --git-dir)/gh-auth" gh auth status`,
  `git config --local user.name JeanMichelChien`,
  `git config --local user.email 81629213+JeanMichelChien@users.noreply.github.com`.
- Work identity blocklist: `emeric-gonin`, `SMG-Group`, `smg-real-estate`, and
  Swiss Marketplace Group metadata.
- Security gates: untrusted external inputs, no opaque install scripts,
  downloaded binaries, `curl | sh`, unknown CLIs, generated shell scripts, public
  exposure, secrets, tokens, telemetry, or analytics without approval.
- Dependency review: maintenance, license, lockfile impact, browser fit,
  security posture, and audits where practical.
- Modular boundaries: engine/runtime, content packs, visual themes, audio
  themes, player customization/equipment, shared schemas.
- Quest rules from ADR `0007`: loop structure, Paris settings, non-combat
  alternatives, philosophical question, Stalingrad/crackhead tone constraint.
- Asset approval gates: `assets/source`, `assets/processed`,
  `assets/licenses/asset_manifest.json`, `assets/licenses/ATTRIBUTION.md`,
  `approved_for_project_use`, `approved_for_commercial_use`.
- Atlas contract from ADR `0013`: `atlas-groups.json`, `<group>-atlas.png`,
  `<group>-atlas.json`, Phaser TexturePacker JSON Hash, stable frame keys,
  top-level `atlases[]`, `scope: project`.
- Accessibility contract from ADR `0014`: `src/runtime/uiTextState.ts`,
  `src/runtime/accessibilityMirror.ts`, normal page load, `data-testid`
  selectors, not gated by `?debug` or `?e2e`.
- Ambient actor constraints from ADR `0015`: non-interactive, unsaved,
  reduced-motion fallback, Stalingrad tone review and ambient-only use.
- Branch cleanup constraints from ADR `0017`: merged, default branch target,
  same repo, non-default head; only cleanup job has `contents: write`.

## Word Count

| File | Before | After | Reduction |
| --- | ---: | ---: | ---: |
| `AGENTS.md` | 1695 | 1301 | 394 |
| `TODO.md` | 2884 | 2768 | 116 |
| `docs/ART_DIRECTION.md` | 2899 | 1290 | 1609 |
| `docs/ASSET_PIPELINE.md` | 2784 | 1581 | 1203 |
| `docs/PIXEL_ART_RULES.md` | 470 | 327 | 143 |
| `docs/adr/0001-browser-game-engine-architecture.md` | 594 | 397 | 197 |
| `docs/adr/0002-project-stack-and-ci.md` | 379 | 238 | 141 |
| `docs/adr/0003-local-security-and-command-safety.md` | 294 | 196 | 98 |
| `docs/adr/0004-branch-and-pull-request-workflow.md` | 365 | 239 | 126 |
| `docs/adr/0005-release-packaging-and-deployment.md` | 351 | 229 | 122 |
| `docs/adr/0006-production-performance-budgets.md` | 346 | 229 | 117 |
| `docs/adr/0007-adventure-quest-design-guidelines.md` | 486 | 332 | 154 |
| `docs/adr/0008-generic-quest-runtime-boundary.md` | 378 | 243 | 135 |
| `docs/adr/0009-pixel-art-asset-workflow.md` | 512 | 344 | 168 |
| `docs/adr/0010-quest-bible-content-slice-integration.md` | 332 | 240 | 92 |
| `docs/adr/0011-partial-task-handoff.md` | 338 | 202 | 136 |
| `docs/adr/0012-non-commercial-project-asset-approval.md` | 374 | 286 | 88 |
| `docs/adr/0013-deterministic-local-asset-atlas-packer.md` | 534 | 378 | 156 |
| `docs/adr/0014-dom-accessibility-mirror.md` | 481 | 316 | 165 |
| `docs/adr/0015-ambient-actor-visual-theme-contract.md` | 542 | 376 | 166 |
| `docs/adr/0016-agent-pr-merge-autonomy.md` | 427 | 308 | 119 |
| `docs/adr/0017-merged-pr-branch-cleanup.md` | 312 | 225 | 87 |
| `docs/adr/0018-caveman-agent-communication.md` | 305 | 244 | 61 |
| `docs/adr/README.md` | 134 | 97 | 37 |
| `docs/content-authoring-guide.md` | 2171 | 1268 | 903 |
| `docs/contracts/README.md` | 343 | 235 | 108 |
| `docs/contributing.md` | 263 | 201 | 62 |
| `docs/performance-budgets.md` | 832 | 649 | 183 |
| `docs/specs/README.md` | 178 | 136 | 42 |
| `docs/testing/accessibility.md` | 721 | 468 | 253 |
| `docs/testing/player-behavior/README.md` | 152 | 124 | 28 |
| `tests/e2e/README.md` | 358 | 237 | 121 |
| **Total** | **23234** | **15704** | **7530** |

## Subagent Use

- Inventory subagent classified high-value compression targets and exclusions.
- Preservation subagent produced the non-negotiable rule checklist used above.
- Validation subagent reviewed final validation strategy while edits were in
  progress.

## Validation Plan

- `git diff --check`
- Markdown local-link/reference check on changed Markdown files.
- Word-count report from git before/after contents.
- Preserve-rule review against the checklist above.
- CI Verify after PR creation.
