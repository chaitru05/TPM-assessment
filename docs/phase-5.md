# Phase 5: doctor module

Doctor home, Doctor Visits, Patients and /doctor show shared patient reviews.
Discharge Review starts with the eligible filter. Filters include ready for review,
awaiting temperature, completed visits, discharge eligible and recommended.

Complete Visit saves observations to both visit history and medical notes.
The existing store requires today's temperature, rejects duplicate daily visits
and inactive/confirmed-death patients, and checks the current role at commit time.
This routine workflow must not delay urgent clinical care.

Discharge actions are disabled with visible reasons when the completed-day criterion
is not satisfied. Confirmation sends a recommendation; the store rechecks eligibility.
Recommendations are visible in the administrator dashboard queue with a timestamp and
current eligibility. No bed is released until Phase 6 administrative processing.

Patient profiles now include recovery progress, a Recharts temperature line chart,
doctor visit history and medical notes, while retaining nurse entry and temperature
history. The chart uses recorded values only; missing days break lines. A dashed
line marks the configurable fever threshold. Exact data remains in the accessible
temperature table. The chart component loads on demand.

Doctor-only Confirm Death requires an explicit confirmation checkbox and dialog.
It clears any discharge recommendation and blocks routine care. The confirmed
outcome appears in the administrator queue, retaining the bed until finalized.
There is no clinical diagnosis automation. All patients are fictional.

## Manual verification

1. Select Doctor, filter Ready for review, open Complete visit, enter observations,
   save and verify updated counts, Completed status and disabled duplicate action.
2. Open the profile: check the new visit and medical note; refresh to verify saving.
3. Filter Awaiting temperature: routine visit is disabled with an explanation.
4. Switch to Nurse, record a pending patient's temperature, switch back to Doctor:
   the patient should now be ready for review.
5. Use Discharge Review or the Eligible filter. Recommend an eligible patient.
   Switch to Administrator and check the recommendation queue.
6. Review ineligible profiles (fever, missing readings): check the reason and disabled
   recommendation. Progress counts full completed days only.
7. On a fictional active patient's profile, open Confirm death. Cancel first to verify
   no change. Reopen, check the confirmation box and confirm. The patient should
   remain admitted with a bed, care actions disabled, and the administrator queue
   should show the confirmed death awaiting recording.
8. Check the chart, exact history table, visit observations, empty states, mobile
   scrolling, keyboard modal controls, and success/error notifications.
9. Verify Nurse temperature entry and role restrictions still work.

Automated checks: node --test tests/hospital.test.mjs tests/session.test.mjs
tests/nurse.test.mjs tests/doctor.test.mjs; npm run lint; npm run build.
Store/helper tests verify filtering, rule explanations, notes, duplicates, permissions,
persistence, stale eligibility, outcome handoff and chart data gaps.
Browser interactions and Recharts rendering require manual verification.
Phase 6 will implement administrator admission and outcome processing forms.
