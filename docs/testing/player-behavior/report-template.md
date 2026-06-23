# Player Behavior Report: YYYY-MM-DD Scope

## Metadata

- Commit SHA:
- Branch or PR:
- Build command:
- Browser and version:
- Viewports:
- Controls:
- Save state:
- Quest phase:
- Report owner:

## Validation Commands

| Command | Result | Notes |
| --- | --- | --- |
| `npm run build` | Not run | |
| `npm run test:e2e` | Not run | |
| `npm run performance:budgets` | Not run | |

## Route

Record the exact player route, including the starting state, interactions, zone
changes, quest phase transitions, reloads, restarts, and completion state.

## Coverage Checklist

| P7 item | Covered | Evidence |
| --- | --- | --- |
| P7.1 Fresh-player playthrough | No | |
| P7.2 Free roaming and collision stress | No | |
| P7.3 Curious-player interactions | No | |
| P7.4 Quest order abuse | No | |
| P7.5 UI-heavy play | No | |
| P7.6 Save/load resilience | No | |
| P7.7 Accessibility player paths | No | |
| P7.8 Browser/device coverage | No | |
| P7.9 Performance feel | No | |
| P7.10 Content consistency | No | |
| P7.11 Normalized findings | No | |
| P7.12 Automated coverage triage | No | |
| P7.13 Roadmap triage | No | |

## Findings

| ID | Severity | Area | Reproduction | Expected | Actual | Owner action | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| None | None | | | | | | |

Severity scale:

- Blocker: prevents a complete playthrough or corrupts saves.
- High: repeated player-path bug, duplicated rewards, soft lock, or severe UI
  failure.
- Medium: confusing but recoverable behavior.
- Low: polish, missing flavor, or non-blocking content mismatch.

## Automation Candidates

| Candidate | Type | Reason | Status |
| --- | --- | --- | --- |
| None | | | |

## Screenshots

Add paths for screenshots captured during the pass when they clarify layout,
device coverage, or a reproduction.

## Console Errors

Record browser console errors and page errors exactly as seen.

## Roadmap Triage

State whether every finding is fixed, covered by automated tests, linked to an
unchecked TODO item, or recorded as non-blocking with a reason.
