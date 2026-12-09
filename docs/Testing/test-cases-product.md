# Test Cases: Product and Price History (`S2-TST-02`)

* **Task ID:** S2-TST-02
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 2 (Due: Day 5)
* **Related PRs:** PR #43 (`S2-DEV-04`), PR #44 (`S2-DEV-05`), `S2-DEV-07`, `S2-DEV-08`
* **References:** Sprint 2 User Stories 4, 5, 7, and 8

---

## 1. View, Search, and Filter Products (Story 4)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **PROD-01** | Default list shows active products only | Database has active (`64`) and inactive/soft-deleted (`1`) product records. User has `Product View` right. | 1. Log in and open **Products** from the left sidebar.<br>2. Observe the default product list. | Only active products are displayed by default (`Active (64)` tab selected); inactive/soft-deleted rows are hidden. | Verified in UI: `Active (64)` is selected by default and active items (`AD0001`–`AP0002`) are listed. | **Pass** |
| **PROD-02** | Show deleted / Inactive records (with Restore right) | User has `Product View` and `Product Restore` rights. At least 1 inactive/soft-deleted product exists. | 1. Open **Products**.<br>2. Click the **`Inactive (1)`** or **`All (65)`** tab. | The 1 inactive/soft-deleted product record appears in the list and is visually distinguished from active products. | UI has `Active (64) \| Inactive (1) \| All (65)` tabs (1 inactive record exists in DB ready to test). | **Pending** |
| **PROD-03** | Inactive/deleted records hidden without Restore right | User has `Product View` right, but **does NOT** have `Product Restore` right. | 1. Log in as a user without Restore right.<br>2. Open **Products** and inspect available tabs/filters. | Soft-deleted records and the `Inactive (1)` / `All (65)` tabs (or "Show deleted" option) are hidden. | Currently logged in as `USER`; `Inactive (1)` and `All (65)` tabs are visible. Verify if `USER` lacks Restore right. | **To Verify** |
| **PROD-04** | Search product by description/name or code | Multiple active products exist with distinct `PROD CODE` (e.g., `AD0001`) and `DESCRIPTION` (e.g., `Toshiba Canvio 1 TB`). | 1. Type a product description/name in `Search products...`.<br>2. Clear search and type a `PROD CODE` (e.g., `AK0001`). | List updates to display only matching active product records for both description/name and code queries. | `Search products...` input is present in the top-right toolbar; functional search execution to be verified. | **Pending** |
| **PROD-05** | Filter products by category & search responsiveness | Demo dataset (`65` total products) is loaded (`S2-DBA-06`). | 1. Select a category from the **`All Categories`** dropdown.<br>2. Combine category filter with `Search products...` queries. | List filters accurately by category and remains responsive across the demo dataset. | `All Categories` dropdown is present in the UI toolbar alongside search. | **Pending** |
| **PROD-06** | Access denied without View right (UI & API) | User **does NOT** have `Product View` right. | 1. Log in and check the left sidebar (`WORKSPACE`) and `Dashboard`.<br>2. Send a direct `GET` request to the products API endpoint. | No `Products` menu item or dashboard tile appears. Direct API call returns `403 Forbidden`. | Not yet executed with a restricted user account. | **Pending** |

---

