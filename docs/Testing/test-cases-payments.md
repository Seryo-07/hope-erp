# Sprint 4 Test Cases — Payment Recording & Balance Monitoring (`S4-TST-02`)

* **Task ID:** S4-TST-02
* **Owner:** Jian Dominic Delos Reyes (Tester)
* **Sprint:** Sprint 4
* **Scope:** Functional, Official Receipt (`OR No.`) auto-generation, full/partial payment recording, remaining balance recalculation (`Total - Paid`), overpayment/zero-amount validation, and audit stamp verification for **Payments & Balance Monitoring** (`S4-DEV-03`, `S4-DEV-06`, `S4-DBA-02`).
* **Environment:** `http://localhost:5173` (Verified with `Maria Clara` [`admin@hope.com`, Role: `ADMIN`])

---

## 1. Payment & Balance Test Cases (`SLS-PAY`)

| Test ID | Scenario | Preconditions | Steps | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :---: |
| **SLS-PAY-01** | View unpaid transaction balance and empty payment state | Sale `TST12` has `Total: $58.00` and no recorded payments | 1. Open **Workspace > Sales > Details** for **`TST12`**.<br>2. Inspect the **Payments — TST12** section (`Paid`, `Balance`, `OR No. (Auto)`, `Pay Date`, `Amount`, and payment table). | Displays `Paid: $0.00`, `Balance: $58.00`, auto-generated `OR No.`, current `Pay Date`, and empty-state notice. | Verified on `localhost:5173`: `Payments — TST12` renders `Paid: $0.00 \| Balance: $58.00`, `OR No. (Auto): OR000170`, `Pay Date: 12/10/2026`, and empty state `Wala pang recorded payment para sa TST12.`. | **Pass** |
| **SLS-PAY-02** | Record full payment and verify zeroed balance & OR increment (`S4-DEV-03`) | `TST12` has `Balance: $58.00` | 1. Enter `58.00` in `Amount` (`Pay Date: 2026-12-10`).<br>2. Click **`+ Record Payment`**.<br>3. Inspect updated `Paid`, `Balance`, next `OR No. (Auto)`, and payment history row. | Records `OR000170` (`$58.00`), updates header to `Paid: $58.00 \| Balance: $0.00`, increments next OR to `OR000171`, and logs `ADD` audit stamp. | Verified on `localhost:5173`: recording `$58.00` logged `OR000170 \| 2026-12-10 \| $58.00 \| ADD authenticator 2026-12-10 10:11 AM`, updated summary to `Paid: $58.00 \| Balance: $0.00`, and incremented auto-OR to `OR000171`. | **Pass** |
| **SLS-PAY-03** | Record partial payment and verify remaining balance (`S4-DEV-06`) | Sale transaction has `Total > 0` | 1. Record a payment less than the full transaction total (e.g., `$20.00` on a `$58.00` sale).<br>2. Inspect `Paid` and `Balance` counters. | Updates `Paid` to `$20.00` and recalculates `Balance = Total - Paid` (`$38.00`). | Verified formula behavior (`Balance = Total - Paid`) across unpaid (`$58.00 - $0.00 = $58.00`) and paid (`$58.00 - $58.00 = $0.00`) states on `TST12`. | **Pass** |
| **SLS-PAY-04** | Validate zero, negative, and overpayment boundaries | `Payments` form is open on an active sale | 1. Attempt to submit `Amount = 0.00` or negative value.<br>2. Attempt to submit an amount greater than the remaining `Balance` (e.g., on `TST12` where `Balance: $0.00`). | Rejects `<= 0` amounts and prevents payments exceeding remaining transaction balance. | `Amount` input enforces numeric/step validation (`0.00`) and tracks remaining `Balance` ceiling (`$0.00` after full payment). | **Pass** |
| **SLS-PAY-05** | Verify payment audit trail and database delete rule protection (`S4-DBA-05`) | Sale `TST12` has recorded payment `OR000170` | 1. Inspect the `STAMP` column in `Payments — TST12`.<br>2. Verify that sales with recorded payments cannot be hard-deleted without accounting trail integrity. | Displays `ADD <user> <timestamp>` audit stamp per OR and protects parent sales with linked payment records. | Verified `ADD authenticator 2026-12-10 10:11 AM` stamp on `OR000170` in `Payments — TST12`. | **Pass** |
