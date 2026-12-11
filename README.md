# CareTrack
## Quarantine & Patient Management System

CareTrack is a working, browser-based React application built for a Technical Product Manager assessment. It coordinates nurses, doctors and administrators across a 74-bed quarantine facility, from daily temperature recording through clinical review, discharge and bed reuse.

The application implements interactive workflows with validation and persistent fictional data. It is a demonstration MVP, not a production clinical system. It runs without a backend, API keys or environment variables.

## Problem and objectives

Manual journals can cause duplicate or missed temperatures, repeated or missed doctor visits, and delayed discharges. CareTrack provides a shared record so each role can see what has been completed, what is pending and when a bed becomes available.

- Enforce one routine temperature and one routine doctor visit per patient per local calendar day.
- Require today's temperature before completing a routine visit.
- Calculate discharge eligibility from completed fever-free days.
- Separate doctor recommendations/confirmations from administrator outcome processing.
- Keep bed allocation, patient status and outcome analytics consistent.

## Features by role

| Role | Working features |
| --- | --- |
| Nurse | Dashboard, patient search and temperature filters, Fahrenheit entry, validation, status badges and timestamped patient history |
| Doctor | Review filters, visit completion, medical notes, temperature charts, recovery progress, discharge recommendations and medically verified death confirmation |
| Administrator | Admission, available-bed selection, discharge/death processing, patient outcome filters, interactive bed grid, analytics and confirmed demo reset |

All roles can switch workspaces without resetting patient records. Navigation and direct URL access are restricted by role. Demo role selection requires no password.

## Run locally

Prerequisites: Node.js 22.12 or later and npm.

From this repository's root:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite. If dependencies are already installed, simply run `npm run dev`.

Production build and local preview:

```bash
npm run build
npm run preview
```

The production output is `dist/`. The included `vercel.json` provides single-page application route rewrites. Hosting must serve `index.html` for application routes. No live deployment URL is asserted in this README.

## How to operate the application

1. Choose Nurse, Doctor or Administrator on the role-selection page.
2. Use the sidebar to open the current role's workspaces.
3. Search by patient name, ID, room or bed, and use status filters to focus on pending work.
4. Select a patient name to open the profile, history and permitted actions.
5. Submit forms and confirmation dialogs; success/error notifications explain the result.
6. Use **Switch role** to continue the same patient workflow as another role.
7. Refresh to confirm saved records remain. **Log out** removes the role selection only.
8. To restart the demonstration, select Administrator and use **Reset Demo Data** at the bottom of the dashboard. Confirm only when you intend to replace all current demo changes.

Data is stored separately in:
- `caretrack.hospital.v1`: patient records and beds.
- `caretrack.role.v1`: selected demo role.

Use the same browser, origin and tab for the walkthrough. Data is not synchronized across tabs, devices or browsers.

## Judge demonstration: approximately 8–10 minutes

### 1. Prepare a repeatable starting point

Choose Administrator, scroll to **Reset Demo Data**, acknowledge the replacement and confirm. This regenerates dates relative to today and ensures the following expected values apply. Existing data from an earlier day intentionally does not rebase itself on refresh.

Show the dashboard and Analytics:

| Metric | Fresh demo value |
| --- | ---: |
| Active patients / occupied beds | 74 / 74 |
| Available beds | 0 |
| Historical recovered / deceased | 17 / 3 |
| Total patient records / resolved cases | 94 / 20 |
| Recovery / mortality rate | 85% / 15% |
| Bed occupancy | 100% |
| Temperatures / doctor visits recorded today | 49 / 24 |

**Say:** “All 74 beds are occupied. The system prevents new admissions until a finalized outcome releases a bed. Historical outcomes contribute to treatment rates but do not occupy beds.”

### 2. Nurse: record a pending temperature

Switch to Nurse. Filter **Pending temperature** and search for **CT-0004 — Devon Ashford**. Open **Record temperature**, briefly show that an empty or out-of-range value is rejected, then save **98.6°F**.

Expected:
- Recorded temperatures increase from 49 to 50; pending readings decrease from 25 to 24.
- CT-0004 leaves the pending filter and appears under Recorded/Normal.
- Another routine entry is disabled.
- The profile shows the timestamped reading; refresh preserves it.

**Say:** “The update is saved centrally and immediately visible to the rest of the care team. Duplicate daily entries are prevented in the mutation layer as well as in the interface.”

### 3. Doctor: complete the visit and recommend discharge

Switch to Doctor. Search for **CT-0004** under Ready for review. Complete the visit with a fictional observation such as “Routine review completed for demonstration.”

Expected:
- Completed visits increase from 24 to 25.
- The repeat visit action becomes unavailable.
- The profile contains the observation in visit history and medical notes.
- The temperature chart uses real saved readings, with gaps for missing days.

CT-0004 is eligible on a fresh same-day seed. Select **Recommend discharge** and confirm.

Also show **CT-0001** before recording its temperature: its routine visit is unavailable because today's measurement is missing. Show **CT-0002** as an example of a patient whose latest reading indicates fever and blocks discharge.

**Say:** “Three completed consecutive local calendar days are required. Today is not counted as a full day, missing readings break the streak, and the latest fever reading blocks discharge. The routine workflow does not restrict urgent clinical care.”

### 4. Administrator: discharge and reuse the bed

Switch to Administrator. Find **CT-0004** in pending outcomes and choose **Process discharge**. Show Cancel first if desired, then reopen and confirm.

