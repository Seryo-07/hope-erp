# S3-UIX-02: Employee and Profile Screens
 
## Task
 
Wireframes: employee and profile screens.
 
## Design Overview
 
Created the Employee list, Add and Edit Employee dialogs, and the Employee Profile screen for the HOPE, Inc. ERP System. The list follows the Customer Management layout from S2-UIX-01. The profile page is new: it shows one employee's details at the top and the job timeline (designed in S3-UIX-03) below.
 
Fields come from the `employee` table (employee number, last name, first name, gender, birth date, hire date, separation date). The current job and department come from the view built in S3-DBA-01.
 
## Design Deliverables
 
### 1. Employee List Screen
 
- Table columns: Emp No, Name (Last, First), Current Job, Department, Hire Date, Status, Actions
- Search by employee number or name
- Filters: Active, Separated, All
- Add Employee button
- Row actions: View profile, Edit, Delete (soft delete), Restore (on Separated records)
- Status pills: Active (green), Separated (gray)
- Empty states: no employees yet, no search results, no separated employees
 
### 2. Add Employee Dialog
 
- Employee No
- Last Name and First Name
- Gender (M or F)
- Birth Date
- Hire Date
- Save Employee and Cancel buttons
 
### 3. Edit Employee Dialog
 
- Read-only Employee No
- Last Name, First Name, Gender, Birth Date, Hire Date
- Separation Date (optional)
- Read-only audit stamp
- Save Changes and Cancel buttons
 
### 4. Employee Profile Screen
 
- Header: name, employee number, status pill, Edit button, Back to Employees link
- Personal information card: gender, birth date, hire date, separation date
- Current job card: job, department, effective date (salary only for users with the View Job History right)
- Job timeline section (see S3-UIX-03)
 
### 5. Delete and Restore
 
- Delete employee confirmation, asking for a separation date
- Restore confirmation
 
## Developer Handoff Notes
 
- Rights: `EMP_ADD`, `EMP_EDIT`, `EMP_DELETE` for the list actions. The profile page itself needs no extra right. The job timeline follows `JOBHIST_VIEW`, `JOBHIST_ADD`, `JOBHIST_EDIT` and `JOBHIST_DELETE`.
- Birth date is personal data (Data Privacy Act of 2012, RA 10173). Show it on the profile only. Do not show it in the list.
- Delete means setting a separation date, not removing the row. Dialog text: `Delete employee?` / `[Emp No] · [Name] will be marked as Separated. Pick the separation date.` with a date field defaulting to today.
- Restore clears the separation date: `Restore employee?` / `[Emp No] · [Name] will return to Active.`
- Validation messages: `Last name is required.` `First name is required.` `Gender is required.` `Hire date is required.` `Separation date can't be before hire date.` `Birth date must be before hire date.`
- Active and Separated use the same pill style as the Customer Active and Inactive status.
 
## Open Questions for the Team
 
1. **Employee number.** The sample data uses 5-digit numbers (00001, 00003). Confirm whether the system generates the next number or the user types it.
2. **Delete wording.** Confirm that Delete sets the separation date (as the Sprint 3 Developer task states) and not a status flag.
3. **List columns.** Confirm that Current Job and Department in the list are allowed for every user with access, since only salary is restricted.
 
## Design Reference
 
[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=392-57&t=SS6UOpw6TcPwREwz-1)
 
## Submission
 
S3-UIX-02 Employee list, Add and Edit Employee dialogs, delete and restore confirmations, and the Employee Profile screen, prepared for team review and implementation.
 
