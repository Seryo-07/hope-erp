# S3-UIX-04: Hi-Fi Mockups and Handoff Notes
 
## Task
 
Hi-fi mockups and handoff notes for the Sprint 3 Human Resources screens.
 
## Design Overview
 
Created the high-fidelity mockups for the Human Resources module, based on the wireframes in S3-UIX-01, S3-UIX-02 and S3-UIX-03. The visual style is the same as the Sprint 2 mockups (S2-UIX-03): dark navy sidebar, white cards, indigo primary buttons, pill badges and the Plus Jakarta Sans font used by the app. No new colors or components are introduced, so Brean can reuse the existing Customer and Product styles.
 
## Design Deliverables
 
### 1. Department Management
- Tabs (Active, Inactive, All), table with Status and Stamp, search and `+ Add`
- Add and Edit dialogs
- Delete, Restore and blocked-delete dialogs
 
### 2. Job Management
- Same layout as Departments
- Add and Edit dialogs
- Delete, Restore and blocked-delete dialogs
 
### 3. Employee List
- Table with search and Active, Separated and All filters
- Add and Edit Employee dialogs
- Delete (separation date) and Restore dialogs
 
### 4. Employee Profile
- Header, personal information card and current job card
- Job timeline with Add, Edit and Delete Job History dialogs
 
### 5. States
- Empty, error and permission-denied states, using the S2-UIX-04 patterns
- Restricted job history (no `JOBHIST_VIEW` right): lock card, no salary
- Role views: Superadmin, Admin and User
 
## Developer Handoff Notes
 
### Sidebar
The sidebar keeps its single **Human Resources** item. Inside the page, the built app already has a segmented control (grey pill, white selected option) above the page heading that switches between **Departments**, **Jobs** and **Employees**. The mockups use this same control. Under it, the page heading and the **Active (n) / Inactive (n) / All (n)** segmented control act on the selected section. The Employee Profile opens from a row in Employees and is not an option in the control.
 
### Screen summary
 
| Screen | Table columns | Main actions | Rights |
|---|---|---|---|
| Departments | Code, Name, Status, Stamp | Add, Edit, Delete, Restore | `DEPT_ADD`, `DEPT_EDIT`, `DEPT_DELETE` |
| Jobs | Code, Description, Status, Stamp | Add, Edit, Delete, Restore | `JOB_ADD`, `JOB_EDIT`, `JOB_DELETE` |
| Employees | Emp No, Name, Current Job, Department, Hire Date, Status | Add, Edit, Delete (separation date), Restore, View profile | `EMP_ADD`, `EMP_EDIT`, `EMP_DELETE` |
| Employee Profile | Job timeline records | Add, Edit, Delete job history | `JOBHIST_VIEW`, `JOBHIST_ADD`, `JOBHIST_EDIT`, `JOBHIST_DELETE` |
 
### Shared rules
- A button without its right is hidden, not disabled. The server must reject the action as well.
- While saving, the primary button shows `Saving...` and is disabled. After a failed save the user's input is kept.
- Delete dialogs are 480px wide, focus Cancel by default, and use a danger red button.
- Toasts appear at the top right for about 4 seconds: `Department saved.` `Job saved.` `Employee saved.` `Employee deleted.` `Employee restored.` `Job history saved.`
- Dates use `MMM D, YYYY`. Salary uses pesos with two decimals and is shown only to users with `JOBHIST_VIEW`.
- Birth date appears only on the profile, never in lists.
 
### Built and not built (as of Dec 5)
- Built: Departments (S3-DEV-01, PR #81) and Jobs (S3-DEV-02, PR #87), with the Departments, Jobs and Employees control already in place.
- Not built yet: Employees list, Add and Edit, delete and restore, Employee Profile, job history and the salary restriction (S3-DEV-03 to S3-DEV-08).
- Departments and Jobs mockups match the built screens. The Job table column is labeled `JOB DESCRIPTION` in the app and `Description` in the design. Use `JOB DESCRIPTION`.
 
### Data sources
- Employee list current job and department: view `v_employee_current_job_department` (S3-DBA-01).
- Job history validation (no duplicate effective dates): S3-DBA-02.
- Delete checks for department, job and employee: S3-DBA-04.
 
### Responsive behavior
- Desktop first (1440px frames). Tables scroll horizontally on narrow screens. Dialogs become full width below 600px.
 
## Open Questions for the Team
 
1. **Delete wording.** The built Departments and Jobs screens show `Cannot deactivate [department] because active related records exist.` The design (S3-UIX-01) says `Can't delete this department. It is used in employee job history.` Pick one wording and use it everywhere.
2. **Employee filter names.** The built filter is Active, Inactive, All. S3-UIX-02 uses Active, Separated, All for employees. Decide which to use for Employees (the mockups follow the built Active, Inactive, All until the team decides).
3. **Employee number:** generated or typed (see S3-UIX-02).
4. **`Promotion` label wording** and whether the hire record can be deleted (see S3-UIX-03).
 
## Frame Checklist
 
The section `S3-UIX-04: Hi-fi mockups and handoff notes` in the HOPE, Inc. ERP Figma file (the same file as the other tasks) holds these frames:
 
- [ ] Departments: Active list, Inactive tab, empty, Add, Edit, Delete, blocked delete, Restore
- [ ] Jobs: the same set
- [ ] Employees: list, Separated or Inactive tab, empty, Add, Edit, Delete with separation date, Restore
- [ ] Employee Profile: full view, restricted view (no salary, no job history)
- [ ] Job timeline: four change labels, hover, Add, Edit, Delete, empty, loading, error, restricted
- [ ] Role views: Superadmin, Admin, User with limited rights
- [ ] Frames named with the screen and state so Brean can find them (for example, `Departments - Inactive tab`)
 
## Design Reference
 
[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=0-1&t=gsHTbeSm9934T1eU-1)
 
## Submission
 
S3-UIX-04 hi-fi mockups and developer handoff notes for the Department, Job, Employee and Employee Profile screens, prepared for team review and implementation.
 
