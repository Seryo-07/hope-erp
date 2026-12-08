# S4-DBA-05: Verify Delete Rules for Sales with Details or Payments

## Objective

Verify the delete behavior of sales records that have related sales details or payment records.

## 1. Foreign Key Delete Rules

Verified the foreign key constraints in the database.

| Constraint | Child Table | Parent Table | ON DELETE |
|---|---|---|---|
| salesdetail_transno_fkey | salesdetail | sales | NO ACTION |
| payment_transno_fkey | payment | sales | NO ACTION |

**Finding:** Both foreign keys use `NO ACTION`. A sales record cannot be permanently deleted while related child records exist.

## 2. Existing Related Records

Verified existing sales transactions and their related records.

| Transaction No. | Sales Details | Payments |
|---|---:|---:|
| TR000001 | 4 | 1 |
| TR000002 | 2 | 1 |
| TR000003 | 1 | 1 |

**Finding:** Existing sales transactions have related sales detail and payment records.

## 3. Hard Delete Protection

The `sales_bd_block` trigger prevents hard deletion of sales records.

The trigger uses `trg_block_hard_delete()` and raises an exception instructing users to use soft deletion instead.

**Result:** Hard delete is blocked.

## 4. Soft Delete Protection

The `sales_bu_check` trigger executes `trg_check_children()` before updating a sales record.

It checks for active related records in:
- `salesdetail`
- `payment`

If active child records exist, the trigger raises an exception and prevents the soft delete.

**Result:** Soft delete is blocked when active related records exist.

## 5. Audit Logging

The `sales_aiu_audit` trigger records sales INSERT and UPDATE operations through `trg_audit_log()`.

It records actions such as:
- ADD
- EDIT
- DELETE
- RESTORE

## 6. Test Results

| Test | Expected Result | Actual Result |
|---|---|---|
| Check foreign key rules | NO ACTION | PASS |
| Check related sales details | Existing records found | PASS |
| Check related payments | Existing records found | PASS |
| Attempt hard delete | Blocked by trigger | PASS |
| Attempt soft delete with active children | Blocked by trigger | PASS |
| Verify original sales record | `is_deleted = false` | PASS |

The soft-delete test was performed using a PL/pgSQL exception-handling block. The original transaction `TR000001` remained unchanged after testing.

## Conclusion

The database protects sales transactions from deletion while active related sales details or payment records exist.

Both hard deletion and soft deletion are protected. Foreign key constraints use `NO ACTION`, while database triggers enforce the project's soft-delete rules and audit logging.

No existing sales, sales detail, or payment records were intentionally deleted or modified during verification.