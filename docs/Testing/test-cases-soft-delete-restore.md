# Test Cases: Soft Delete & Restore (`S2-TST-03`)

* **Task ID:** S2-TST-03
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 2 (Due: Day 7)
* **Related PRs:** PR #42 (`S2-DEV-03`), `S2-DEV-06`, `S2-DBA-04`
* **References:** Sprint 2 User Stories 3 and 6 (Soft Delete, Active Child Record Check, and Restore)

---

## 1. Customer Soft Delete & Active Child Record Check (Story 3)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **DEL-CUST-01** | Soft delete customer with no active children | User has `Customer Delete` right. Active customer exists with **zero** active child records. | 1. Navigate to **Customers**.<br>2. Trigger **Delete** on the eligible customer.<br>3. Confirm the deletion prompt.<br>4. Inspect `Active` / `Inactive` tabs and the database `customers` table. | Confirmation dialog appears before deletion. Customer is removed from `Active`, appears under `Inactive`, database row remains with soft-delete flag set, and `audit_log` / `STAMP` records the delete action with user ID. | Verified in `Inactive (2)` tab before restore: `C0087` (`Metro Business Ctr`) and `C0088` (`Ortigas Suite`) retained their DB rows with red `Inactive` status badges and `DELETE authenticator` audit timestamps. Live delete trigger still pending on an admin/delete-enabled account. | **Partial Pass** |
| **DEL-CUST-02** | Cancel customer delete confirmation | User has `Customer Delete` right. Active customer exists. | 1. Click **Delete** on a customer.<br>2. Click **Cancel** (or close modal) on the confirmation dialog. | Dialog closes with no changes; customer stays in `Active` and no delete entry is written to `audit_log`. | Pending execution with a `Customer Delete`-enabled account (`USER` account `Jade Jenner` does not display a Delete button in the list or Edit Customer modal). | **Pending** |
| **DEL-CUST-03** | Block customer delete when active child records exist (UI) | User has `Customer Delete` right. Active customer has at least 1 **active** child record. | 1. Click **Delete** on the customer with active children.<br>2. Confirm the prompt. | Deletion is **blocked**; a clear error message explains that active child records exist. Customer remains `Active`. | Pending execution with a `Customer Delete`-enabled account. | **Pending** |
| **DEL-CUST-04** | Block customer delete when active child records exist (API / DB Check) | User has `Customer Delete` right. Customer has active child records. | 1. Send a direct `DELETE` (or soft-delete) API request for the customer ID. | Server/DB check rejects the request (`400`/`409` error) with an active child record message; soft-delete flag is not set. | Pending API test via DevTools / REST client. | **Pending** |
| **DEL-CUST-05** | Allow customer delete when child records are already inactive/soft-deleted | User has `Customer Delete` right. Customer has child records, all of which are already inactive/soft-deleted (no *active* children). | 1. Click **Delete** on the customer and confirm. | Deletion succeeds because no **active** child records exist; customer moves to `Inactive` and is logged in `audit_log`. | Pending execution with a `Customer Delete`-enabled account. | **Pending** |

---

## 2. Product Soft Delete & Active Child Record Check (Story 6)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **DEL-PROD-01** | Soft delete product with no active children | User has `Product Delete` right. Active product exists (e.g., `TDEL01`) with **no** active child records. | 1. Navigate to **Products**.<br>2. Trigger **Delete** on the eligible product and confirm.<br>3. Inspect `Active (64)` vs `Inactive (1)` counts and database `products` table. | Confirmation dialog appears. Product disappears from `Active`, increments `Inactive` count, retains its row in DB with soft-delete flag set, and logs the delete in `audit_log`. | Verified `Inactive (1)` tab retains soft-deleted product `TDEL01` (`Temporary Test Product`); live delete trigger pending on a `Product Delete`-enabled account. | **Pending** |
| **DEL-PROD-02** | Cancel product delete confirmation | User has `Product Delete` right. Active product exists. | 1. Click **Delete** on a product.<br>2. Click **Cancel** on the confirmation prompt. | Dialog closes; product remains `Active` with no `audit_log` entry created. | Pending execution with a `Product Delete`-enabled account. | **Pending** |
| **DEL-PROD-03** | Block product delete when active child records exist (UI & API) | User has `Product Delete` right. Active product has at least 1 **active** child record. | 1. Click **Delete** on the product and confirm.<br>2. Also test via direct `DELETE` API call. | Both UI and API block deletion and return a clear error explaining that active child records exist. Product remains `Active`. | Pending execution with a `Product Delete`-enabled account. | **Pending** |
| **DEL-PROD-04** | Allow product delete when only historical/inactive children exist | User has `Product Delete` right. Product has no active child records. | 1. Click **Delete** on the product and confirm. | Soft delete succeeds; product moves to `Inactive` and action is logged in `audit_log`. | Pending execution with a `Product Delete`-enabled account. | **Pending** |

---

## 3. Restore Soft-Deleted Records & Permissions (Stories 3 & 6)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **REST-01** | Restore soft-deleted customer | User has `Customer Restore` right. Soft-deleted customers exist in `Inactive (2)`. | 1. Open **Customers** and click **`Inactive (2)`**.<br>2. Click **`Restore`** on a soft-deleted customer and confirm. | Confirmation modal (`Restore Customer`) appears; upon confirming, soft-delete flag is cleared, record returns to the `Active` list, `Inactive` count decreases, and restore is logged in `audit_log`. | Verified on `localhost:5173`: clicking `Restore` on `C0087` opened the `Restore Customer` confirmation modal; after confirming restore, `Active` count increased to `89` and `Inactive` dropped to `0` (`No customers found.`). | **Pass** |
| **REST-02** | Restore soft-deleted product | User has `Product Restore` right. Soft-deleted product `TDEL01` exists in `Inactive (1)`. | 1. Open **Products** and click the **`Inactive (1)`** tab.<br>2. Click **Restore** on the inactive product. | Product's soft-delete flag is cleared, record moves back to `Active`, and restore is recorded in `audit_log`. | **Bug / Missing UI Control:** On `localhost:5173`, `Products > Inactive (1)` displays `TDEL01` (`Temporary Test Product`), but the **`ACTIONS` column is completely empty** (no `Restore` button is rendered). | **Fail** |
| **REST-03** | Restored record behaves normally in search and dropdowns | Customer `C0087` was just restored in `REST-01`. | 1. Search for `C0087` in the default `Active (89)` view.<br>2. Verify status and audit stamp. | Restored record appears in default active lists and search results with `Active` status. | Verified on `localhost:5173`: searching `C0087` under `Active (89)` returns `C0087 Metro Business Ctr` with green `Active` badge and `RESTORE authenticator 2026-12-09 06:59 PM` stamp. | **Pass** |
| **REST-04** | Delete and Restore UI/API rights enforcement | User (`Jade Jenner`, role `USER`) lacks `Delete` rights. | 1. Inspect **Customers** and **Products** lists and Edit modals.<br>2. Send direct `DELETE` and restore API requests without permission. | **Delete** and **Restore** buttons are hidden in UI for unauthorized users; direct API calls return `403 Forbidden`. | UI verified for `USER` account (`Jade Jenner`): `Delete` button is hidden on both Customers and Products rows as well as inside the `Edit Customer` modal (`C0087`). Direct API `403` check pending. | **Partial Pass** |
