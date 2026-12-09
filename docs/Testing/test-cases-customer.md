# Test Cases: Customer Module (`S2-TST-01`)

* **Task ID:** S2-TST-01
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 2
* **Related PRs:** PR #40 (`S2-DEV-01`), PR #41 (`S2-DEV-02`), PR #42 (`S2-DEV-03`)
* **References:** Sprint 2 User Stories 1, 2, and 3

---

## 1. View, Search, and Filter Customers (Story 1)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **CUST-01** | Default list shows active customers only | Database has active and soft-deleted/inactive customer records. User has `Customer View` right. | 1. Log in and open **Customers** from the left sidebar.<br>2. Observe the default customer list. | Only active customers are displayed by default (`Active (18)` tab selected); soft-deleted/inactive rows are hidden. | Verified on `localhost:5173`: `Active (18)` is selected by default and only `Active` rows (`C0001`–`C0014`) appear. | **Pass** |
| **CUST-02** | Show deleted / Inactive records (with Restore right) | User has `Customer View` and `Customer Restore` rights. | 1. Open **Customers**.<br>2. Switch to the **Inactive** / **All** tab (or "Show deleted" filter). | Soft-deleted/inactive customer records are displayed and distinguished by status badge. | UI uses `Active (18) \| Inactive (0) \| All (18)` tabs instead of a "Show deleted" toggle. Needs verification with an inactive record. | **Pending** |
| **CUST-03** | Inactive/deleted records hidden without Restore right | User has `Customer View` right, but **does NOT** have `Customer Restore` right. | 1. Log in as a user without Restore right.<br>2. Open **Customers** and inspect available tabs/filters. | Deleted/inactive records and the `Inactive` / `All` tabs (or "Show deleted" option) are hidden. | Currently logged in as `USER`; `Inactive (0)` and `All (18)` tabs are visible. Verify if `USER` lacks Restore right. | **To Verify** |
| **CUST-04** | Search customer by name or code | Multiple active customers exist with distinct `CUST NO` (e.g., `C0001`) and `CUSTOMER NAME`. | 1. Type a customer name (e.g., `Globus`) in the `Search customers...` box.<br>2. Clear search and type a customer code (e.g., `C0002`). | Table dynamically filters to show only matching active customer records for both name and code. | `Search customers...` input is present at the top right; functional search input execution to be confirmed. | **Pending** |
| **CUST-05** | Filter customers by payment terms | Active customers exist with varying `PAY TERMS` (`30D`, `45D`, `COD`). | 1. Open **Customers**.<br>2. Filter the list by `PAY TERMS` (`30D`, `45D`, or `COD`). | Only customers matching the selected payment term are displayed. | **Gap/Fail:** No `PAY TERMS` filter dropdown exists in the UI (only `Active`/`Inactive`/`All` tabs and text search are present). | **Fail** |
| **CUST-06** | Access denied without View right (UI & API) | User **does NOT** have `Customer View` right. | 1. Log in and check the left sidebar (`WORKSPACE`) and `Dashboard`.<br>2. Send a direct `GET` request to the customers API endpoint. | `Customers` menu item is hidden, no dashboard tile appears, and API returns `403 Forbidden`. | Not yet executed with a restricted user account. | **Pending** |

---

## 2. Add and Edit Customers (Story 2)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **CUST-07** | Add new customer with valid data | User has `Customer Add` right. | 1. Click **`+ Add Customer`**.<br>2. Enter valid customer details and select an allowed `PAY TERMS` value (`30D`, `45D`, `COD`).<br>3. Save the record. | Customer is added to the active list and `STAMP` / `audit_log` records `ADD <user> <timestamp>`. | `+ Add Customer` button is present; `STAMP` column format (`ADD system 2026-10-29 11:47 PM`) confirmed in table. | **Pending** |
| **CUST-08** | Required field validation (Client & Server) | User has `Customer Add` right. | 1. Click **`+ Add Customer`** and submit with blank required fields.<br>2. Send a direct `POST` API request missing required fields. | Form blocks submission with field errors; API rejects payload with validation error (`400`/`422`). | Modal form and API payload tests not yet executed. | **Pending** |
| **CUST-09** | `payTerms` allowed values constraint | User has `Customer Add` / `Edit` rights. | 1. Inspect `PAY TERMS` options in the Add/Edit modal.<br>2. Send a `POST`/`PUT` API request with an invalid `payTerms` value. | Form restricts selection to allowed values; DB constraint and API reject invalid values. | Not yet executed. | **Pending** |
| **CUST-10** | Edit existing customer | User has `Customer Edit` right. Active customer `C0001` exists. | 1. Click **`Edit`** under the `ACTIONS` column on a customer row.<br>2. Update fields and save. | Updated details reflect in the list and `audit_log` records the update with the logged-in user. | `Edit` button is visible in the `ACTIONS` column for every row. | **Pending** |
| **CUST-11** | Add and Edit button visibility & API rights | User has `Customer View` right only (no `Add` or `Edit` rights). | 1. Open **Customers** page.<br>2. Attempt direct `POST` and `PUT`/`PATCH` API calls. | **`+ Add Customer`** and **`Edit`** buttons are hidden; API calls return `403 Forbidden`. | Not yet executed with a View-only user. | **Pending** |

---

## 3. Soft Delete and Restore Customers (Story 3)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result / Notes | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **CUST-12** | Soft delete customer with no active children | User has `Customer Delete` right. Customer has no active child records. | 1. Click **Delete** on a customer.<br>2. Confirm the prompt.<br>3. Check `Active` vs `Inactive` tabs and DB row. | Confirmation prompt appears; customer moves from `Active` to `Inactive` (row retained in DB) and action is audited. | **Gap/To Verify:** No `Delete` button is visible in the `ACTIONS` column next to `Edit` (check if inside Edit modal or missing from PR #42). | **To Verify** |
| **CUST-13** | Cancel delete confirmation | User has `Customer Delete` right. | 1. Click **Delete** on a customer.<br>2. Click **Cancel** on the confirmation dialog. | Dialog closes and customer remains `Active`. | Blocked until `Delete` button location/implementation is confirmed. | **Pending** |
| **CUST-14** | Delete blocked when active child records exist | User has `Customer Delete` right. Customer has active child records. | 1. Attempt to delete a customer with active child records and confirm. | Delete is blocked with a clear error message; customer remains `Active`. | Blocked until `Delete` button location/implementation is confirmed. | **Pending** |
| **CUST-15** | Restore soft-deleted customer | User has `Customer Restore` right. Customer is in `Inactive` status. | 1. Click the **`Inactive`** tab.<br>2. Click **Restore** on the inactive customer. | Customer returns to `Active` status/tab and restore action is logged in `audit_log`. | `Inactive (0)` tab exists in UI; restore button inside tab to be tested once an inactive record exists. | **Pending** |
| **CUST-16** | Delete/Restore rights enforcement (UI & API) | User has `Customer View` right only (no `Delete`/`Restore` rights). | 1. Inspect `ACTIONS` column and `Inactive` tab.<br>2. Send direct `DELETE` and restore API calls. | **Delete** and **Restore** controls are hidden; direct API calls return `403 Forbidden`. | Not yet executed. | **Pending** |
