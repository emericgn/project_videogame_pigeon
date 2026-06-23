# Agent Brief

Read this after `AGENTS.md`. It is the normal startup context. Read full
`TODO.md`, ADRs, or long docs only when the task touches that area.

## Active Work

Current roadmap focus starts at P8.8:

- P8.8: scalable visual performance budget model. Update/supersede ADR `0006`
  before changing enforced limits. Add first-load, per-zone/theme, total
  runtime art/content, source-map, and frame-rate budget separation.
- P8.9-P8.10: blocked until P8.8. Use accepted budget headroom for richer
  assets, then improve zone composition/readability.
- P8.11-P8.12: blocked until P8.8. Define asset streaming, quality tiers, and
  audio/ambience budgets/contracts.
- P8.13-P8.15: blocked until richer assets/readability/feedback exist. Polish
  interaction feedback, environmental storytelling, then profile/optimize dense
  scenes.
- P8.17: planned BootScene/context split. Extract narrow runtime modules from
  `src/scenes/BootScene.ts` later so agents can read less code per task.

If work is incomplete beyond planned items, add an unchecked `TODO.md` item
with status, remaining work, files/branch/PR, validation, blockers/risks, and
next step.

Completed roadmap history lives in `docs/roadmap-history.md`.

## ADR Routing

Read the full ADR only when changing its area:

| Area | Read |
| --- | --- |
| Browser engine, runtime/content/theme/audio/save boundaries | ADR `0001` |
| npm, Vite, TypeScript, Vitest, ESLint, Playwright, CI | ADR `0002` |
| Local command safety, dependencies, external code, public exposure | ADR `0003` |
| Branches, PRs, no direct `main` | ADR `0004` |
| Release artifacts, deployment limits | ADR `0005` |
| Production payload/FPS budgets | ADR `0006` |
| Quest tone, loop, Paris settings, philosophy | ADR `0007` |
| Generic quest runtime and Crumb Courier compatibility | ADR `0008` |
| Pixel-art asset folders/workflow | ADR `0009` |
| Quest-bible slice integration | ADR `0010` |
| Partial task handoff | ADR `0011` |
| Project/commercial asset approval split | ADR `0012` |
| Deterministic atlas packing | ADR `0013` |
| DOM accessibility mirror | ADR `0014` |
| Ambient actor contract/tone/reduced motion | ADR `0015` |
| Agent PR merge autonomy | ADR `0016` |
| Merged PR branch cleanup | ADR `0017` |
| `$caveman` communication policy | ADR `0018` |

## Large-Context Hygiene

- Use `rg` before opening files. Prefer `sed -n`, `jq`, or targeted scripts for
  slices.
- Prefer `git ls-files` over raw `find` so untracked `dist/`, screenshots, and
  temp output do not flood context.
- Do not open full generated/large files unless directly necessary:
  `assets/licenses/asset_manifest.json`, atlas JSON under `assets/atlases/`,
  `package-lock.json`, Vite `dist/`, screenshots/images, and
  `src/scenes/BootScene.ts`.
- For manifests/atlases/lockfiles, query keys or counts. For `BootScene.ts`,
  search symbols and read local ranges.
- Do not paste full command output when a summary or decisive line is enough.

## Common Validations

- Docs-only: `git diff --check` plus link/path spot checks.
- Runtime/content changes: relevant unit tests, then broader `npm run test`
  when contracts are touched.
- UI/gameplay changes: relevant Playwright smoke and desktop/mobile
  screenshots.
- Asset changes: asset validation, manifest/attribution review, atlas checks,
  and project/commercial scope stated.
- Performance changes: `npm run performance:budgets` and FPS/debug evidence
  where relevant.

## Hot Rules

- Keep dev servers localhost-only.
- No public URLs, telemetry, secrets, tunnels, or unknown install scripts
  without explicit approval.
- Keep content data-driven; do not hard-code quest text, NPC identities,
  rewards, music cues, local jokes, or theme asset choices in engine/runtime.
- Preserve accessibility: readable UI, keyboard play, subtitles/captions,
  reduced-motion paths, and DOM mirror where critical text is canvas-rendered.
