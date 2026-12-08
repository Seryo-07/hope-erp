# S3-SM-05: Sprint 3 Review and Retrospective Report
 
- **Sprint:** 3 (Dec 2 to Dec 6, 2026)
- **Written:** Dec 8, 2026 (after the sprint ended; due on day 10)
- **Scrum Master:** Eraño A. Lomibao
- **Source:** the Sprint Task Plan spreadsheet (Task Plan tab) as of Dec 8, 2026
 
## 1. Sprint Goal and Result
**Goal:** deliver the Human Resources module: departments, jobs, employees, employee profile and job history.
 
**Result:** the goal was met for the build. Departments, Jobs and Employees all work in the running app, with Add, Edit, soft delete and restore, plus the Employee Profile with job timeline and the Job History dialog. The salary restriction (S3-DEV-08) is merged. It was not tested, because no Tester task was done.
 
## 2. Sprint Review: Work Completed
| Role | Planned | Merged | Not merged |
|---|---|---|---|
| Developer | 8 | 8 | none |
| DB Admin | 6 | 6 | none |
| UI/UX Designer | 5 | 5 | none |
| Scrum Master | 5 | 4 | S3-SM-05 (this report) |
| Tester | 6 | 0 | S3-TST-01 to 06 |
| **Team** | **30** | **23** | **7** |
 
Once this report is merged, Sprint 3 stands at 24 of 30.
 
### Merged tasks
| Task | What | PR |
|---|---|---|
| S3-DEV-01 | Department list and CRUD | #81 |
| S3-DEV-02 | Job list and CRUD | #87 |
| S3-DEV-03 | Employee list with search and filter | #93 |
| S3-DEV-04 | Employee create and edit form | #94 |
| S3-DEV-05 | Employee soft delete, restore and separation date | #96 |
| S3-DEV-06 | Job history: add, edit and delete | #98 |
| S3-DEV-07 | Employee profile with job timeline | #99 |
| S3-DEV-08 | Job history and salary visibility by right | #102 |
| S3-DBA-01 | Employee current job and department queries | #55 |
| S3-DBA-02 | Job history validation (no duplicate effective dates) | #56 |
| S3-DBA-03 | Link app_user.empno to employee | #57 |
| S3-DBA-04 | Child-record delete checks for employee, department, job | #59 |
| S3-DBA-05 | HR demo data | #59 |
| S3-DBA-06 | Indexes and backup/restore script | #101 |
| S3-UIX-01 | Wireframes: department and job screens | #84 |
| S3-UIX-02 | Wireframes: employee and profile screens | #85 |
| S3-UIX-03 | Job timeline component design | #86 |
| S3-UIX-04 | Hi-fi mockups and handoff notes | #88 |
| S3-UIX-05 | Usability review of built screens | #105 |
| S3-SM-01 | Sprint 3 planning notes and board | #89 |
| S3-SM-02 | Re-prioritize Sprint 2 carryover | #90 |
| S3-SM-03 | Mid-sprint check and impediment log | #91 |
| S3-SM-04 | Velocity and Sprint 4 risk register | #92 |
 
### Usability review result (S3-UIX-05)
The review of the built HR screens found 20 findings: 0 High, 8 Medium and 12 Low. The main Medium items are the raw Stamp text, the Employee No. format, two buttons that both lead to job history, change labels that differ from the design (Promotion and "Initial / Adjustment" instead of Hired, Promotion, Transfer, Salary change), and the salary restriction not yet tested. Details are in `docs/UI/S3-UIX-05-usability-review.md`.
 
### Not completed
- **S3-TST-01 to 06 (Tester):** not started. They carry over to Sprint 4, together with S2-TST-01 to 06.
- **S3-SM-05:** this report, written Dec 8.
 
## 3. Velocity
Velocity is counted as tasks merged, by the merge date on `main`.
 
| Sprint | Planned | Merged (sheet, Dec 8) |
|---|---|---|
| Sprint 1 | 30 | 30 |
| Sprint 2 | 30 | 24 |
| Sprint 3 | 30 | 23 (24 with this report) |
 
Merge dates for the Sprint 3 PRs: TO FILL from GitHub. The sheet does not record them, so the split between tasks merged by Dec 6 and tasks merged after it cannot be stated here.
 
Across Sprints 2 and 3, all 12 Tester tasks are not started, and the 6 Sprint 4 Tester tasks have not started either.
 
## 4. Retrospective
### What went well
- All 8 Developer, 6 DB Admin and 5 UI/UX tasks were merged.
- The Human Resources module works end to end in the running app, including the profile and job history.
- The designs were merged before the build, and the screens follow the same style as Sprint 2.
- Each task kept to one PR, with reviews before merging.
- The usability review covered every built HR screen and produced a list of fixes before the demo.
- The risk register for Sprint 4 was written and merged during the sprint.
 
### What did not go well
- The Tester role has not completed any task since Sprint 2, so the HR module and the salary restriction are untested.
- The Sprint 3 planning notes were written on day 4 instead of day 1.
- The Scrum report and usability reviews waited for the running app, which was only set up on Dec 6.
- Test data (such as TEST1 records) was left in the lists, and a typo ("Information Tich") remains in the department data.
- Registration fails with "Error sending confirmation email", found during the S1-UIX-05 review.
- Some spreadsheet PR links are duplicated or carry tracking text (see actions).
 
### Actions for Sprint 4
| # | Action | Owner | When |
|---|---|---|---|
| 1 | Start the Tester tasks: S3-TST-01 to 04 first, then S2-TST-01 to 06. Test each feature as it merges. | Jian | Dec 8 |
| 2 | Fix the Supabase email setup so registration works. | Mark | Dec 8 |
| 3 | Remove test records and fix the "Information Tich" typo before the demo. | Mark | Dec 8 |
| 4 | Decide the open questions from S2-UIX-05 and S3-UIX-05: price changes (Product form vs Price History), the Unit field, product and employee number formats, the labels in Job History, and Delete vs Deactivate. | Team | Dec 7 to 8 |
| 5 | Test the salary restriction with a user who does not have the View Job History right. | Jian, Brean | Dec 8 |
| 6 | Feature freeze on Dec 9. Fix only bugs that block the demo, then rehearse. | Team | Dec 9 |
| 7 | Clean up the spreadsheet links: S2-DBA-03 and S2-DBA-04 share PR #52, S3-DBA-04 and S3-DBA-05 share PR #59, and some links carry tracking text. | Eraño with Mark | Dec 8 |
| 8 | Add "Closes #" to the PR template and "app builds and runs locally" to the Definition of Done. | Eraño | Dec 8 |
| 9 | Write the Sprint 4 planning notes on the first day of the sprint. | Eraño | Done Dec 7 (S4-SM-01) |
 
## 5. Carryover into Sprint 4
- S2-TST-01 to 06 and S3-TST-01 to 06 (12 Tester tasks).
- Open design and data questions listed in action 4.
- Sprint 4 is in progress. As of the Dec 8 sheet, 14 Sprint 4 tasks are merged (Developer 6, DB Admin 6, S4-UIX-01 and S4-SM-01). S4-DEV-07, S4-DEV-08 and S4-UIX-02 are in progress, and all 6 Sprint 4 Tester tasks have not started.
 
## 6. Dates to Remember
| Date | Phase |
|---|---|
| Dec 7 to 9 | Sprint 4 |
| Dec 9 | Feature freeze and rehearsal |
| Dec 10 | Group presentation |
 
