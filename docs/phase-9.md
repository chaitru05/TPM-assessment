# Phase 9 verification

## Automated checks

Run `node --test tests/*.test.mjs`, `npm run lint`, and `npm run build`.
The added integration test follows the exact README judge walkthrough, including
role changes, recording, duplicate prevention, discharge, bed reuse, confirmed
death, mortality warning, logout and simulated-storage reload.

Existing suites cover missing dates, incomplete current days, threshold boundaries,
unauthorized actions, full capacity, invalid form inputs, duplicate allocation,
reset, corrupt storage, failure atomicity, chart data and route permission helpers.

## Fixes from review

- Finalized discharge profiles no longer say their recommendation is awaiting processing.
- Admission rejects boolean/array bed values instead of coercing them to a bed number.

## Manual checks still required

Browser automation was not available in the project or connected tools.
No automated browser-console, React runtime-warning, mobile screenshot or
keyboard-interaction pass is claimed. Store persistence tests use simulated storage.

1. Run the README judge walkthrough in the actual browser.
2. Inspect the console for runtime errors and React warnings on every route.
3. Open direct routes for each role and an unknown URL.
4. Verify browser refresh retains real LocalStorage records and role.
5. Check all modal Save/Cancel/Close/Escape paths and keyboard focus.
6. Check charts and tables at desktop, tablet and mobile widths (including 320px).
7. Verify Reset Demo Data cancellation changes nothing; confirmation restores data.
8. Inspect empty-state and error toasts; confirm no clipped or overlapping controls.

The 26 original Phase 9 scenarios are covered by the walkthrough and existing
store/helper suites for business behavior. Browser-specific parts of role selection,
refresh, navigation, notifications and responsiveness remain manual checks.

Phase 10 deployment preparation is separate. README documentation was updated
and GitHub publication requested explicitly by the user during Phase 9.

## Results — 11 December 2026
- 47 automated tests passed; 0 failed.
- ESLint passed.
- Production build passed.
- Git diff whitespace check passed.
- Browser checks listed above remain manual.
