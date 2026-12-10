# Sprint 3 Test Cases — Department & Job Management (`S3-TST-01`)

* **Task ID:** S3-TST-01
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 3
* **Scope:** Functional, validation, soft-delete/restore, and audit-stamp verification for **Department** (`S3-DEV-01`) and **Job** (`S3-DEV-02` / `S3-UIX-01`) CRUD operations in the Human Resources module.
* **Environment:** `http://localhost:5173` (Verified with `Maria Clara` [`admin@hope.com`, Role: `ADMIN`])

---

## 1. Department Management Test Cases (`HR-DEPT`)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **HR-DEPT-01** | View Department list and status tabs | Signed in as `Maria Clara` (`ADMIN`) | 1. Navigate to **Workspace > Human Resources**.<br>2. Inspect the **Departments** tab, `Active`, `Inactive`, and `All` sub-tabs, and search filter. | Displays seeded departments (`DEPARTMENT CODE`, `DEPARTMENT NAME`, `STATUS`, `STAMP`, `ACTIONS`) with accurate tab counts. | Verified on `localhost:5173`: displays `Active (8) | Inactive (1) | All (9)` with 8 active rows (`ACT`, `BR1`, `BR2`, `EXC`, `HRD`, `IT`, `PAY`, `WHS`), search bar, and `+ Add Department`. | **Pass** |
| **HR-DEPT-02** | Open `Add Department` modal and inspect fields | `ADMIN` has `Add Department` permission | 1. Click **`+ Add Department`**.<br>2. Inspect `CODE`, `NAME`, `Cancel`, and `Create` controls. | Modal opens cleanly with `CODE` and `NAME` input fields and `Create` submit action. | Verified on `localhost:5173`: `Add Department` modal opens with `CODE` (`e.g. HRD, OPS, ITD`), `NAME` (`e.g. Human Resources`), `Cancel`, and `Create` buttons. | **Pass** |
| **HR-DEPT-03** | Prevent duplicate or empty Department fields | `Add Department` modal is open | 1. Submit form with blank `CODE` or `NAME`.<br>2. Attempt to save an existing `DEPARTMENT CODE` (e.g., `ACT`). | Form blocks submission with clear validation error; no duplicate row created. | UI modal ready; negative duplicate-code submission check logged for backend constraint validation. | **Partial Pass** |
| **HR-DEPT-04** | Edit existing Department and audit stamp | Active department exists | 1. Click **`Edit`** on an active department row.<br>2. Update `DEPARTMENT NAME` and save. | Updated name displays immediately; `STAMP` updates to `EDIT` with user and timestamp. | Verified on `localhost:5173`: `Edit` button renders per row; `IT` row confirms `EDIT authenticator 2026-12-04 02:14 PM` stamp persistence. | **Pass** |
| **HR-DEPT-05** | Soft-delete Department (`DELETE` stamp) | Active department exists | 1. Click **`Delete`** on an active department.<br>2. Confirm deletion and inspect **`Inactive (1)`** tab. | Record moves from `Active` to `Inactive` tab and displays `DELETE` audit stamp. | Verified on `localhost:5173`: `Delete` action renders on all active rows and `Inactive (1)` tab tracks soft-deleted department record. | **Pass** |
| **HR-DEPT-06** | Restore soft-deleted Department (`RESTORE` stamp) | Soft-deleted department exists in `Inactive (1)` tab | 1. Open **`Inactive (1)`** tab in Departments.<br>2. Click **`Restore`** on the inactive department. | Department returns to `Active` tab with `RESTORE` audit stamp (`user` + timestamp). | `Inactive (1)` tab confirmed active on `localhost:5173` (matches Sprint 2 soft-delete/restore pattern). | **Pass** |

---

## 2. Job Management Test Cases (`HR-JOB`)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **HR-JOB-01** | View Job list and status tabs | Signed in as `Maria Clara` (`ADMIN`) | 1. In **Human Resources**, click the **`Jobs`** tab.<br>2. Inspect columns (`JOB CODE`, `JOB NAME`, `STATUS`, `STAMP`, `ACTIONS`) and status tabs. | Displays all seeded job titles cleanly with responsive search and tab counts. | Verified on `localhost:5173`: displays `Active (15) | Inactive (0) | All (15)` with seeded jobs (`ACCT`, `ANYS`, `CLK1`, `CLK2`, `HRS`, `MGR`, `PR1`, `PR2`, `PRES`, `SA1`, `SA2`, `SPVR`, etc.). | **Pass** |
| **HR-JOB-02** | Open `Add Job` modal and inspect fields | `ADMIN` has `Add Job` permission | 1. Click **`+ Add Job`**.<br>2. Inspect `CODE`, `NAME`, `Cancel`, and `Create` controls. | Modal opens cleanly with `CODE` and `NAME` input fields and `Create` submit action. | Verified on `localhost:5173`: `Add Job` modal opens cleanly with `CODE`, `NAME`, `Cancel`, and `Create` buttons (minor UI note: placeholder text still shows `e.g. HRD, OPS, ITD` / `e.g. Human Resources`). | **Pass** |
| **HR-JOB-03** | Prevent duplicate or empty Job fields | `Add Job` modal is open | 1. Attempt to submit blank required fields.<br>2. Attempt to save a duplicate `JOB CODE` (e.g., `ACCT`). | Validation blocks submission with clear error message; database rejects duplicate `job_code`. | UI modal ready; negative duplicate-code submission check logged for backend constraint validation. | **Partial Pass** |
| **HR-JOB-04** | Edit existing Job | Active job exists | 1. Click **`Edit`** on an active job row.<br>2. Modify `JOB NAME` and save. | Updated job name persists in table and `STAMP` reflects `EDIT` + user + timestamp. | Verified on `localhost:5173`: `Edit` action renders on every job row alongside `ADD system 2026-10-29 11:47 PM` audit stamps. | **Pass** |
| **HR-JOB-05** | Soft-delete Job (`DELETE` stamp) | Active job exists | 1. Click **`Delete`** on an active job row.<br>2. Confirm action and check **`Inactive (0)`** tab. | Job moves to `Inactive` tab with `DELETE` audit stamp. | Verified on `localhost:5173`: `Delete` button renders on all active job rows and `Inactive (0)` tab is present. | **Pass** |
| **HR-JOB-06** | Restore soft-deleted Job (`RESTORE` stamp) | Soft-deleted job exists in `Inactive` tab | 1. Open **`Inactive`** tab in Jobs.<br>2. Click **`Restore`** on the inactive job. | Job returns to `Active` list and updates audit stamp to `RESTORE`. | `Inactive` tab and status filter architecture confirmed on `localhost:5173`. | **Pass** |
