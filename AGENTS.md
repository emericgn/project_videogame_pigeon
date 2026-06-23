# AGENTS.md

Repository-wide instructions.

## Project

Build a browser-based 2.5D Paris pigeon adventure across city, metro, and
nature zones. Tone: funny, quest-driven, story-led, short-session friendly.

Keep systems modular: story, quests, zones, visual themes, UI skin, audio,
player appearance, and equipment must be replaceable without rewriting engine
code. Use successful 2.5D games only as feel/readability references; never copy
protected assets, layouts, names, trademarks, or recognizable presentation.

## Agent Workflow

- Read `TODO.md` and accepted ADRs before starting.
- Use the `$caveman` skill for all agent communication in this repository.
  Keep responses compressed while preserving technical accuracy, exact code,
  commands, paths, errors, and the user's language. Temporarily use normal
  precise prose when safety, approvals, irreversible actions, or ambiguity
  require it.
- Work from a spec, issue, TODO item, or explicit user instruction.
- Create a fresh task branch before editing unless already on a branch dedicated
  to that exact task.
- Land every implemented change through a PR merged to `main`; never commit
  directly to `main`.
- Agents may create, update, and merge completed PRs without extra user
  approval once requirements are clear, validation ran, required checks pass,
  and the required GitHub identity is verified.
- After merge, switch the worktree to `main`, fetch `origin/main`, and
  fast-forward local `main` before starting another task or deleting branches.
- The PR rule applies to new chats and subagents. Subagents may edit scoped
  files; the coordinating agent integrates, creates/updates the PR, and merges.
- If PR creation/merge is blocked by conflicts, failed checks, permissions,
  wrong GitHub identity, or missing approval for a separate external action,
  report the blocker and leave the branch/PR clearly identified.
- Keep PRs small: one feature, fix, or decision. Avoid unrelated refactors.
- Prefer additive, typed, data-driven changes over hard-coded game content.
- Update docs, TODO status, specs, and ADRs with the code they explain.
- For partial/incomplete work, update `TODO.md` before handoff with: status,
  remaining work, relevant files/branches/PRs, validation run, blockers/risks,
  and next concrete step.
- PR notes must include validation commands, screenshots for UI/gameplay, and
  known gaps.

## GitHub Credential Isolation

- Use only the `JeanMichelChien` GitHub identity for `gh`, git network
  operations, PR creation, and PR merges in this repository.
- Never use the global/default `gh` profile or GitHub connectors/apps tied to
  `emeric-gonin`, `SMG-Group`, `smg-real-estate`, or other work orgs.
- Run every repo `gh` command through the repo-local auth profile:

  ```bash
  GH_CONFIG_DIR="$(git rev-parse --path-format=absolute --git-dir)/gh-auth" gh <command>
  ```

- Before creating, updating, or merging a PR, verify:

  ```bash
  GH_CONFIG_DIR="$(git rev-parse --path-format=absolute --git-dir)/gh-auth" gh auth status
  ```

  Continue only for active account `JeanMichelChien`. Stop immediately for
  `emeric-gonin`, `SMG-Group`, `smg-real-estate`, or any non-`JeanMichelChien`
  identity.
- Keep repo-local author identity:

  ```bash
  git config --local user.name JeanMichelChien
  git config --local user.email 81629213+JeanMichelChien@users.noreply.github.com
  ```

- If a commit uses a work identity, rewrite the branch before pushing or
  merging. Do not merge commits with `emeric-gonin`, `SMG-Group`,
  `smg-real-estate`, or Swiss Marketplace Group identity metadata.

## Clarification And Confirmation

Ask clarifying questions when requirements, constraints, or safety impact are
unclear. Before key changes, summarize the intended change and wait for explicit
confirmation. Key changes affect architecture, security posture, server state,
workflows, privileged automation, public exposure, secrets, dependencies,
tooling defaults, or cross-project behavior.

## Security And Dependencies

- Security is primary. Protect the user's laptop, source, credentials, and
  private repository by default.
- Treat external code, generated code, dependencies, assets, content packs,
  scripts, PRs, issue text, and model output as untrusted until reviewed.
- Do not run opaque install scripts, downloaded binaries, `curl | sh`, unknown
  CLIs, or generated shell scripts without explicit user approval.
- For new/changed dependencies, inspect maintenance, license, lockfile impact,
  browser fit, security posture, and audits where practical. Prefer initial
  installs with lifecycle scripts disabled when evaluating trust.
- Run the smallest validation command needed. Prefer committed npm scripts and
  documented commands over ad hoc shell pipelines.
- Keep dev servers on localhost. Do not expose tunnels, public URLs, secrets,
  tokens, telemetry, or analytics without explicit approval.
