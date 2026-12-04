# S3-UIX-01: Department and Job Screens
 
## Task
 
Wireframes: department and job screens.
 
## Design Overview
 
Created the Department and Job management wireframes for the Human Resources module of the HOPE, Inc. ERP System. Both screens share one layout that matches the Human Resources Management page already built in the app: a page title, Active, Inactive and All tabs with counts, a search box, a `+ Add` button and a table with Code, Name, Status, Stamp and Actions columns. This is the same pattern as the Customer and Product screens, so the team reuses the same table, dialog and button patterns.
 
The fields come from the database tables: Department has a 3-character code and a name. Job has a 4-character code and a description.
 
## Design Deliverables
 
### 1. Department Management Screen
 
- Tabs: Active (n), Inactive (n), All (n)
- Table columns: Code, Name, Status, Stamp, Actions
- Status pill: Active (green) or Inactive (gray)
- Stamp text: `CREATED system 2026-10-01 9:00 AM` or `EDITED user1 2026-10-13 1:01 PM`
- Search by code or name
- `+ Add` button
- Actions: Edit and Delete on Active rows, Restore on Inactive rows
- Empty states: no departments yet, no search results, empty Inactive tab
 
### 2. Add and Edit Department Dialogs
 
- Dept Code (3 characters, editable on Add, read-only on Edit)
- Department Name
- Save Department and Cancel buttons
 
### 3. Job Management Screen
 
- Same tabs, Status and Stamp columns as the Department screen
- Table columns: Code, Description, Status, Stamp, Actions
- Search by code or description
- `+ Add` button
- Actions: Edit and Delete on Active rows, Restore on Inactive rows
- Empty states: no jobs yet, no search results, empty Inactive tab
 
### 4. Add and Edit Job Dialogs
 
- Job Code (4 characters, editable on Add, read-only on Edit)
- Job Description
- Save Job and Cancel buttons
 
### 5. Delete Dialogs
 
- Confirm delete (department, job): the record moves to Inactive and can be restored
- Delete blocked because the record is used (department or job is in an employee's job history)
- Restore confirmation (optional, same wording pattern as S2-UIX-04)
 
### 6. Role-Based Visibility
 
- Superadmin and Admin: all actions their rights allow
- User: only the buttons their rights allow, hidden when the right is missing
 
## Developer Handoff Notes
 
- Rights for the buttons: `DEPT_ADD`, `DEPT_EDIT`, `DEPT_DELETE`, `JOB_ADD`, `JOB_EDIT`, `JOB_DELETE`. A button without its right is hidden, not disabled. The server must still reject the action.
- Code fields: show a helper text with the maximum length. Convert to uppercase. Show `Code is required.` and `Code already exists.` under the field.
- Delete blocked message: `Can't delete this department. It is used in employee job history.` (and the same for jobs). The database check for this is S3-DBA-04.
- Delete confirmation: `Delete department?` / `[Code] · [Name] will be moved to Inactive. You can restore it later.` (and the same for jobs), with a danger red Delete button and Cancel focused by default.
- Delete means soft delete, the same as customers and products. Restore returns the record to Active.
- Status and Stamp columns follow the Customer table: pill for status, small gray text for stamp.
- Empty and error states reuse the patterns in S2-UIX-04.
 
## Open Questions for the Team
 
1. **Status column in the database.** The built screen already shows Status and Stamp. The original Department and Job tables have no status column, so confirm with Mark and Brean how the status and stamp are stored.
2. **Code entry.** Confirm that users type the department and job codes (not system generated).
3. **Switching screens.** The sidebar has one `Human Resources` item. Confirm how users move between Departments, Jobs and Employees (the mockups use tabs at the top of the page).
 
## Design Reference
 
[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=0-1&t=amZBuviTHQ1Hvx6B-1)
 
## Submission
 
S3-UIX-01 Department and Job management wireframes with tabs, Status and Stamp columns, Add, Edit, Delete and Restore dialogs, and rights-based visibility, prepared for team review and implementation.
 
