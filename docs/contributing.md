# Contributing

Use small focused branches: one feature, fix, spec, or decision.

## Workflow

1. Sync latest `main`/`origin/main`.
2. Read `AGENTS.md`, `TODO.md`, and accepted ADRs.
3. Work from a TODO item, issue, spec, or explicit instruction.
4. Create a descriptive branch, e.g. `agent/p0-base-docs`.
5. Keep edits within task ownership.
6. Update docs/specs/ADRs with the code or decision they explain.
7. Validate and record commands/inspection.
8. Commit concisely.
9. Re-sync with `main`; resolve conflicts without reverting unrelated work.
10. Open/merge a PR only after validation passes and conflicts are resolved.

Do not force-push shared branches. Do not clean unrelated untracked files or
revert edits from other contributors.

## Specs And ADRs

- Specs: gameplay scope, authoring rules, data contracts.
- ADRs: durable technical decisions.
- ADR `0001` chooses engine/architecture before stack, tooling, or runtime work.

## Coding Style

- Use 4-space indentation in new/edited source, scripts, config, and structured
  docs where indentation is needed.
- Keep style-only changes scoped.

## Validation

Run available tooling: format, lint, typecheck, tests, build, and browser smoke
tests for playable changes. Until tooling exists, inspect changed files and
review `git diff`.

For UI/gameplay changes, include screenshots or smoke notes in the PR once a
playable build exists.
