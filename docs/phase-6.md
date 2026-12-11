# Phase 6: administrator module

Administrator home and /admin show six derived capacity/outcome statistics,
admission controls and pending patient outcomes. Patients opens a searchable
directory with Active, Recovered, Deceased and All filters. Discharges displays
separate recommendation and doctor-confirmed death queues.

Admission requires a name, valid whole-number age (0–120), supported gender,
nonfuture local admission date and an available bed. A unique patient ID is
generated on saving. Only available beds appear in the selector. Full capacity
disables admission and displays the required capacity message. Central validation
rechecks capacity and bed allocation; whitespace and nonnumeric age types are rejected.

Discharge shows patient name/ID, bed, completed fever-free days, recommendation
timestamp and status. The modal requires explicit confirmation. The central
mutation revalidates active status, recommendation and eligibility, then records
the recovered outcome and timestamps, releases the bed and persists before
publishing shared state. Invalid recommendations stay visible with an explanation.

Death recording is offered only for doctor-confirmed active patients and requires
confirmation. It finalizes the deceased outcome and releases the bed. Administrators
cannot medically confirm deaths. Finalized records appear in the directory and
profiles with outcome dates and no occupied bed. Historical records are preserved.

Nurse and doctor screens retain their workflows. Bed-grid and analytics visualizations
remain Phase 7 work; underlying counts and rates already derive from the updated
shared records. Reset Demo Data controls remain assigned to Phase 8.

## Manual verification

1. Run npm run dev, select Administrator, verify six cards and the full-capacity
   message on a fresh seed. Admission should be disabled.
2. In the pending queue, choose an eligible recommendation. Open Process discharge
   and Cancel first: no counts should change.
3. Reopen, confirm and process. Verify occupied beds decrease, available beds and
   recovered count increase, and the pending item disappears.
4. Open Patients > Recovered and check the profile's outcome/discharge timestamps.
5. Open Admit patient, test required/invalid fields, then enter fictional valid
   data and select the released bed. Save; verify active count and occupancy return
   to 74, the new patient has a generated ID, and another admission is blocked.
6. As Doctor, confirm a fictional death. Return to Administrator > Discharges.
   Confirm recording; verify the deceased count increases and the bed is released.
7. Refresh and switch roles; verify the records, bed counts and histories persist.
8. Check table filters/search, no-results states, modal keyboard behavior and mobile
   layout. Inspect validation and success/error notifications.
9. Confirm a patient whose recommendation becomes ineligible cannot be discharged.

Automated:
node --test tests/hospital.test.mjs tests/session.test.mjs tests/nurse.test.mjs tests/doctor.test.mjs tests/admin.test.mjs
npm run lint
npm run build

Store/helper tests cover admission validation, capacity, duplicate allocation,
discharge-to-admission bed reuse, outcome timestamps, rates, role permissions,
stale eligibility, pending queues, directory filters and atomic persistence errors.
Browser interaction and responsive appearance require manual verification.
