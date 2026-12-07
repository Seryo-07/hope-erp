\# S3-DBA-04: HR Demo Data



\## 1. Objective

Add sample HR data for employee records and their corresponding job history assignments.



\## 2. Existing Database Records



| Table | Before |

|---|---:|

| Employee | 32 |

| Department | 8 |

| Job | 14 |

| Job History | 54 |



\## 3. Demo Data Added



Five sample employees were added:



| Employee ID | Name | Gender | Job | Department | Salary |

|---|---|---|---|---|---:|

| 00064 | Marco Santos | M | HR Specialist | Human Resource | 28,000 |

| 00065 | Angela Reyes | F | Accountant | Accounting | 30,000 |

| 00066 | Daniel Cruz | M | Programmer 2 | Information Tech | 35,000 |

| 00067 | Sofia Garcia | F | Sales Agent 1 | Sales Branch 1 | 24,000 |

| 00068 | Miguel Torres | M | Warehouse man | Warehouse | 22,000 |



All five employees have a hire date and job history effective date of 2012-07-01.



\## 4. Verification



The employee records were successfully joined with their corresponding job history, job, and department records.



All five records returned the expected employee names, job descriptions, department names, salaries, and effective dates.



\## 5. Final Record Counts



| Table | Before | After |

|---|---:|---:|

| Employee | 32 | 37 |

| Department | 8 | 8 |

| Job | 14 | 14 |

| Job History | 54 | 59 |



\## 6. Files

\- `supabase/seed.sql` – HR demo data insertion script.

\- `docs/S3-DBA-04-hr-demo-data.md` – task documentation.



\## 7. Conclusion

The HR demo data was successfully inserted and verified. Existing department and job records were reused, and five new employee records with corresponding job history records were added.

