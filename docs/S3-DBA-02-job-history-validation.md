\# S3-DBA-02: Job History Validation



\## 1. Objective

Prevent duplicate job history records for the same employee and effective date.



\## 2. Existing Constraint

The original primary key consists of:

\- `empno`

\- `jobcode`

\- `effdate`



This did not prevent an employee from having multiple job history records with the same effective date but different job codes.



\## 3. Validation

Checked existing job history records for duplicate effective dates per employee. No duplicate records were found.



\## 4. Constraint Added

Created the following unique constraint:



`jobhistory\_empno\_effdate\_unique`



Definition:



```sql

UNIQUE (empno, effdate)

```



\## 5. Verification

Queried `pg\_constraint` and confirmed that the unique constraint exists with the correct definition.



\## 6. Conclusion

The database now prevents an employee from having more than one job history record with the same effective date.

