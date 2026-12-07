# S3-UIX-05: Usability Review of Built Screens (Sprint 3)
 
## Task
- **Task ID:** S3-UIX-05
- **Reviewer:** Eraño A. Lomibao, UI/UX Designer
- **Reviewed:** Dec 7, 2026
- **Build reviewed:** `main` branch, run locally (client on Vite, server on `http://localhost:5000`)
 
## Review Overview
**Scope:** the Sprint 3 Human Resources module: Departments, Jobs, Employees, the Employee Profile with its job timeline, and Job History.
 
**Method:** Each screen was opened in the running app and checked against common usability heuristics: consistency, clear wording, feedback, error handling, readability, and agreement with the Sprint 3 designs (S3-UIX-01 to 04).
 
**Account used:** the demo Superadmin account (Jose Marie). Screens shown to users with limited rights were not reviewed.
 
**Severity:**
- **High:** blocks a task or shows wrong information.
- **Medium:** causes confusion or risk, with a workaround.
- **Low:** polish or consistency.
 
## Screens Reviewed
Screenshots are stored in `docs/UI/UI_Screenshots/`.
 
### Departments, Active filter
![Departments Filter Active](UI_Screenshots/Departments_Filter_Active.png)
 
### Departments, Inactive filter
![Departments Filter Inactive](UI_Screenshots/Departments_Filter_Inactive.png)
 
### Add Department
![Add Department](UI_Screenshots/Add_Department.png)
 
### Add Department, validation error
![Add Department Validation Error](UI_Screenshots/Add_Department_VerificationError.png)
 
### Edit Department
![Edit Department](UI_Screenshots/Edit_Department.png)
 
### Jobs
![Jobs Main Page](UI_Screenshots/Jobs_MainPage.png)
 
### Add Job
![Add Job](UI_Screenshots/Add_Job.png)
 
### Add Job, validation error
![Add Job Validation Error](UI_Screenshots/Add_Job_VerificationError.png)
 
### Edit Job
![Edit Job](UI_Screenshots/Edit_Job.png)
 
### Employees
![Employees Main Page](UI_Screenshots/Employees_MainPage.png)
 
### Add Employee
![Add Employee](UI_Screenshots/Add_Employee.png)
 
### Employee Profile
![Employee Profile](UI_Screenshots/Profile_Employee.png)
 
### Employee Job History
![Employee Job History](UI_Screenshots/JobHistory_Employee.png)
 
## What Works Well
- The HR module has one clear pill control (Departments, Jobs, Employees) and each tab uses the same layout: Active, Inactive and All tabs with counts, search, and an Add button.
- The Edit forms for departments and jobs show the code greyed out, so the key cannot be changed by mistake.
- The Add Employee form explains how status works: "Status is automatically derived from Sep Date: populated means Inactive, blank means Active."
- The Employee Profile gathers the key details and the latest active role in one place, with the job timeline below it, ordered from the most recent date.
- Job History shows a change label (Promotion) on each record and keeps the Add, Edit and Delete actions in one dialog.
- Inactive records can be restored.
 
