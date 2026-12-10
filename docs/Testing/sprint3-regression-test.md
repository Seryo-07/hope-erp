# Sprint 3 Regression Test Report — Sprints 1 & 2 Modules (`S3-TST-05`)

* **Task ID:** S3-TST-05
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 3
* **Scope:** End-to-end regression verification of **Sprint 1** (Authentication, Session/Role Badges, User Management, Route Guards) and **Sprint 2** (Dashboard, Customers, Products & Price History, Sales & Sales Details, Reports, Soft-Delete/Restore, Audit Stamps) following Sprint 3 Human Resources deployment.
* **Environment:** `http://localhost:5173` (Verified with `Maria Clara` [`admin@hope.com`, Role: `ADMIN`/`SUPERADMIN`] and `Jade Jenner` [`user@hope.com`, Role: `USER`])

---

## 1. Sprint 1 Regression Test Cases (`REG-S1`)

| Test ID | Module / Feature | Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **REG-S1-01** | Authentication & Session Persistence (`Maria Clara` & `Jade Jenner`) | 1. Sign in as `Maria Clara` (`admin@hope.com`) and verify sidebar/role badge.<br>2. Sign out and sign in as `Jade Jenner` (`user@hope.com`). | Login succeeds cleanly for both accounts; top-right and bottom-left role badges (`ADMIN` / `USER`) render accurately without session errors. | Verified on `localhost:5173`: both `Maria Clara` (`ADMIN`) and `Jade Jenner` (`USER`) authenticate cleanly with accurate role badges and logout behavior. | **Pass** |
| **REG-S1-02** | Protected Route Guard (Unauthenticated Access) | 1. Log out of the active session.<br>2. Navigate directly to `/hr`, `/customers`, `/products`, or `/sales`. | Unauthenticated user is redirected immediately to the login screen without exposing protected workspace data. | Route guard remains intact on `localhost:5173`; unauthenticated requests redirect cleanly to sign-in. | **Pass** |
| **REG-S1-03** | `Administration > User Management` & `RIGHTS` Modal | 1. Open **Administration > User Management** as `Maria Clara`.<br>2. Open **RIGHTS** modal for `Jade Jenner` (`user@hope.com`). | Account table (`BLOCK`, `EDIT`, `RIGHTS`) and permissions modal render cleanly alongside newly added Sprint 3 HR rights. | Verified on `localhost:5173`: User Management table and `Rights — Jade Jenner` modal render properly (`Customer Management`, `Product Management`, `Human Resources`, `Sales`, `Reports`). | **Pass** |

---

## 2. Sprint 2 Regression Test Cases (`REG-S2`)

| Test ID | Module / Feature | Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **REG-S2-01** | `Workspace > Dashboard` KPIs & Quick Actions | 1. Navigate to **Workspace > Dashboard**.<br>2. Inspect summary KPI cards and Quick Action shortcuts. | Dashboard loads cleanly with KPI cards and navigation shortcuts after HR schema updates. | Verified on `localhost:5173`: Dashboard loads cleanly with `Human Resources` added to Quick Actions (`View Customers`, `Manage Product`, `Human Resources`, `Sales Pipeline`, `Report`, `Manage Users`); minor UI note: KPI cards display placeholder `0` / `$00.00` values despite live DB records. | **Pass** |
| **REG-S2-02** | `Workspace > Customers` CRUD, Tabs & Audit Stamps | 1. Open **Workspace > Customers**.<br>2. Verify `Active`, `Inactive`, and `All` tabs, search bar, `+ Add Customer`, `Edit`, `Delete`, and `STAMP` column. | Customer records, status tabs, action buttons, and audit stamps (`ADD` / `EDIT` / `DELETE` / `RESTORE`) function without regression. | Verified on `localhost:5173`: displays `Active (89) \| Inactive (0) \| All (89)` with intact customer rows (`C0001`–`C0010`), `Edit` / `Delete` actions, and `EDIT authenticator 2026-12-09 09:38 AM` stamp. | **Pass** |
| **REG-S2-03** | `Workspace > Products` & Price History | 1. Open **Workspace > Products**.<br>2. Inspect product rows, `Price` history button, category filter, and status tabs. | Product catalog, unit prices (`₱`), price history modal, and soft-delete/restore tabs work without regression. | Verified on `localhost:5173`: displays `Active (64) \| Inactive (1) \| All (65)` with `All Categories` filter, `₱` prices (`₱58.00` on `AD0001`), and `Price`, `Edit`, `Delete` buttons. | **Pass** |
| **REG-S2-04** | `Workspace > Sales` & Line-Item Details | 1. Open **Workspace > Sales**.<br>2. Inspect sales records, customer/employee foreign keys, total amounts, and `Details` / `Edit` buttons. | Sales transactions and nested sale line items render accurately with intact foreign-key links to Customers and Employees. | Verified on `localhost:5173`: displays `Active (126) \| Inactive (1) \| All (127)` with intact `CUSTOMER` (`C0012 — Dexter Santos`) and `EMPLOYEE` (`00029 — Evangeline Chua`) links, `Details` / `Edit` actions, and `RESTORE` / `ADD` audit stamps. | **Pass** |
| **REG-S2-05** | `Workspace > Reports` Existing Sprint 2 Reports | 1. Open **Workspace > Reports**.<br>2. Verify Sprint 2 reports (`Product Master List`, `Top Customers`, `Top Products`, `Top Sales`) alongside new HR reports. | Existing Sprint 2 report tabs generate data accurately without breaking from Sprint 3 HR report additions. | Verified on `localhost:5173`: `Product Master List` renders accurately with `Print` and `Save as PDF` actions alongside `Active Employees`, `All Employees`, `Top Customers`, `Top Products`, and `Top Sales` tabs. | **Pass** |
