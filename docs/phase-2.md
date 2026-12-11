# Phase 2: data and business rules

The provider wraps the existing application. HospitalContext exposes patients, beds,
derived statistics, read helpers and guarded mutations. useHospital() consumes it.
hospitalStore.js owns synchronous transactions; persistence succeeds before state is
published. Back-to-back calls see the latest committed state. Failed writes throw
an error and leave patient state unchanged. Subscribers receive immutable snapshots.

Phase 3 now supplies nurse, doctor or administrator from the separate session store.
No selected role means all mutations are denied. Role changes do not recreate the store.
Client-side role checks are demonstration controls, not secure authorization.

The versioned LocalStorage key is caretrack.hospital.v1. Missing data generates
74 admitted patients and 20 historical outcomes (17 recovered, 3 deceased).
Malformed JSON, invalid schema and duplicate bed assignments produce fresh fictional
data and a visible warning. Unavailable storage shows a warning and prevents
mutations that cannot be persisted. This demo stores data per browser/origin and
does not synchronize multiple tabs or devices. Do not use real patient data.

Dates are local YYYY-MM-DD for admission and UTC ISO timestamps for events.
Daily comparisons convert timestamps to the browser's local calendar date.
Seed dates are relative to initialization/reset; refresh never rebases stored dates.
Changing the device timezone may change which local day contains a recorded event.

CONFIG in patientUtils.js configures fever threshold (100.4 F), plausible input
range (90–110 F), and required completed days (3). Capacity is fixed at 74 beds.
At or above the threshold is fever. Missing days break the fever-free streak.
Today and the partial admission day are excluded. The latest fever reading blocks
discharge even if preceding completed days were fever-free. Daily readings are
only a prototype proxy for clinical verification of full fever-free days; this is
not a clinically validated discharge decision system.

Nurses record routine temperatures; doctors complete visits, recommend discharge,
and confirm death; administrators admit, discharge, finalize death and reset data.
Only active patients receive routine records. Death confirmation blocks further
routine care and discharge but retains the bed until an administrator finalizes
the outcome. Routine visit prerequisites do not restrict urgent clinical care.
Discharge revalidates the recommendation and eligibility at mutation time.
Resolved patients have null bed/room fields. Rates return null (display N/A) when
the denominator is zero.

## Verification

Run: node --test tests/hospital.test.mjs
Run: npm run lint
Run: npm run build

Manual: start the existing Vite dev server. Overview should initially show
74 admitted, 49 temperatures today, 24 visits today and 0 available beds.
In DevTools > Application > Local Storage, inspect caretrack.hospital.v1:
94 patients, 74 beds, 17 recovered outcomes and 3 deceased outcomes.
Refresh and confirm the saved dataset remains unchanged. On a disposable demo,
replace that key with invalid JSON and refresh: fresh data and a warning appear.
Remove only that key to test a fresh launch. Keep other application storage intact.

Mutation workflows are tested at the store level. Their forms and role-selection
UI remain deferred to the specified later phases. Browser interactions require
manual verification; automated tests use a storage double, not a real browser.
