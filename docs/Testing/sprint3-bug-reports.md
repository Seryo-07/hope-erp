# Sprint 3 Bug Reports & Fix Verification (`S3-TST-06`)

* **Task ID:** S3-TST-06
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 3
* **Scope:** Consolidated defect log, reproduction steps, severity assessment, and live fix verification for issues discovered during Sprint 3 Human Resources & Regression testing (`S3-TST-01` through `S3-TST-05`).
* **Environment:** `http://localhost:5173` (Verified with `Maria Clara` [`admin@hope.com`, `ADMIN`/`SUPERADMIN`] and `Jade Jenner` [`user@hope.com`, `USER`])

---

## 1. Functional Bug Reports & Fix Verification (`BUG-S3`)

| Bug ID | Module & Related Test | Severity | Summary & Reproduction Steps | Expected vs. Actual Behavior | Fix Verification Status |
| :--- | :--- | :---: | :--- | :--- | :---: |
| **BUG-S3-01** | `Human Resources > Employees` (`HR-EMP-01`) | **High** | **Employees table initially rendered Department rows instead of Employee records**<br>1. Sign in as `Maria Clara` (`admin@hope.com`).<br>2. Open **Workspace > Human Resources > Employees**. | **Expected:** Displays seeded employee records (`00001 — John Smith`, etc.) with populated `GENDER`, `BIRTH DATE`, `HIRE DATE`, and `Job History` actions.<br>**Initial Actual:** Rendered 8 Department rows (`ACT — Accounting`, `BR1 — Sales Branch 1`, etc.) with `—` across personal/hire columns. | **Verified Fixed** — Re-tested on `localhost:5173`: `Employees` now displays `Active (42) \| Inactive (0) \| All (42)` with real employee records (`00001 — John Smith`, `Male (M)`, `1985-02-20`, `2010-05-11`) and `Job History` modals. |
| **BUG-S3-02** | `Human Resources > Employees > Inactive` (`HR-EMP-07`) | **High** | **`Cannot coerce the result to a single JSON object` error on `Restore Employee`**<br>1. Open **Human Resources > Employees > Inactive**.<br>2. Click **`Restore`** on a soft-deleted employee record and confirm in the **Restore Employee** modal. | **Expected:** Restores record to `Active` tab without PostgREST `.single()` coercion errors.<br>**Initial Actual:** Modal threw red error banner: `Cannot coerce the result to a single JSON object`. | **Verified Fixed** — Re-tested on `localhost:5173`: all 5 previously inactive employee records (`Inactive (5)` -> `Inactive (0)`) were restored cleanly into `Active (42)` with empty-state `No employees found.` in `Inactive`. |
| **BUG-S3-03** | `Administration > User Management > RIGHTS` (`HR-PERM-04`) | **High** | **Per-right HR toggles in `Save Rights` do not dynamically hydrate `USER` session restrictions**<br>1. Open **User Management > RIGHTS** for `Jade Jenner` (`user@hope.com`).<br>2. Toggle individual **Human Resources** checkboxes and click **`Save Rights`**.<br>3. Sign in as `Jade Jenner` (`user@hope.com`). | **Expected:** Sidebar links, mutation buttons (`+ Add`, `Edit`, `Delete`), and `Job History` salary visibility update dynamically according to saved checkboxes.<br>**Actual:** Saved granular checkboxes do not reliably reflect in `Jade Jenner`'s active `USER` session (continues `BUG-S2-01` behavior). | **Open (Pending Dev Fix)** — Logged for auth/permissions hydration sync on login and role update. |

---

## 2. Minor UI / Data Observations (`UI-S3`)

| Issue ID | Screen / Component | Severity | Observation & Impact | Status |
| :--- | :--- | :---: | :--- | :---: |
| **UI-S3-01** | `Human Resources > Jobs > Add Job` Modal (`HR-JOB-02`) | **Low** | Placeholder text inside the **Add Job** modal still displays department examples (`e.g. HRD, OPS, ITD` and `e.g. Human Resources`) copied from the **Add Department** modal. | **Logged (Low)** |
| **UI-S3-02** | `Employees > Job History > + Add History` (`HR-JH-03`) | **Low** | `JOB CODE *` and `DEPARTMENT *` in the **New Promotion / Transfer** inline form are free-text inputs rather than constrained dropdown selectors, increasing risk of invalid code entry if backend FK errors are unhandled. | **Logged (Low)** |
| **UI-S3-03** | `Workspace > Dashboard` KPI Cards (`REG-S2-01`) | **Low** | Dashboard KPI cards display `0` (`Total Customers: 0`, `Products: 0`, `Open Orders: 0`, `Revenue (MTD): $00.00`) despite live seeded records (`89` customers, `64` products, `126` sales) and use `$` instead of `₱`. | **Logged (Low)** |
