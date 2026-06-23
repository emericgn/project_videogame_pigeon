# 0012. Non-Commercial Project Asset Approval

Status: Accepted
Date: 2026-06-23
Amends: ADR 0009

## Context

ADR 0009 originally used `approved_for_commercial_use` as the single runtime
gate for all art assets. The project owner clarified on 2026-06-23 that this
game is not for commercial use and that the owner has approval from the artists
for the attached curated asset packs.

The repository still needs to protect future commercial release decisions,
avoid unclear-license gameplay imports, and keep generated assets as fallback
material when artist-curated packs already cover a need.

## Decision

Split asset approval into two manifest flags:

- `approved_for_project_use`: the asset may be used by this non-commercial
  project and may be considered for runtime or atlas wiring.
- `approved_for_commercial_use`: the asset may be used in a future commercial
  release after license terms are verified for that scope.

Every manifest entry must include both flags. Commercial approval implies
project approval, but project approval does not imply commercial approval.

External assets may be project-approved when they have either verified license
metadata or a project-owner approval reference for non-commercial use. The
manifest must still record the source archive or source URL, author when known,
license notes, attribution requirement, modifications, and review notes.

Validation defaults to project scope. A commercial validation mode remains
available for release checks and must require `approved_for_commercial_use`.

No gameplay or atlas wiring may depend on an asset unless it is approved for
the target scope. Generated assets remain fallback material unless reviewed and
approved for the target scope.

## Consequences

- The current non-commercial game can use owner-approved artist packs without
  falsely marking every asset as commercially approved.
- Future commercial release work can identify which assets need replacement,
  relicensing, or renewed verification.
- The manifest schema and asset scripts carry one extra approval field.
- Agents must be explicit about whether they are validating project use or
  commercial release use.

## Alternatives

- Keep only `approved_for_commercial_use`. Rejected because it would block
  owner-approved non-commercial art or encourage inaccurate commercial approval.
- Mark owner-approved assets as commercially approved. Rejected because the
  owner approval only covers this non-commercial project unless the license
  evidence clearly says otherwise.
- Import assets without approval metadata and decide later. Rejected because
  runtime code and atlas tooling need a machine-readable gate before wiring.
