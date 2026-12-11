# Phase 3: demo sessions and role access

Role selection supports nurse, doctor and administrator. The role is stored in
caretrack.role.v1, separately from caretrack.hospital.v1. Selecting a role publishes
the new role synchronously to the centralized mutation checks. HospitalProvider
remains mounted across navigation, role changes and logout.

All workspace routes require a selected role. Role-specific direct URLs display
Access restricted for other roles. Navigation and route permission checks share
roleUtils.js. Unknown URLs retain the existing not-found page. /nurse, /doctor and
/admin remain supported under their respective roles.

Switch role opens selection while retaining the current session until a new role
is chosen. Logout clears only the role and returns to selection. Invalid saved
roles are rejected. If storage fails, selection works for the current session
with a visible warning. If logout cannot clear storage, the warning explains that
the saved role might return on refresh. No patient records are deleted.

Dashboard cards derive from shared data, including nurse fever totals, doctor
review/eligibility counts and administrator capacity/outcome counts. Tables, forms,
charts and clinical workflows remain assigned to later phases.

These are demo access controls, not real authentication or production security.
LocalStorage is editable and there is no cross-tab session synchronization.

## Manual checks

1. Run npm run dev. With no saved role, opening / should show role selection.
2. Select each role; verify the role name, appropriate navigation and summary.
3. Refresh: the role and patient records should persist.
4. As Nurse, directly visit /analytics, /beds, /doctor and /discharges:
   each must show Access restricted. Back to dashboard must work.
5. As Doctor, verify Analytics is accessible but Bed Management is restricted.
6. As Administrator, verify Discharges and Bed Management are accessible and
   /discharge-review is restricted.
7. Switch roles and compare caretrack.hospital.v1 in browser storage:
   patient data must remain unchanged.
8. Log out, then use the browser Back button or visit /patients:
   role selection must appear. Select a role again; data must remain unchanged.
9. Use keyboard Tab/Enter on role cards; check mobile navigation and role controls.
10. Visit /unknown while signed in: the existing 404 page should render.

Automated checks: node --test tests/*.test.mjs, npm run lint, npm run build.
Session tests verify role persistence/failure handling, every role/route combination,
and patient preservation across role changes and logout. Browser interaction and
responsive appearance need the manual checks above.
