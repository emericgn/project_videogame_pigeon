# 0012. Non-Commercial Project Asset Approval

Status: Accepted
Date: 2026-06-23
Amends: ADR 0009

## Context

ADR 0009 originally used `approved_for_commercial_use` as the only runtime art
gate. On 2026-06-23 the owner clarified the game is non-commercial and the
owner has artist approval for curated asset packs. The repo still must protect
future commercial release decisions, block unclear-license gameplay imports,
and keep generated assets as fallback when curated packs cover a need.

## Decision

Split manifest approval:

- `approved_for_project_use`: usable by this non-commercial project and
  eligible for runtime/atlas wiring.
- `approved_for_commercial_use`: usable in a future commercial release after
  rights are verified for that scope.

Every manifest entry includes both flags. Commercial approval implies project
approval; project approval does not imply commercial approval.

External assets may be project-approved with verified license metadata or a
project-owner non-commercial approval reference. The manifest must still record
source archive/URL, author when known, license notes, attribution requirement,
modifications, and review notes.

Validation defaults to project scope. Commercial validation remains available
and must require `approved_for_commercial_use`. Gameplay/atlas wiring may depend
only on assets approved for the target scope. Generated assets remain fallback
until reviewed and approved for that scope.

## Consequences

- Owner-approved artist packs can be used in the current non-commercial game
  without falsely marking them commercial-ready.
- Commercial release work can find assets needing replacement, relicensing, or
  renewed verification.
- The manifest/schema scripts carry one extra approval field.
- Agents must state whether validation targets project use or commercial use.

## Alternatives

- Keep only `approved_for_commercial_use`: blocks owner-approved
  non-commercial art or encourages inaccurate commercial approval.
- Mark owner-approved assets commercial-ready: rejected because approval covers
  this project only unless license evidence says otherwise.
- Import first and decide later: rejected; runtime/atlas tooling needs a gate.
