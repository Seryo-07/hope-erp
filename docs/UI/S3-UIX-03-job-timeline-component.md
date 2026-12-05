# S3-UIX-03: Job Timeline Component
 
## Task
 
Job timeline component design.
 
## Design Overview
 
Designed the job timeline that appears on the Employee Profile screen. It shows every job history record of one employee, newest first, so the user can see how the employee moved between jobs and departments and how the salary changed. Each record comes from the `jobHistory` table (job, department, effective date, salary).
 
The component is one reusable design with several states, so Brean builds it once.
 
## Design Deliverables
 
### 1. Timeline Component
 
- Vertical line with a dot for each record, newest at the top
- Current record highlighted with a filled indigo dot and a `Current` pill
- Each record shows: job description, department name, effective date, salary
- A change label on each record (see handoff notes)
- Period line: `From [effective date] to [next effective date]`, or `to present` for the current record
 
### 2. Actions
 
- Add Job History button above the timeline
- Edit and Delete icons on each record, shown on hover and on keyboard focus
 
### 3. Add and Edit Job History Dialogs
 
- Job (dropdown of jobs)
- Department (dropdown of departments)
- Effective Date
- Salary
- Save and Cancel buttons
 
### 4. Delete Job History Dialog
 
- Confirmation with the record summary
 
### 5. States
 
- Empty: employee has no job history
- Loading: skeleton rows
- Error: the history could not be loaded, with Try again
- Restricted: user without the View Job History right (see below)
- Validation errors in the dialogs
 
## Developer Handoff Notes
 
### Change labels
Derived by comparing a record with the one before it. These labels are not stored in the database.
 
| Situation | Label | Pill color |
|---|---|---|
| First record of the employee | `Hired` | Gray |
| The job changed | `Promotion` | Green |
| Only the department changed | `Transfer` | Blue |
| Only the salary changed | `Salary change` | Amber |
 
### Rights
- `JOBHIST_VIEW` shows the timeline and the salary. Without it the user sees the card `Job history is restricted` with a lock icon and no records, and no salary anywhere on the profile.
- `JOBHIST_ADD`, `JOBHIST_EDIT`, `JOBHIST_DELETE` control the button and icons. Without a right, the control is hidden.
- The server must also hide the salary from users without `JOBHIST_VIEW`. Hiding it only in the interface is not enough.
 
### Formatting
- Dates: `MMM D, YYYY` (for example, `Dec 1, 2026`). Pick one date format and use it on every HR screen.
- Salary: pesos with a thousands separator and two decimals (`₱50,000.00`), right aligned in the record.
 
### Validation messages
- `Job is required.` `Department is required.` `Effective date is required.`
- `This employee already has a record with this effective date.` (matches the S3-DBA-02 rule)
- `Salary must be 0 or greater.`
- Failed save: `Couldn't save job history. Please try again.`
 
### Delete wording
`Delete this job history record?` / `[Job] · [Department] · effective [date] will be removed from the timeline.` with a danger red Delete button and Cancel focused by default.
 
## Open Questions for the Team
 
1. **Promotion label.** The label `Promotion` is used whenever the job changes, because the job table has no level or rank. Confirm this wording or use `Job change` instead.
2. **Deleting the first record.** Decide whether the first (hire) record can be deleted, because the next record would then become the first.
3. **Currency.** Confirm that salary is in pesos.
 
## Design Reference
 
[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=0-1&t=SS6UOpw6TcPwREwz-1)
 
## Submission
 
S3-UIX-03 job timeline component with record layout, change labels, actions, Add, Edit and Delete dialogs, and empty, loading, error and restricted states, prepared for team review and implementation.
 