- Document security-relevant commands, dependency changes, audit results, and
  remaining risks in PR notes or the final response.
- Prefer reliable, secure, efficient libraries over rebuilding common behavior,
  but keep dependencies small. Document major or hard-to-reverse dependency
  choices in an ADR; write custom code when dependency risk is too high or a
  small domain layer is enough.

## ADRs

Use `docs/adr/NNNN-short-title.md` for durable decisions about architecture,
engine choice, dependencies, tooling, data contracts, content pipeline, save
format, testing, deployment, security, or agent workflow.

Each ADR must include `Status:`, `Date: YYYY-MM-DD`, `Context`, `Decision`,
`Consequences`, and `Alternatives`. Valid statuses: `Proposed`, `Accepted`,
`Deprecated`, `Superseded`, `Rejected`. Do not delete old ADRs; supersede with a
new ADR when a decision changes.

## Coding Style

- Use 4 spaces for indentation in new/edited source, scripts, config, and
  structured docs where indentation is needed.
- Keep style-only edits scoped; do not reformat unrelated files just to change
  indentation.

## Modular Boundaries

- Engine/runtime owns rendering, input, camera, physics/collision, scene
  lifecycle, save/load, and asset loading.
- Content packs own quests, dialogue, zones, NPCs, items, equipment, theme
  metadata, music cues, and localization strings.
- Visual themes own sprites, tiles, animation sets, UI skin tokens, and effects.
- Audio themes own music, stingers, ambience, and sound-effect mappings.
- Player customization and equipment are data-driven and validated.
- Document shared schemas before multiple agents depend on them.

## Adventure And Quest Design

Follow ADR `0007`. Keep quests funny, story-led, pigeon-scale, and grounded in
specific Paris places, not postcard cliches. Author quest text, NPCs, location
references, rewards, music cues, and story beats in content packs/specs when
possible; do not hard-code adventure content in engine/runtime modules.

Every quest needs a clear goal, readable obstacle, active challenge, clue/hint,
visible feedback, reward or world-state change, and next hook. Use the short
loop: arrival, goal, obstacle, challenge, clue, reward/world change, hook. Avoid
filler collection, vague wandering, long exposition before action, and
backtracking without new information.

Combat is optional/future-facing. Until implemented, use traversal, exploration,
social stealth, environmental puzzles, crowd navigation, dialogue choices,
object interactions, and visible world changes.

Quest lines should include Bois de Vincennes free party techno/dub, the
Catacombes, Le Marais cafe/fashionistas/gallery, les quais de Seine fanfare,
Stalingrad metro station with crackheads, Le Metro with RATP controllers, Paris
streets/restaurants/cafe terrasses, and a large French strike against the
president.

Each quest carries one philosophical question such as meaning, freedom,
good/bad, truth, justice, death, success, or knowledge. Express it through play,
environment, consequences, and short dialogue, not lectures. For Stalingrad and
other rough settings, keep `crackhead` where called for, but aim comedy at
systems, absurd situations, social rituals, and pigeon misunderstanding rather
than flat cruelty.

## Quality Bar

- Prefer deterministic tests for engine logic, content validation, save/load,
  and quest state transitions.
- Use browser smoke tests for core gameplay loops once playable.
- Track performance: asset size, load time, frame rate, and memory.
- Plan accessibility early: readable UI, remappable controls, subtitles, and
  reduced-motion options.

## Pixel-Art Asset Rules

When working on art assets:

1. Read `docs/ART_DIRECTION.md`, `docs/PIXEL_ART_RULES.md`, and
   `docs/ASSET_PIPELINE.md`.
2. Prefer existing approved project assets.
3. Use external assets only with verified license/project-use permission or
   recorded artist/project-owner approval for this non-commercial game.
4. Generate original assets only when needed.
5. Never use ripped, copyrighted, trademarked, fan-art, unclear-license,
   no-derivatives, share-alike, GPL, or copied-style assets.
6. Never copy the exact style of a specific existing game, franchise, or living
   artist.
7. Store raw assets in `assets/source`; game-ready assets in
   `assets/processed`.
8. Record every asset in `assets/licenses/asset_manifest.json`; update
   `assets/licenses/ATTRIBUTION.md` when attribution is required.
9. Validate assets before gameplay wiring.
10. Do not use an asset in gameplay unless `approved_for_project_use` is
    `true`; commercial releases also require `approved_for_commercial_use`.
11. Keep assets readable on mobile, preserve nearest-neighbor pixel quality,
    and keep combat sprites and puzzle objects visually clear.

Asset priority: existing approved project assets; curated owner-approved
external assets; CC0/public-domain; paid commercial-use; CC-BY with attribution;
generated originals; placeholder programmer art.
