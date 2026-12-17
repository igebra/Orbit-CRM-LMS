# Orbit CRM compact sidebar — standalone draft

**Not integrated, merged, or deployed.** This draft is stored on the isolated `draft/compact-sidebar` branch. Do not merge or deploy it until approved. `vercel.json` disables automatic Git deployment for this branch only; do not copy that branch-only configuration into the eventual implementation branch.

## Contents
- app/components/OrbitCompactSidebar.tsx — proposed alternative; cloned existing role/navigation logic and changed presentation only.
- app/components/OrbitCompactSidebar.module.css — scoped style with 96px compact and 248px expanded layouts.

Uses existing OrbitNavIcon, /orbit-logo.svg, Next.js router and Supabase client environment variables. No new dependencies.

## Future integration (only after approval)
1. Create a feature branch from the current CRM main. Copy these two files into app/components without overwriting OrbitSidebar.tsx.
2. Opt in on a single page by importing OrbitCompactSidebar in place of OrbitSidebar and adding `data-orbit-compact-layout` to its existing direct parent grid. Keep the old component and CSS. Review page-specific shell CSS for conflicts; other pages are not opted in.
3. Verify compact/expanded navigation, CRM submenu, active section, scrolling, keyboard focus, sign out, pending access indicator and all role-based menu restrictions. Confirm 96px and 248px at desktop sizes and responsive behavior in narrow viewports.
4. Run repository lint, type checks and tests, preview visually, and deploy only after explicit approval.
5. Rollback: remove the opt-in attribute and restore the old component import (old sidebar is preserved).

Draft retains the existing sidebar's authentication and authorization-display logic; it does not expand access or change database policies. The current component was inspected from main; rebase/review against the then-current code before integration. The package is not yet compiled in the full Next.js project or visually checked in a real browser.

