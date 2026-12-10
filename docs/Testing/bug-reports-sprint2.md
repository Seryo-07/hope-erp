# Sprint 2 Bug Reports & Fix Verification Log (`S2-TST-06`)

* **Task ID:** S2-TST-06
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 2
* **Scope:** Formal defect tracking, reproduction steps, severity classification, and fix verification for issues identified during Sprint 2 QA execution (`S2-TST-03`, `S2-TST-04`, and `S2-TST-05`) on `http://localhost:5173`.
* **Test Environment:** `http://localhost:5173` (Accounts tested: `Maria Clara` [`admin@hope.com`, Role: `ADMIN`] and `Jade Jenner` [`user@hope.com`, Role: `USER`])

---

## 1. Defect Summary Matrix

| Bug ID | Module | Summary | Severity | Assigned To | Related Test ID | Status |
| :--- | :--- | :--- | :---: | :--- | :--- | :---: |
| **BUG-S2-01** | User Management (`Save Rights`) | Toggling `Add Product` in `Rights — Jade Jenner` and clicking `Save Rights` does not grant `+ Add Product` in `USER` session, while unchecked modules (`Customer`, `Sales`, `HR`) remain accessible | **High** | Developer & UI / DB Admin | `REG-PERM-02`, `PERM-PROD-02` | **Open** |
| **BUG-S2-02** | User Management / Products (`Inactive`) | No `Restore Product` permission checkbox in `User Management > RIGHTS` modal (`Restore` on `Products > Inactive (1)` is restricted to `ADMIN` only) | **Medium** | Developer & UI / DB Admin | `PERM-PROD-05` | **Open** |
| **BUG-S2-03** | Dashboard KPI Cards | Dashboard summary cards display `0` / `$00.00` despite populated active Customer (`89`), Product (`64`), and Sales (`126`) records | **Low** | Developer & UI | `REG-CORE-01` | **Open** |

---

## 2. Detailed Bug Reports & Fix Verification

### `BUG-S2-01` — `Save Rights` Changes Do Not Enforce Granular Product/Customer/HR Rights in `USER` Session
* **Severity:** High
* **Module:** Administration > User Management (`Rights` Modal) / Product Management / Sidebar Navigation
* **Environment:** `http://localhost:5173` (`Maria Clara` [`ADMIN`] and `Jade Jenner` [`USER`])
* **Preconditions:** `Jade Jenner` (`user@hope.com`) has `USER` role.
* **Steps to Reproduce:**
  1. Sign in as `Maria Clara` (`admin@hope.com`) and navigate to **Administration > User Management**.
  2. Click **`RIGHTS`** on `Jade Jenner` (`user@hope.com`) and observe that all checkboxes across `Customer Management`, `Product Management`, `Human Resources`, `Sales`, and `Reports` appear unchecked.
  3. Check **`Add Product`** under `Product Management` and click **`Save Rights`**.
  4. Log out and sign in as `Jade Jenner` (`user@hope.com`).
  5. Open **Products**, **Customers**, **Sales**, and **Reports**.
* **Expected Result:** `+ Add Product` appears on **Products** for `Jade Jenner`, while modules/actions left unchecked (`Customer Add/Edit`, `Sales Add/Edit`, `Human Resources`) remain restricted.
* **Actual Result:** `+ Add Product` still does **not** appear on **Products** for `Jade Jenner` after saving, whereas unchecked actions (`+ Add Customer`, `Edit` Customer, `+ Add Sale`, `Edit` Sale, `Edit/Delete` Price) and the `Human Resources` sidebar link (on `Sales` and `Reports` views) are visible.
* **Fix Verification Status:** **Open — Awaiting Fix.** Re-verify after Developer & UI / DB Admin fixes `Save Rights` persistence and frontend permission hydration.

---