## 2. Add and Edit Products (Story 5)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **PROD-07** | Add new product with valid data | User has `Product Add` right. | 1. Click **`+ Add Product`**.<br>2. Fill in required fields (`PROD CODE`, `DESCRIPTION`, `UNIT`, Category) with valid values.<br>3. Save the record. | Product is created, appears in `Active`, and an insert entry is logged in `audit_log` with the logged-in user. | **To Verify:** `+ Add Product` button is not visible for the current `USER` session (confirm whether `USER` lacks `Product Add` right or if button is missing). | **To Verify** |
| **PROD-08** | Required field validation (Client & Server) | User has `Product Add` right. | 1. Open the Add Product form and submit with blank required fields.<br>2. Send a direct `POST` API request missing required fields. | UI blocks submission with validation errors; direct API call rejects the payload (`400`/`422`). | Blocked until testing with an account that has `Product Add` right. | **Pending** |
| **PROD-09** | `unit` allowed values constraint (Form & DB) | User has `Product Add` / `Edit` rights. Existing units observed: `ea`, `pc`. | 1. Inspect the `UNIT` dropdown options in the form.<br>2. Send a direct `POST`/`PUT` API request with an unlisted/invalid `unit` value. | Form restricts selection to allowed values (`ea`, `pc`, etc.); database constraint and API reject invalid `unit` values. | Existing rows confirm `ea` and `pc` values in `UNIT` column. Form/DB constraint check pending. | **Pending** |
| **PROD-10** | Edit existing product | User has `Product Edit` right. Active product `AD0001` exists. | 1. Click **`Edit`** on an existing product.<br>2. Modify `DESCRIPTION` or `UNIT` and save. | Changes are saved and reflected in the product list, and `audit_log` records the update with the logged-in user. | **To Verify:** Only the `Price` button is visible in the `ACTIONS` column for the current `USER` session (confirm `Product Edit` right on `USER` vs. PR #44). | **To Verify** |
| **PROD-11** | Add and Edit rights enforcement (UI & API) | User has `Product View` right only (no `Add` or `Edit` rights). | 1. Open **Products**.<br>2. Attempt direct `POST` (create) and `PUT`/`PATCH` (edit) API calls. | `+ Add Product` and `Edit` buttons are hidden; direct API calls return `403 Forbidden`. | In current `USER` session, `+ Add Product` and `Edit` buttons are hidden in UI; direct API `403` check pending. | **Pending** |

---

## 3. Manage Price History (Story 7)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **PRICE-01** | Add valid price row with effective date | User has `Price Add` right. Active product `AD0001` exists. | 1. Click the **`Price`** button in the `ACTIONS` column on `AD0001`.<br>2. Enter a valid `amount` (in `₱`) and `effective_date`.<br>3. Save the price entry. | Price row is added to the product's price history list with the specified amount and effective date, and audited in `audit_log`. | `Price` button is visible in the `ACTIONS` column on every product row. | **Pending** |
| **PRICE-02** | Reject duplicate effective date on same product (Add) | Product `AD0001` already has a price with `effective_date = 2026-12-09`. User has `Price Add` right. | 1. Attempt to add a new price for `AD0001` with `effective_date = 2026-12-09`.<br>2. Also test via direct `POST` API call. | UI and database unique constraint (`product_id, effective_date`) block the duplicate entry and display a clear error message. | Not yet executed. | **Pending** |
| **PRICE-03** | Allow same effective date across different products | `AD0001` has a price with `effective_date = 2026-12-09`. User has `Price Add` right. | 1. Click **`Price`** on `AD0002` and add a price with `effective_date = 2026-12-09`. | Price row is saved successfully without conflict. | Not yet executed. | **Pending** |
| **PRICE-04** | Edit existing price row | User has `Price Edit` right. Product has an existing price row. | 1. Open **`Price`** history for a product and click **Edit** on a price row.<br>2. Change the `amount` or `effective_date` (to a non-conflicting date) and save. | Price row updates accurately and logs the change in `audit_log`. | Not yet executed. | **Pending** |
| **PRICE-05** | Reject duplicate effective date on Edit | Product has prices on `2026-11-15` and `2026-12-09`. User has `Price Edit` right. | 1. Edit the `2026-11-15` price row and change its `effective_date` to `2026-12-09`.<br>2. Save. | Update is blocked by form/DB constraint with a clear duplicate-date error message. | Not yet executed. | **Pending** |
| **PRICE-06** | Delete existing price row | User has `Price Delete` right. Product has a price row. | 1. Open **`Price`** history and click **Delete** on a price row.<br>2. Confirm deletion. | Price row is removed/deleted according to price rules and logged in `audit_log`. | Not yet executed. | **Pending** |
| **PRICE-07** | Per-action Price rights (UI & API) | User has `Product View` right, but lacks one or more of `Price Add`, `Price Edit`, `Price Delete`. | 1. Click **`Price`** to view price history.<br>2. Attempt direct `POST`, `PUT`/`PATCH`, and `DELETE` API calls for prices without the corresponding right. | Buttons for unauthorized price actions are hidden; direct API calls return `403 Forbidden`. | Not yet executed. | **Pending** |

---

## 4. Show Current Price (Story 8)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **PRICE-08** | Current price picks latest effective date $\le$ today | Today is `2026-12-09`. Product has prices on `2026-11-01` (`₱50.00`), `2026-12-05` (`₱58.00`), and `2026-12-20` (`₱65.00`). | 1. Open **Products** and inspect the **`CURRENT PRICE`** column.<br>2. Open the **`Price`** modal to verify effective dates. | `CURRENT PRICE` displays **`₱58.00`** (latest effective date $\le$ today, ignoring future-dated `₱65.00`). | `CURRENT PRICE` column displays formatted peso values (e.g., `₱58.00` on `AD0001`); effective date rule to be verified inside `Price` modal. | **Pending** |
| **PRICE-09** | Current price includes price effective today | Today is `2026-12-09`. Product has a price with `effective_date = 2026-12-09` (`₱75.00`). | 1. Open **Products** and check the **`CURRENT PRICE`** column. | `CURRENT PRICE` displays **`₱75.00`** (`effective_date <= today`). | Not yet executed. | **Pending** |
| **PRICE-10** | Display "No current price" when no price is in effect | Product has either **no price rows** or only **future-dated** price rows (`effective_date > today`). | 1. Check products with no active/past effective price in the **`CURRENT PRICE`** column (including `Inactive (1)` or newly added products). | `CURRENT PRICE` column explicitly displays **`"No current price"`**. | Visible rows (`AD0001`–`AP0002`) all have active prices; test with a newly added product without a current price. | **Pending** |
