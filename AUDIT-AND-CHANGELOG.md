# CYD Production Calculator V1.4 — Revision Notes

## Revisions
1. Target Markup dashboard is editable from 0% to 2,000%. Selecting a difficulty fills the field with the configured default, but the field is no longer forced to remain above that default.
2. Removed the dashboard price recommendation selector. Base selling price now uses only the project Target Markup.
3. Settings now contain four difficulty groups (Sangat sulit, Sulit, Sedang, Mudah), each with editable Premium, Standard, and Competitive recommendation markup percentages. These values are reference recommendations only and do not alter the dashboard selling price.
4. Project History now has keyword search, status filter, and pagination capped at 20 projects per page.
5. Customer CRM now has keyword search, status filter, and pagination capped at 20 customers per page.

## Calculation
- Selling price = total production cost × (1 + project Target Markup / 100).
- Margin shown = (selling price − total production cost) / selling price × 100.
- Difficulty settings populate the Target Markup field when difficulty changes; manual project edits from 0% to 2,000% are accepted.

## Verification
- React JSX transpilation and Electron main/preload syntax checks to be run after packaging.
- Full Windows/Electron build and live database test remain required before operational deployment.


## V1.4.1 hotfix
- Fixed startup crash: `targetMarkupPrice` was referenced before its declaration in the React calculation setup. Moved its initialization before `basePrice`.
- React JSX transpilation and Electron main/preload syntax checks passed after the fix.


## V1.4.2 hotfix
- Fixed the next renderer startup crash reported by user: removed the obsolete dashboard recommendation block that referenced the deleted `tier` variable.
- Main dashboard now displays a short note that main selling price is based only on Target Markup; recommendation tiers remain in Settings.
- React JSX transpilation and Electron main/preload syntax checks passed.


## V1.5 revisions
- Restored dashboard recommendation information: Premium, Standard, and Competitive markup plus indicative selling prices now display according to the selected difficulty and the values configured in Settings & Backup.
- Main selling price remains calculated only from the project's Target Markup.
- Project History now has Edit (loads the saved project into the calculator and updates the existing record on save) and Delete actions.
- Customer CRM now has Edit form for customer details and Delete action.
- Added SQLite IPC handlers for project update/delete and customer delete; exposed methods through preload.
- Existing project/customer search, status filter, and 20-row pagination retained.
- Static checks: React JSX transpilation and Electron main/preload syntax passed. Full Windows runtime, CRUD, and database backup/restore tests still need verification on the user's PC.
