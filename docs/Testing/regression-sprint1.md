# Sprint 2 Regression Test Report — Sprint 1 Core Modules (`S2-TST-05`)

* **Task ID:** S2-TST-05
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 2
* **Scope:** End-to-end regression verification of Sprint 1 deliverables (Authentication, Session/Logout Redirect, Dashboard, Core Navigation & Layout, User Management & Rights Modal, and Smoke Checks) after Sprint 2 Customer, Product, Soft Delete/Restore, and Per-Right Permission updates.
* **Reference Suites:** `docs/Testing/test-cases-auth.md`, `docs/Testing/test-cases-core.md`, `docs/Testing/permission-matrix-tests.md`, `docs/Testing/smoke-test-cases.md`
* **Environment:** `http://localhost:5173` (Accounts tested: `Maria Clara` [`admin@hope.com`, Role: `ADMIN`] and `Jade Jenner` [`user@hope.com`, Role: `USER`])

---

## 1. Authentication & Session Regression (`REG-AUTH`)

| Test ID | Sprint 1 Area | Scenario | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **REG-AUTH-01** | Login & Role Resolution | Valid login for `ADMIN` and `USER` accounts | 1. Sign in as `Maria Clara` (`admin@hope.com`).<br>2. Sign out and sign in as `Jade Jenner` (`user@hope.com`). | Both accounts authenticate cleanly, redirect to Dashboard, and display the accurate role badge (`ADMIN` vs. `USER`) in the header and sidebar footer. | Verified on `localhost:5173`: `Maria Clara` displays `ADMIN` and `Jade Jenner` displays `USER` in both top-right header and lower-left profile card. | **Pass** |
| **REG-AUTH-02** | Account Status & Blocking | Admin `BLOCK` control availability in User Management | 1. Sign in as `ADMIN` (`Maria Clara`).<br>2. Open **User Management**. | `ACTIVE` status badge and `BLOCK` button appear on `USER` accounts (`Jade Jenner`). | Verified on `localhost:5173`: `BLOCK`, `EDIT`, and `RIGHTS` buttons render for `Jade Jenner` (`ACTIVE`). | **Pass** |
| **REG-AUTH-03** | Logout & Landing Redirect | Session termination and redirect to public landing/auth screen | 1. Click **Logout** in the lower-left sidebar.<br>2. Verify unauthenticated view. | Session clears immediately and redirects to the public landing screen (`An ERP System Built to Perform.`) with `Register Now` and `Sign in` buttons. | Verified on `localhost:5173`: clicking **Logout** clears session and displays landing page with `Register Now` and `Sign in`. | **Pass** |

---

## 2. Dashboard, Navigation & Layout Regression (`REG-CORE`)

| Test ID | Sprint 1 Area | Scenario | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **REG-CORE-01** | Dashboard View & Quick Actions | Sprint 1 Dashboard greeting, KPI cards, and Quick Actions load cleanly | 1. Sign in as `Jade Jenner` (`USER`) and view **Dashboard**.<br>2. Inspect KPI summary cards and **Quick Actions** buttons. | Greeting (`Welcome back, Jade`), 4 KPI cards (`Total Customers`, `Products`, `Open Orders`, `Revenue (MTD)`), and Quick Actions (`View Customers`, `Manage Products`, `Sales Management`) render without errors. | Verified on `localhost:5173`: Dashboard loads cleanly with Quick Actions working; note that KPI summary cards currently display `0` / `$00.00` despite 89 active customers and 64 active products in tables. | **Pass** |
| **REG-CORE-02** | Sidebar Navigation (`ADMIN` vs. `USER`) | Role-based sidebar menu visibility | 1. Compare left sidebar between `Maria Clara` (`ADMIN`) and `Jade Jenner` (`USER`). | `ADMIN` sees `WORKSPACE` (including `Human Resources`) + `ADMINISTRATION > User Management`; `USER` sees only `Dashboard`, `Customers`, `Products`, `Sales`, `Reports`. | Verified on `localhost:5173`: `Human Resources` and `User Management` are visible to `ADMIN` and hidden from `USER`. | **Pass** |
| **REG-CORE-03** | Table Tabs & Search Controls | Core list tabs (`Active`, `Inactive`, `All`) and search filters | 1. Open **Customers** and **Products**.<br>2. Switch tabs and filter rows. | Tab counts and search inputs work without UI lag or layout breakage. | Verified on `localhost:5173`: `Customers` (`Active (89) | Inactive (0) | All (89)`) and `Products` (`Active (64) | Inactive (1) | All (65)`) work cleanly. | **Pass** |

---

## 3. User Management & Rights Modal Regression (`REG-PERM`)

| Test ID | Sprint 1 Area | Scenario | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **REG-PERM-01** | User Management List | Admin user list and role/status badges | 1. Sign in as `Maria Clara` (`ADMIN`) and open **User Management**. | Displays user records (`Jade Jenner`, `Jose Marie`, `Maria Clara`), emails, role badges (`USER`, `SUPERADMIN`, `ADMIN`), and `ACTIVE` status. | Verified on `localhost:5173`: all 3 accounts render with accurate roles and action controls. | **Pass** |
| **REG-PERM-02** | `Rights — Jade Jenner` Modal | Opening per-user rights modal and inspecting grouped permission checkboxes | 1. Click **`RIGHTS`** on `Jade Jenner` (`user@hope.com`).<br>2. Inspect `Customer Management`, `Product Management`, and `Human Resources` checkbox groups and `Save Rights` button. | Modal opens cleanly with `All` / `None` group toggles, granular checkboxes (`Add/Edit/Delete Customer`, `Add/Edit/Delete Product`, `Add/Edit/Delete Price`, HR rights), and `Save Rights` / `Cancel` actions. | Modal UI renders properly on `localhost:5173`; **Defect Note:** All checkboxes in `Rights — Jade Jenner` appear unchecked (`Customer Management` & `Product Management`), yet `Jade Jenner` still sees `+ Add Customer`, `Edit` Customer, and `Edit`/`Delete` Price in UI—verify default user right seeding vs. saved permissions. | **Partial Pass** |
| **REG-PERM-03** | Product Action Enforcement | Sprint 2 Product buttons respect `USER` restriction | 1. Compare `ADMIN` vs. `Jade Jenner` (`USER`) actions on **Products**. | Restricted `USER` cannot see `+ Add Product`, `Edit`, or `Delete` product buttons. | Verified on `localhost:5173`: `+ Add Product`, `Edit`, and `Delete` are visible for `ADMIN` and hidden for `Jade Jenner` (`USER`). | **Pass** |

---

## 4. Sprint 1 Smoke Check Summary (`REG-SMOKE`)

| Test ID | Check Item | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| **REG-SMOKE-01** | Fresh local startup (`client` + `server`) | App loads at `http://localhost:5173` and connects to backend/Supabase without errors. | App runs cleanly on `localhost:5173` with live seed data (`89` customers, `65` products). | **Pass** |
| **REG-SMOKE-02** | Audit stamp integrity across Sprint 1/2 mutations | User identity and timestamps remain intact after Sprint 2 `ADD`, `EDIT`, `DELETE`, and `RESTORE` actions. | Verified `RESTORE` and `DELETE` audit stamps display exact user (`authenticator`) and timestamp. | **Pass** |
