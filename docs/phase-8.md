# Phase 8: UI refinement and demo reset

Shared refinements improve card sizing, long text wrapping, small-screen layouts,
table scrolling, focus/disabled states, form readability and empty states.
Modal headings remain visible while scrolling; action buttons wrap on narrow screens.
Touch controls are larger and mobile inputs use 16px text. Toasts share the design
system and errors remain visible longer. Existing workflows keep their validation
and confirmation dialogs.

Mobile navigation focuses the menu when opened, closes with Escape and restores
focus to its toggle. Desktop navigation remains fixed. Narrow tables scroll inside
their containers, while very small screens use a single column for summary cards.

The Administrator dashboard now includes Reset Demo Data. Its modal explains
replacement of current demo records and requires a checkbox plus explicit reset
submission. Cancel, Close and Escape do not call reset. Successful reset restores
74 admitted patients, 74 occupied beds, 17 historical recovered and 3 deceased,
with dates relative to today. It preserves the selected role. Save failures leave
existing records unchanged and display inline and toast errors.

No clinical mutation rules were changed and no dependencies were installed.
Existing modern-browser native dialog requirements remain.

## Manual verification

1. Inspect role selection and every role dashboard at 1440px, 1024px, 768px,
   390px and 320px widths. Check cards, labels, long patient IDs and no page overflow.
2. Open/close mobile navigation by pointer and keyboard; verify Escape and link
   navigation close it and all links remain accessible.
3. Scroll wide patient tables within their containers; use Tab to reach actions.
4. Open temperature, visit, admission and outcome dialogs; inspect focus outlines,
   readable inputs, keyboard focus containment and wrapped action buttons.
5. Verify success/error notifications and empty search results.
6. As Administrator, open Reset Demo Data. Check that the submit button is disabled
   until acknowledgment. Cancel or Escape and verify no patient changes.
7. After modifying demo records, confirm reset. Verify the original counts,
   today-relative dates, preserved Administrator role and persistence after refresh.
8. Nurse and Doctor must not see reset controls; centralized role checks reject reset.

Automated checks: node --test tests/*.test.mjs; npm run lint; npm run build.
Reset tests verify restored records and dates, persistence, role preservation,
role restrictions and failure atomicity. Browser appearance, keyboard interaction,
confirmation cancellation and mobile layout require manual verification.
Phase 9 remains the complete functional review and bug-fix pass.