### `BUG-S2-02` — Missing `Restore Product` Granular Permission Toggle in `User Management > RIGHTS`
* **Severity:** Medium
* **Module:** User Management (`Rights` Modal) / Product Management (`Inactive` Tab)
* **Environment:** `http://localhost:5173` (`Maria Clara` [`ADMIN`] and `Jade Jenner` [`USER`])
* **Preconditions:** Soft-deleted product `TDEL01` exists under `Products > Inactive (1)`.
* **Steps to Reproduce:**
  1. Sign in as `Maria Clara` (`admin@hope.com`), open **Products > Inactive (1)**, and confirm the green **`Restore`** button is visible for `TDEL01`.
  2. Open **Administration > User Management > RIGHTS** for `Jade Jenner` (`user@hope.com`) and inspect the `Product Management` permission group (`Add Product`, `Edit Product`, `Delete Product`, `Add Price`, `Edit Price`, `Delete Price`).
  3. Sign in as `Jade Jenner` (`user@hope.com`) and inspect **Products > Inactive (1)**.
* **Expected Result:** `User Management > RIGHTS` includes a `Restore Product` toggle (or `Delete Product` governs restore), allowing delegated `USER` accounts to restore inactive products when granted.
* **Actual Result:** `Restore` on `Products > Inactive (1)` works for `ADMIN` (`Maria Clara`), but `User Management > RIGHTS` has no `Restore Product` permission option to grant to `USER` accounts (`Jade Jenner` sees an empty `ACTIONS` column).
* **Fix Verification Status:** **Open — Awaiting Fix.** Re-verify once `Restore Product` right is added or documented as `ADMIN`-only by design.

---

### `BUG-S2-03` — Dashboard KPI Cards Show `0` / `$00.00` Despite Live Records in Customers, Products, and Sales
* **Severity:** Low
* **Module:** Dashboard (`WORKSPACE > Dashboard`)
* **Environment:** `http://localhost:5173` (`Jade Jenner` [`USER`])
* **Preconditions:** Database contains `89` active customers, `64` active products, and `126` active sales records.
* **Steps to Reproduce:**
  1. Sign in to `http://localhost:5173` and view **Dashboard**.
  2. Compare KPI summary cards (`Total Customers`, `Products`, `Open Orders`, `Revenue (MTD)`) with live counts in **Customers**, **Products**, and **Sales**.
* **Expected Result:** KPI summary cards reflect live database aggregates (`89` customers, `64` products, active orders/MTD revenue).
* **Actual Result:** `Total Customers`, `Products`, and `Open Orders` display `0`, and `Revenue (MTD)` displays `$00.00`.
* **Fix Verification Status:** **Open — Awaiting Fix.** Re-verify Dashboard KPI cards once live aggregate queries are connected.

---

## 3. Verified Functionality & Passed Checks in Sprint 2

| Item ID | Area | Verification Summary | Verified By | Status |
| :--- | :--- | :--- | :--- | :---: |
| **VER-S2-01** | Admin Full CRUD & Restore (`Customers` & `Products`) | Verified on `localhost:5173` under `Maria Clara` (`ADMIN`) that `+ Add Customer`, `Edit`, `Delete` on **Customers** and `+ Add Product`, `Edit`, `Delete`, plus `Restore` on **Products > Inactive (1)** (`TDEL01`) render properly. | Jian Dominic Delos Reyes | **Verified Pass** |
| **VER-S2-02** | Product Action Restriction on `USER` Role | Verified on `localhost:5173` that `Edit` and `Delete` product buttons remain hidden for `Jade Jenner` (`USER`). | Jian Dominic Delos Reyes | **Verified Pass** |
| **VER-S2-03** | Sales & Reports Module Load (`USER` Role) | Verified on `localhost:5173` that **Sales Management** (`Active (126) | Inactive (1) | All (127)`, including `RESTORE` audit stamp on `TST12`) and **Reports** (`Top Products` / `Top Sales` with `Print` and `Save as PDF`) load cleanly without crashes. | Jian Dominic Delos Reyes | **Verified Pass** |
| **VER-S2-04** | Customer Soft-Delete & Restore Audit Trail | Verified on `localhost:5173` that restoring `C0087` from `Customers > Inactive` returns it to `Active` with `RESTORE` audit stamp (`authenticator` + timestamp). | Jian Dominic Delos Reyes | **Verified Pass** |
