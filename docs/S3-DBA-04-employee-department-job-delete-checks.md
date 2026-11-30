\# S3-DBA-04: Verify Child-Record Delete Checks



\## 1. Objective

Verify that employee, department, and job records are protected from deletion when referenced by child records.



\## 2. Foreign Key Relationships



| Parent Table | Child Table | Child Column | Delete Rule |

|---|---|---|---|

| employee | jobhistory | empno | NO ACTION |

| employee | sales | empno | NO ACTION |

| employee | app\_user | empno | SET NULL |

| department | jobhistory | deptcode | NO ACTION |

| job | jobhistory | jobcode | NO ACTION |



\## 3. Existing Child Records



| Parent Reference | Referenced Records |

|---|---:|

| employee - jobhistory | 54 |

| employee - sales | 124 |

| department - jobhistory | 54 |

| job - jobhistory | 54 |



\## 4. Verification Results

\- Confirmed foreign key relationships and delete rules.

\- Confirmed existing child records reference employee, department, and job records.

\- `NO ACTION` prevents deleting referenced parent records.

\- `SET NULL` allows an employee deletion without deleting the associated app\_user account.



\## 5. Safety Note

Actual DELETE rejection tests were NOT RUN to protect existing database records.



\## 6. Conclusion

The foreign key constraints provide child-record deletion protection for employee, department, and job records. Existing data was preserved.

