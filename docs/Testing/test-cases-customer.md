# Test Cases: Customer Module (`S2-TST-01`)

* **Task ID:** S2-TST-01
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 2
* **Related PRs:** PR #41 (`S2-DEV-02`), PR #42 (`S2-DEV-03`), PR #40 (`S2-DEV-01`)
* **References:** Sprint 2 User Stories 1, 2, and 3

---

## 1. View, Search, and Filter Customers (Story 1)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **CUST-01** | Default list shows active customers only | Database has both active and soft-deleted customer records. User has `Customer View` right. | 1. Log in and navigate to the **Customers** module.<br>2. Observe the default customer list. | Only active customers are displayed. Soft-deleted records are hidden by default. | Pending |
| **CUST-02** | Show deleted toggle (with Restore right) | User has both `Customer View` and `Customer Restore` rights. At least 1 soft-deleted customer exists. | 1. Open the **Customers** page.<br>2. Enable the **"Show deleted"** filter/toggle. | Soft-deleted customer records appear in the list (clearly marked/distinguished from active ones). | Pending |
| **CUST-03** | Show deleted hidden without Restore right | User has `Customer View` right, but **does NOT** have `Customer Restore` right. | 1. Open the **Customers** page.<br>2. Look for the **"Show deleted"** option. | The "Show deleted" option is hidden/unavailable, and deleted records cannot be viewed. | Pending |
| **CUST-04** | Search customer by name or code | Multiple active customers exist with distinct names and codes. | 1. Enter a partial or full customer name in the search bar.<br>2. Clear search and enter a customer code. | List updates to display only matching active customer records for both name and code queries. | Pending |
| **CUST-05** | Filter customers by payment terms | Active customers exist with different `payTerms` values. | 1. Select a specific payment term from the **Payment Terms** filter dropdown. | Only active customers matching the selected `payTerms` value are shown. | Pending |
| **CUST-06** | Access denied without View right (UI & API) | User **does NOT** have `Customer View` right. | 1. Log in and check the navigation menu and main dashboard.<br>2. Send a direct `GET` request to the customers API endpoint. | No Customers menu item or dashboard tile is shown. Direct API call returns `403 Forbidden`. | Pending |

---

## 2. Add and Edit Customers (Story 2)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **CUST-07** | Add new customer with valid data | User has `Customer Add` right. | 1. Click **Add Customer**.<br>2. Fill in all required fields with valid inputs and select an allowed `payTerms` value.<br>3. Submit the form. | Customer is created, appears in the active list, and a new insert entry is recorded in `audit_log` with the logged-in user's ID. | Pending |
| **CUST-08** | Required field validation (Client & Server) | User has `Customer Add` right. | 1. Open the **Add Customer** form and leave required fields blank.<br>2. Attempt to submit via UI.<br>3. Send a `POST` API request missing required fields. | UI blocks submission and highlights missing fields. Direct API call rejects the payload with a validation error (400/422). | Pending |
| **CUST-09** | `payTerms` allowed values constraint | User has `Customer Add` / `Edit` rights. | 1. Check the `payTerms` dropdown options in the form.<br>2. Send a direct `POST`/`PUT` API request with an invalid/unlisted `payTerms` string. | Form only allows valid options. API/database constraint rejects the invalid `payTerms` value and prevents saving. | Pending |
| **CUST-10** | Edit existing customer | User has `Customer Edit` right. An active customer exists. | 1. Click **Edit** on an existing customer.<br>2. Modify fields (e.g., name, contact, `payTerms`) and save. | Changes are saved and reflected in the customer list. An update entry is recorded in `audit_log` with the logged-in user's ID. | Pending |
| **CUST-11** | Add and Edit button visibility & API rights | User has `Customer View` right only (no `Add` or `Edit` rights). | 1. Open the **Customers** page.<br>2. Attempt direct `POST` (create) and `PUT`/`PATCH` (edit) API calls. | **Add** and **Edit** buttons are hidden in the UI. Direct API calls return `403 Forbidden`. | Pending |

---

## 3. Soft Delete and Restore Customers (Story 3)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **CUST-12** | Soft delete customer with no active children | User has `Customer Delete` right. Customer has no active child records. | 1. Click **Delete** on the customer.<br>2. Confirm the prompt.<br>3. Inspect the list and database table. | Confirmation dialog appears before deletion. Customer disappears from the active list, `is_deleted` (soft-delete flag) is set in DB (row is not physically removed), and action is logged in `audit_log`. | Pending |
| **CUST-13** | Cancel delete confirmation | User has `Customer Delete` right. | 1. Click **Delete** on a customer.<br>2. Click **Cancel** on the confirmation prompt. | Dialog closes and the customer remains active with no changes. | Pending |
| **CUST-14** | Delete blocked when active child records exist | User has `Customer Delete` right. Customer has active child records. | 1. Click **Delete** on the customer and confirm. | Deletion is blocked and a clear error message explains that active child records exist. Customer remains active. | Pending |
| **CUST-15** | Restore soft-deleted customer | User has `Customer Restore` (Delete) right. Customer is soft-deleted. | 1. Toggle **"Show deleted"** on.<br>2. Click **Restore** on the soft-deleted customer. | Customer's soft-delete flag is cleared, record returns to the active list, and restore is recorded in `audit_log`. | Pending |
| **CUST-16** | Delete/Restore rights enforcement (UI & API) | User has `Customer View` right only (no `Delete`/`Restore` rights). | 1. Inspect customer rows in UI.<br>2. Send direct `DELETE` and restore API calls. | **Delete** and **Restore** buttons are hidden. Direct API calls return `403 Forbidden`. | Pending |
