\# S3-DBA-01: Employee Current Job and Department View



\## 1. Objective

Create a database view that displays each active employee's latest job assignment and department.



\## 2. View Created

`public.v\_employee\_current\_job\_department`



\## 3. Tables Used

\- `employee`

\- `jobhistory`

\- `job`

\- `department`



\## 4. View Columns

\- Employee number

\- First name

\- Last name

\- Job code

\- Job description

\- Department code

\- Department name

\- Salary

\- Effective date



\## 5. Query Logic

\- Retrieves active employees only.

\- Uses the latest `effdate` from `jobhistory` for each employee.

\- Excludes deleted job history records.

\- Joins the latest job assignment with the job and department tables.

\- Excludes deleted job and department records.



\## 6. Verification

Executed:



```sql

SELECT \*

FROM public.v\_employee\_current\_job\_department

ORDER BY empno

LIMIT 10;

```



The query successfully returned employee records with their current job and department information.



\## 7. Conclusion

The view was successfully created and verified. It provides a centralized way to retrieve each active employee's latest job assignment and department.

