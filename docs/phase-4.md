# Phase 4: nurse module

Nurse home, /nurse and /temperatures show live summary cards and the shared patient
directory. /patients gives every role the same current records, with temperature
entry restricted to nurses. Patient names link to /patients/:patientId, including
timestamped temperature history. Unknown IDs show a helpful empty state.

Search matches name, ID, room and bed. Daily filters include all, pending, recorded,
fever and normal. Historical resolved patients are excluded from the active table.
Recording is disabled for completed daily readings, inactive patients and
doctor-confirmed deaths. The centralized store revalidates all conditions at save.

Temperature input accepts Fahrenheit and uses the configured range and fever
threshold. Empty, nonnumeric, nonfinite and out-of-range input is rejected by the
existing central mutation. Failed saves remain open with inline and toast errors.
Successful saves update shared snapshots and persistence before closing the dialog.
No readings are rounded before storage or threshold comparison.

The reusable native dialog provides modal focus containment, Escape-to-close,
accessible title, explicit Cancel/Close and focus restoration. It requires a modern
browser with HTML dialog support. Notifications use the already-installed
react-hot-toast package. No dependencies were installed.

## Manual checks

1. Run npm run dev and select Nurse. On a fresh same-day seed, see 74 admitted,
   49 recorded, 25 pending and 13 with fever. Existing saved data may differ.
2. Select Pending temperature. Search for a pending patient's name or ID.
3. Open Record temperature. Check patient details, room/bed and current local time.
4. Try blank, out-of-range and invalid input. Errors should appear without saving.
5. Enter 98.6 and save. Verify success notification, summary updates and removal
   from the pending filter. Under All/Recorded, the entry should show Normal,
   Recorded and a disabled action.
6. Open the profile and verify the timestamped reading. Refresh: it must remain.
7. Switch to Doctor. Open Patients and the same profile: the reading should appear
   and temperature-entry actions should not be offered.
8. For another pending patient, save 100.4: it should appear in the Fever filter.
9. Check Cancel, Close, Escape, Tab focus containment and focus return to the opener.
10. Test search with no matches, Clear filters, unknown patient IDs, and mobile
    horizontal table scrolling.

Automated: node --test tests/hospital.test.mjs tests/session.test.mjs tests/nurse.test.mjs
Then npm run lint and npm run build. Tests cover filtering, search, save updates,
duplicates, invalid/inactive records, role checks, history persistence and day rollover.
Browser/modal/toast interactions and responsive appearance require manual validation.

Doctor visit forms, charts and discharge recommendations remain Phase 5 work.