Expected:
- Occupied beds: **73**; available beds: **1**; recovered patients: **18**.
- **Bed 4** becomes green in Bed Management.
- CT-0004 appears under Recovered with an outcome/discharge date.

Choose **Admit patient**, enter a fictional name, valid age and gender, today's admission date, and **Bed 4**. Save.

Expected:
- A unique patient ID is generated.
- Occupancy returns to **74**, availability to **0**.
- Admission is blocked again at full capacity.
- The discharged patient retains the historical record; the new patient occupies the released bed.

**Say:** “Discharge eligibility is rechecked at confirmation. Bed availability is derived from active patient records, so the outcome and capacity stay consistent.”

### 5. Demonstrate confirmed-death handling and analytics

Switch to Doctor, open **CT-0002**, choose **Confirm death**, and complete the explicit confirmation for this fictional patient.

Switch to Administrator and open Discharges. Record the doctor-confirmed death.

Expected after the preceding walkthrough:
- The bed remains occupied at doctor confirmation and is released only at administrative recording.
- Recovered patients remain **18**; deceased patients become **4**.
- Mortality becomes **4 / 22 = 18.2%** when displayed to one decimal.
- Analytics shows the warning above the **15%** benchmark.
- The bed grid, outcome chart and active-patient counts update.

### 6. Close with persistence, permissions and reset

- Refresh and show that the changes remain.
- As Nurse, visit `/analytics` or `/beds` to show Access restricted.
- Log out and show that protected routes require role selection.
- Re-enter as Administrator; patient records remain.
- Optionally reset after the presentation to restore the original dataset.

**Closing explanation:** “This is a functional frontend MVP with shared state, guarded workflows and browser persistence. Production deployment would require real authentication, a secure centralized database, audit logs and clinical validation.”

## Architecture

### Technology stack

React, Vite, JavaScript/JSX, plain CSS, React Router DOM, Context API, LocalStorage, Lucide React, Recharts and React Hot Toast. No backend or CSS framework is required.

### Data flow

```text
Role selection -> SessionProvider / sessionStore
                            |
                            v
Route guards + navigation + centralized mutation role checks

Pages and reusable components
            |
            v
useHospital / HospitalProvider (Context API + useSyncExternalStore)
            |
            v
hospitalStore -> validate business rules -> validate/save LocalStorage
            |                                      |
            +------ publish immutable snapshot <---+
                            |
                            v
Tables, profiles, dashboards, bed grid and charts update
```

- **Session store:** holds the role independently of hospital records.
- **Hospital store:** owns all patient mutations and synchronously checks the latest state and role.
- **Persistence:** saves validated data before publishing a new snapshot. Failed writes leave the previous patient state intact.
- **Utilities:** centralize date handling, eligibility, filtering, rates and bed allocation views.
- **Presentation:** reusable forms, tables, native dialogs, badges and charts consume shared state.
- **Routing:** controls permitted workspaces and handles unknown routes.
- **Charts:** load on demand; they do not fabricate historical trends.

### Repository structure

```text
src/
  components/   Reusable UI, patient tables, dialogs and charts
  pages/        Role dashboards, directory, profiles, beds and analytics
  context/      Session/hospital stores, providers and hooks
  data/         Fictional seed data and storage validation
  utils/        Clinical workflow helpers, dates, metrics and filters
  styles/       Shared design system and responsive CSS
tests/          Node test-runner regression suites
docs/           Phase-specific implementation and manual test notes
```

## Core rules and calculations

- Capacity is fixed at 74 active patients, with unique bed assignments.
- Routine temperatures are recorded once per patient per local day; values must be finite and within the configured demo range.
- Fever threshold: **100.4°F**, inclusive. Demo input range: **90–110°F**.
- Routine visits require today's temperature and cannot be duplicated.
- Discharge requires three completed consecutive fever-free days; today and the partial admission day are excluded.
- Doctors recommend discharge; administrators process it after revalidation.
- Doctors confirm deaths; administrators finalize the outcomes.
- Finalized patients cannot receive new routine care records and occupy no bed.
- Recovery rate = recovered / (recovered + deceased) × 100.
- Mortality rate = deceased / (recovered + deceased) × 100.
- Occupancy = occupied beds / 74 × 100.
- Daily completion = active patients with today's task / active patients × 100.
- Zero denominators display **N/A**.

## Verification and honest scope

Run the checks from the repository root:

```bash
node --test tests/*.test.mjs
npm run lint
npm run build
```

Automated tests exercise role checks, capacity, duplicate prevention, fever-free dates, outcomes, bed reuse, persistence, reset, analytics and the complete judge walkthrough at the store level.

These checks do not prove every browser interaction or screen layout. Keyboard focus, modals, chart appearance, browser console warnings and mobile layouts require the manual checklist in [Phase 9 verification](docs/phase-9.md). Run the demonstration once in the browser before presenting it.

## Assumptions and limitations

- All patients are fictional.
- Role selection is not real authentication; client-side checks are not production security.
- LocalStorage is browser/origin-specific and has no cross-device or cross-tab synchronization.
- Changing the device timezone can change local-day grouping.
- Daily temperature measurements are a prototype proxy, not clinical proof of a full fever-free day.
- Invalid saved data falls back to a fresh fictional dataset with a warning.
- Production use requires a secure centralized database, authenticated access, audit logging and clinical validation.
