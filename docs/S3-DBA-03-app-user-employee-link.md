\# S3-DBA-03: Link app\_user to Employee



\## 1. Objective

Establish a relationship between user accounts and employee records using the employee number (`empno`).



\## 2. Database Changes

\- Added nullable `empno VARCHAR(5)` column to `public.app\_user`.

\- Added foreign key constraint `app\_user\_empno\_fkey`.

\- Referenced `public.employee(empno)`.

\- Configured `ON UPDATE CASCADE`.

\- Configured `ON DELETE SET NULL`.



\## 3. Existing Account Handling

The existing Maria Clara account was preserved.

No employee number was assigned because the matching employee record has not been confirmed.



\## 4. Verification

Verified the relationship using a LEFT JOIN between `app\_user` and `employee`.



The existing account remains in the database with a NULL employee number.



\## 5. Conclusion

The app\_user table is now linked to the employee table through a nullable foreign key. This allows employee accounts to be linked when their identities are confirmed while preserving accounts that do not yet have an employee assignment.

