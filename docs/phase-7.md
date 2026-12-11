# Phase 7: analytics and bed management

Analytics is available to Doctor and Administrator. Bed Management remains
Administrator-only under the existing route guard. All values derive from the
shared patient records; no historical trend data has been added.

Analytics shows total treated (all patient records), active, recovered, deceased,
resolved cases, outcome rates, occupancy and both daily task completion rates.
Outcome rate denominators include only recovered/deceased cases. Daily completion
uses currently active patients on the local calendar day. A zero denominator is
displayed as N/A. Display percentages round to one decimal at most; mortality
warnings compare the unrounded rate to the 15% benchmark.

Recharts displays recovered/deceased case counts in a donut and completed/pending
daily task counts in a stacked bar chart. Counts and rates are also provided as
text cards; empty datasets have explicit states. Charts load on demand.

The bed view includes all 74 numbered beds with room labels. Available beds are
green, occupied red, and pending discharge amber. Text labels supplement color.
Pending discharge beds remain occupied even if current eligibility changes.
Doctor-confirmed deaths also retain the bed until administrative recording.
Selecting a tile opens current allocation details and relevant navigation.
Historical resolved patients never occupy tiles.

## Manual verification

1. On a fresh seed, open Analytics as Doctor or Administrator: expect 94 total
   patients, 74 active, 17 recovered, 3 deceased, 20 resolved, 85% recovery,
   15% mortality and 100% occupancy. No mortality warning should appear.
2. Record a pending temperature and doctor visit. Reopen Analytics and check both
   daily completion counts/rates and the bar chart.
3. As Administrator open Bed Management. Verify 74 tiles, a text legend, amber
   recommended-discharge beds and current patient details on tile selection.
4. Process an eligible discharge. Verify its tile becomes green, occupancy drops
   and recovered outcomes update. Admit into that bed: it becomes occupied again.
5. Confirm a fictional death as Doctor, then finalize as Administrator. Verify
   bed release, outcome chart changes and a warning if mortality exceeds 15%.
6. Check direct-URL role restrictions, keyboard tile/modal navigation, mobile
   grid layout and chart sizing.

Automated: node --test tests/*.test.mjs; npm run lint; npm run build.
Tests cover seed metrics, zero denominators, exact warning boundaries, daily task
updates, resolved-case exclusion, and bed transitions through admission/outcomes.
Browser interactions and visual chart/grid rendering require manual verification.
Phase 8 remains UI refinement, responsiveness and the confirmed demo-reset control.
