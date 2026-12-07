
# Sprint 4 Planning Notes and Board

## 1. Sprint Overview

- **Sprint:** Sprint 4
- **Start Date:** December 7, 2026
- **End Date:** December 9, 2026
- **Duration:** 3 days
- **Due Date:** December 7, 2026

## 2. Sprint Objectives

1. Complete sales transaction management, including sale details and automatic price lookup.
2. Implement payment recording and balance monitoring.
3. Complete the seven required reports with filters and PDF export.
4. Implement sales soft delete and restore.
5. Complete the audit log viewer.
6. Conduct final testing and regression testing across all modules.
7. Prepare the release checklist, demonstration script, and final project documentation.

## 3. Sprint Task Board

### Developer

| Task ID | Task | Due Day | Status |
|---|---|---|---|
| S4-DEV-01 | Sales list with search and New Sale header | 3 | In Progress |
| S4-DEV-02 | Sale details: add, edit and delete line items; automatic unit price lookup | 5 | Not Started |
| S4-DEV-03 | Record payment against a transaction | 6 | Not Started |
| S4-DEV-04 | Reports Part 1: Product Master List, Active Employees, All Employees, Employee Job History | 6 | Not Started |
| S4-DEV-05 | Reports Part 2: Top Customers, Top Products, Top Sales | 7 | Not Started |
| S4-DEV-06 | Balance view per transaction and customer | 7 | Not Started |
| S4-DEV-07 | Sales soft delete and restore with permissions | 8 | Not Started |
| S4-DEV-08 | Audit log viewer for superadmin | 9 | Not Started |

### Database Administrator

| Task ID | Task | Due Day | Status |
|---|---|---|---|
| S4-DBA-01 | Query: sales totals and line amounts | 2 | Not Started |
| S4-DBA-02 | Payment balance view | 4 | Not Started |
| S4-DBA-03 | Report queries for all seven reports | 5 | Not Started |
| S4-DBA-04 | Audit log query with filters | 6 | Not Started |
| S4-DBA-05 | Verify delete rules for sales with details or payments | 7 | Not Started |
| S4-DBA-06 | Final DB review: rebuild from migrations, backup, docs | 9 | Not Started |

### Tester

| Task ID | Task | Due Day | Status |
|---|---|---|---|
| S4-TST-01 | Test cases: sales transaction and price-as-of-date | 5 | Not Started |
| S4-TST-02 | Payment and balance tests | 7 | Not Started |
| S4-TST-03 | Report tests: all seven reports, filters, permissions and PDF export | 8 | Not Started |
| S4-TST-04 | End-to-end test: register, approve, assign rights, login, sell, pay and run reports | 8 | Not Started |
| S4-TST-05 | Full regression across all modules | 9 | Not Started |
| S4-TST-06 | Final test sign-off report | 9 | Not Started |

### UI/UX Designer

| Task ID | Task | Due Day | Status |
|---|---|---|---|
| S4-UIX-01 | Wireframes: sales entry and line items | 2 | In Progress |
| S4-UIX-02 | Wireframes: payment and balance screens | 3 | Not Started |
| S4-UIX-03 | Report screens and audit-viewer design | 4 | Not Started |
| S4-UIX-04 | Hi-fi mockups and handoff notes | 5 | Not Started |
| S4-UIX-05 | Final UI consistency and usability pass | 9 | Not Started |

### Scrum Master

| Task ID | Task | Due Day | Status |
|---|---|---|---|
| S4-SM-01 | Sprint 4 planning notes and board | 1 | In Progress |
| S4-SM-02 | Mid-sprint check and impediment log | 5 | Not Started |
| S4-SM-03 | Release checklist and demo script | 8 | Not Started |
| S4-SM-04 | Collect final peer evaluations | 9 | Not Started |
| S4-SM-05 | Final review, retrospective and project report | 10 | Not Started |

## 4. Dependencies and Coordination

- S4-DEV-02 depends on the sales transaction structure and price history data.
- S4-DEV-03 and S4-DEV-06 depend on payment and sales database queries.
- S4-DEV-04 and S4-DEV-05 depend on the report queries from S4-DBA-03.
- S4-DEV-08 depends on the audit log query from S4-DBA-04.
- S4-TST-01 through S4-TST-04 require the corresponding features to be available for testing.
- The Scrum Master will monitor task progress, coordinate the team, and record blockers.

## 5. Sprint 4 Definition of Done

- All assigned tasks are completed and reviewed.
- Changes are submitted through pull requests and merged into main.
- No direct commits to main.
- Required permissions are enforced on both the frontend and backend.
- Database migrations and backup procedures are verified.
- All seven reports are tested.
- Payment and balance calculations are verified.
- Regression testing is completed across all modules.
- Final test sign-off report is submitted.
- Release checklist and demonstration script are prepared.
- Final review and retrospective are documented.

## 6. Risks and Impediments

| Risk | Impact | Action |
|---|---|---|
| Delayed sales implementation | Delays payment and testing | Monitor developer progress |
| Database query issues | Affects reports and balances | Coordinate with DB Admin |
| Delayed UI handoff | Affects frontend implementation | Follow up with UI/UX Designer |
| Testing delays | May affect final release | Coordinate testing with development |
| Permission issues | Unauthorized access | Verify per-action rights |

## 7. Scrum Master Responsibilities

- Maintain and update the Sprint 4 task board.
- Monitor assigned tasks and due days.
- Coordinate daily progress updates.
- Identify and record impediments.
- Follow up on delayed tasks.
- Coordinate task dependencies between team members.
- Ensure pull requests receive teammate reviews.
- Prepare the final release and demonstration activities.