## Findings
| # | Screen | Finding | Severity | Suggested fix |
|---|---|---|---|---|
| 1 | Add Department, Add Job | Validation shows one message in a banner at the top ("Code is required and must be at most 10 characters."). Name is also blank, and no field is highlighted. Same as S2-UIX-05, finding 5. | Medium | Show an error under each field. |
| 2 | Add Department, Add Job | The 10-character limit appears only after the error. The Customer forms show limits in the labels, such as "(MAX 5)". | Low | Show the limit in the label, such as "CODE (MAX 10)". |
| 3 | Add Job | The placeholders are the department examples: "e.g. HRD, OPS, ITD" and "e.g. Human Resources". | Low | Use job examples, such as "e.g. PR1, MGR" and "e.g. Programmer 1". |
| 4 | Departments, Profile, Job History | The IT department is named "Information Tich", which looks like a typo of "Information Tech". | Low | Correct the data. |
| 5 | Jobs, Departments (Inactive) | Test records remain in the lists: TST (TEST1) appears in Active Jobs and in Inactive Departments. | Low | Remove test records before the Dec 10 demo. |
| 6 | HR lists, Profile, Job History | The Stamp text is raw system text, such as "ADD system 2026-10-29 11:47 PM" and "RESTORE authenticator 2026-12-06 05:43 PM". It wraps onto four lines in Job History. Same as S2-UIX-05, finding 1. | Medium | Show the action in plain words with the user's name, for example "Restored by Jose Marie, Dec 6, 5:43 PM". |
| 7 | Add Employee | The Employee No. placeholder is "EMP-001", but existing numbers look like "00001". It is also unclear whether the number is typed or generated. | Medium | Decide the format with the team and show the same pattern in the placeholder. |
| 8 | Add Employee | The date fields show "mm/dd/yyyy", but the lists show "2010-05-11". | Low | Show dates in one format everywhere. |
| 9 | Employees, Add Employee, Profile | The date names are inconsistent: "BIRTHDATE", "HIREDATE" and "SEPDATE" in the list, "BIRTH DATE", "HIRE DATE" and "SEP DATE" in the form, and "Birth Date" and "Separation Date" in the Profile. | Low | Use one set of names, such as "Birth date", "Hire date" and "Separation date". |
| 10 | Employees list | Each row has four small buttons: Profile, History, Edit and Delete. Profile and History both lead to job history, and the Profile also has "Manage Job History". | Medium | Keep one entry point to job history, or rename the buttons so the difference is clear. |
| 11 | Job History | Change labels differ from the design. The app shows "Promotion" and "Initial / Adjustment", while S3-UIX-03 specifies Hired, Promotion, Transfer and Salary change. | Medium | Use the labels from the design, with "Hired" for the first record. |
| 12 | Profile and Job History | The Profile timeline does not show the change labels that the Job History table shows, so the same record looks different in the two places. | Medium | Show the same label on both. |
| 13 | Profile and Job History | The default tab differs: Job History opens on "All" and the Profile timeline opens on "Active (2)". | Low | Use the same default. |
| 14 | Job History and Profile | Salaries (₱50,000.00) are visible. The restriction by the View Job History right (S3-DEV-08) was not part of this review, so the restricted view is untested. | Medium | Test a user without that right before the demo, and design the "restricted" state from S3-UIX-03. |
| 15 | Job History, Profile | The layout is cramped: job names wrap ("Programmer / 2") and the Latest Active Role line breaks around the bullet. | Low | Widen the Job and Department columns and put the salary on its own line. |
| 16 | Employees list | The filter reads Active, Inactive and All, while the design used Active, Separated and All. | Low | Confirm the wording with the team. |
| 17 | HR lists | Edit, Delete, Profile and History look alike, so Delete does not look different from safe actions. Same as S2-UIX-05, finding 17. | Medium | Style Delete as a destructive action. |
| 18 | Job History and dialogs | The "+ Add History" button is a darker blue than the indigo Add buttons on the lists. Same as S1-UIX-05, finding 22. | Low | Use the standard indigo. |
| 19 | Profile | The Job Timeline is a list of cards with no timeline line or markers, which may differ from the S3-UIX-03 component. | Low | Compare with the S3-UIX-03 frames and add the timeline line if the design has it. |
| 20 | Departments list | The department name "Human Resource" is singular, while the placeholder in the form says "Human Resources". | Low | Correct the data or the placeholder. |
 
**Totals:** 20 findings: 0 High, 8 Medium, 12 Low.
 
## Developer Handoff Notes
**Check before the Dec 10 demo (Medium):**
- Finding 14: test the restricted salary view.
- Finding 11 and 12: change labels on Job History and Profile.
- Finding 10: one clear route to job history.
 
**Quick wins (text and style only):** findings 2, 3, 8, 9, 13, 18 and 20.
 
**Needs a team decision first:** findings 6, 7 and 16.
 
**Data clean-up before the demo:** findings 4, 5 and 20.
 
## Open Questions for the Team
1. Is the employee number typed or generated, and in what format (finding 7)?
2. Which change labels should Job History use (finding 11)?
3. Should Profile and History stay as two buttons (finding 10)?
4. Are Active, Inactive and All the agreed employee filters (finding 16)?
 
## Limits of This Review
- Reviewed with the Superadmin account only, so the view for users without View Job History or other HR rights was not checked.
- Not captured: the deactivate confirmations for departments, jobs and employees, the message when a delete is blocked, the Inactive view of Jobs and Employees, the employee validation error, and the Add and Edit Job History dialogs.
- Sales, Reports and the other Sprint 4 screens are not covered here.
 
## Submission
- **Document:** `docs/UI/S3-UIX-05-usability-review.md`
- **Screenshots:** `docs/UI/UI_Screenshots/`
- **Branch:** `S3-UIX-05`
 
