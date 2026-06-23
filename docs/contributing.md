# Contributing

Use small, focused branches. One branch should cover one feature, fix, spec, or
decision.

## Workflow

1. Sync from latest `main` and `origin/main`.
2. Read `AGENTS.md`, `TODO.md`, and accepted ADRs.
3. Work from a TODO item, issue, spec, or explicit user instruction.
4. Create a descriptive branch, for example `agent/p0-base-docs`.
5. Keep edits inside the ownership scope for the task.
6. Update docs, specs, or ADRs with the code or decision they explain.
7. Validate the change and record the commands or inspection performed.
8. Commit with a concise message.
9. Re-sync with `main`; resolve conflicts without reverting unrelated work.
10. Open a PR or merge only when validation passes and conflicts are resolved.

Do not force-push shared branches. Do not clean unrelated untracked files or
revert edits made by other contributors.

## Specs And ADRs

- Use specs for gameplay scope, authoring rules, and data contracts.
- Use ADRs for durable technical decisions.
- ADR `0001` should choose the browser game engine and architecture before
  stack, tooling, or runtime implementation work proceeds.

## Coding Style

- Use 4 spaces for indentation in new and edited source code, scripts, config,
  and structured documentation where indentation is needed.
- Keep style-only changes scoped. Do not reformat unrelated existing files
  solely to convert indentation.

## Validation

Run project tooling once it exists: format, lint, typecheck, tests, build, and
browser smoke tests for playable changes. Until tooling exists, inspect changed
files directly and review `git diff`.

For UI or gameplay changes, include screenshots or smoke-test notes in the PR
when a playable build exists.
