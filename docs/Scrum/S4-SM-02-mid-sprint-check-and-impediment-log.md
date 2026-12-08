# S4-SM-02: Mid-Sprint Check and Impediment Log

- **Sprint:** 4
- **Written:** Dec 8, 2026
- **Scrum Master:** Eraño A. Lomibao
- **Source:** HOPE Sprint Task Plan spreadsheet (Task Plan and Summary tabs), with subsequent UI/UX merge updates confirmed by the Scrum Master.

## 1. Sprint Goal and Current Result

**Goal:** deliver the Sales module, including sales transactions, line items, payments, balances, seven reports and the Audit Log Viewer.

**Current result:** Sprint 4 development and database work are progressing. The first six Developer tasks and all six DB Admin tasks are merged. The Developer's remaining two tasks, Sales soft delete and restore and the Audit Log Viewer, are still in progress.

The UI/UX tasks S4-UIX-01 to S4-UIX-04 have been completed and merged. S4-UIX-05, the final UI consistency and usability pass, remains not started.

The main concern is testing. All six Sprint 4 Tester tasks remain not started, and the twelve Tester tasks carried over from Sprints 2 and 3 are also not started. The Task Plan does not record an assignee for the Tester tasks.

## 2. Mid-Sprint Progress Check

### Work status by role

| Role | Planned | Merged | In progress | Not started |
|---|---:|---:|---:|---:|
| Developer | 8 | 6 | 2 | 0 |
| DB Admin | 6 | 6 | 0 | 0 |
| Tester | 6 | 0 | 0 | 6 |
| UI/UX Designer | 5 | 4 | 0 | 1 |
| Scrum Master | 5 | 1 | 1 | 3 |
| **Team** | **30** | **17** | **3** | **10** |

**Progress:** 17 of 30 Sprint 4 tasks are merged (56.7%).

The UI/UX count uses the Scrum Master's latest confirmation that S4-UIX-01 through S4-UIX-04 are merged. The spreadsheet's UI/UX status cells have not yet been updated to reflect those merges.

### Merged tasks

| Role | Merged tasks | PR references |
|---|---|---|
| Developer | S4-DEV-01 to S4-DEV-06 | #112, #116, #117, #118, #120, #121 |
| DB Admin | S4-DBA-01 to S4-DBA-06 | #110, #111, #113, #114, #115, #119 |
| UI/UX Designer | S4-UIX-01 to S4-UIX-04 | S4-UIX-01 is recorded as #108 in the spreadsheet; later merge references need updating |
| Scrum Master | S4-SM-01 | #107 |

### Work still in progress

| Task | Work | Status |
|---|---|---|
| S4-DEV-07 | Sales soft delete and restore with status and stamp; Sale and Sale Detail rights enforced | In progress |
| S4-DEV-08 | Audit Log Viewer for Superadmin | In progress |
| S4-SM-02 | Mid-sprint check and impediment log | In progress |

### Not started

- **Tester:** S4-TST-01 to S4-TST-06.
- **UI/UX Designer:** S4-UIX-05.
- **Scrum Master:** S4-SM-03, S4-SM-04 and S4-SM-05.

## 3. Impediment Log

| # | Impediment | Severity | Status | Impact |
|---|---|---|---|---|
| 1 | Tester tasks have no assigned member recorded in the Task Plan. | High | Open | Testing cannot proceed without an assigned tester. |
| 2 | Twelve Tester tasks from Sprints 2 and 3 remain unfinished. | High | Open | Previous modules remain without completed test coverage. |
| 3 | All six Sprint 4 Tester tasks remain not started. | High | Open | Sales, payments, balances, reports and end-to-end workflows have not received recorded Sprint 4 test completion. |
| 4 | S4-DEV-07 and S4-DEV-08 are still in progress. | Medium | In progress | Sales restore and audit-viewer implementation still need completion and verification. |
| 5 | S4-UIX-05 has not started. | Medium | Open | Final UI consistency and usability review remains outstanding. |
| 6 | Spreadsheet UI/UX statuses do not reflect the latest confirmed merges. | Low | Open | Progress reporting may be inaccurate until the task rows are updated. |

No additional technical blocker is recorded in the Task Plan. The team should confirm during its next check whether the Developer has any implementation blockers.

### Tester carryover

The following twelve tasks remain not started according to the spreadsheet:

| Sprint | Tasks | Work |
|---|---|---|
| Sprint 2 | S2-TST-01 to S2-TST-06 | Customer, Product, price history, soft delete/restore, permission and regression tests |
| Sprint 3 | S3-TST-01 to S3-TST-06 | Department, Job, Employee, Job History, salary visibility, permission and regression tests |

The six new Sprint 4 Tester tasks are also not started:

| Task | Work | Due |
|---|---|---|
| S4-TST-01 | Sales transaction and price-as-of-date test cases | Day 5 |
| S4-TST-02 | Payment and balance tests | Day 7 |
| S4-TST-03 | Tests for all seven reports | Day 8 |
| S4-TST-04 | End-to-end test | Day 8 |
| S4-TST-05 | Full regression across all modules | Day 9 |
| S4-TST-06 | Final test sign-off report | Day 9 |

## 4. Corrective Actions

| # | Action | Owner | When |
|---|---|---|---|
| 1 | Assign a Tester to the unassigned testing tasks and confirm availability. | Team / Scrum Master | Immediately |
| 2 | Start S4-TST-01 to verify sales transactions and price-as-of-date behavior. | Assigned Tester | Day 5 |
| 3 | Complete S4-DEV-07, including soft delete, restore and rights enforcement. | Brean | By Day 8 |
| 4 | Complete S4-DEV-08, the Superadmin Audit Log Viewer. | Brean | By Day 9 |
| 5 | Start payment, balance and report testing as their features become available. | Assigned Tester | Days 7–8 |
| 6 | Schedule the twelve carried-over Tester tasks from Sprints 2 and 3 and agree on their priority. | Scrum Master / Tester | During Sprint 4 |
| 7 | Complete the final UI consistency and usability pass. | Eraño | By Day 9 |
| 8 | Update the Task Plan with the latest UI/UX merge statuses and PR links. | Eraño | Immediately |
| 9 | Complete regression testing and final test sign-off. | Assigned Tester | By Day 9 |

## 5. Sprint Risks and Follow-Up

### Main risks

- **Testing backlog:** Eighteen Tester tasks across Sprints 2, 3 and 4 remain not started.
- **Unassigned Tester work:** No Tester assignee is recorded in the spreadsheet.
- **Remaining development:** Sales soft delete/restore and the Audit Log Viewer are still in progress.
- **Final verification:** The sprint needs completed testing before the team can confidently report that the Sales and Reports features are ready.

### Follow-up priorities

1. Resolve the missing Tester assignment.
2. Prioritize testing of the new Sprint 4 features.
3. Track the completion of S4-DEV-07 and S4-DEV-08.
4. Complete the final UI consistency review.
5. Keep the Task Plan statuses and PR links updated.

## 6. Next Check

At the next team check, confirm:

- Whether a Tester has been assigned.
- Whether S4-TST-01 has started.
- Whether S4-DEV-07 and S4-DEV-08 are progressing toward completion.
- Whether the carried-over testing backlog has an agreed priority.
- Whether the spreadsheet reflects the latest merged PRs.

The Scrum Master will update the impediment log as issues are resolved or new blockers are identified.

## 7. Submission

S4-SM-02 mid-sprint check and impediment log documenting Sprint 4 progress, outstanding work, testing carryover, impediments, risks and corrective actions for team follow-up.
