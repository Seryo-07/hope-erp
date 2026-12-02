
# Sprint 2 Mid-Sprint Check and Impediment Log: HOPE, Inc. ERP

## Task

**Task ID:** S2-SM-03  
**Task:** Mid-Sprint Check and Impediment Log  
**Owner:** Eraño A. Lomibao  
**Due:** Sprint 2 Day 5  
**Date Prepared:** December 2, 2026

## 1. Purpose

This document records the Sprint 2 mid-sprint progress, identifies current impediments, and tracks the actions needed to keep the team aligned with the sprint goal.

The check reviews task completion, development progress, testing readiness, team coordination, and outstanding issues affecting the delivery of the Customer and Product modules.

## 2. Sprint 2 Overview

**Sprint Period:** November 17 – December 1, 2026  
**Sprint Duration:** 10 sprint days  
**Sprint Goal:** Complete the Customer and Product modules, including product price history, with role-based permissions enforced for individual actions.

The mid-sprint check was prepared on December 2, 2026. The team should confirm the sprint-day counting convention and the relationship between the stated 10 sprint days and the November 17–December 1 date range.

## 3. Progress Summary

### 3.1 Overall Task Status

There are 30 tasks recorded for Sprint 2.

| Status | Number of Tasks |
|---|---:|
| Merged | 16 |
| In Review | 1 |
| In Progress | 2 |
| In This PR | 1 |
| Not Started | 10 |
| **Total** | **30** |

### 3.2 Progress by Role

| Role | Completed / Merged | Total Tasks | Current Progress |
|---|---:|---:|---|
| Scrum Master | 1 | 5 | SM-01 merged; SM-02 in progress; SM-03 in this PR |
| Developer | 7 | 8 | DEV-01 to DEV-07 merged; DEV-08 in review |
| Database Administrator | 5 | 6 | DBA-01, DBA-02, DBA-04, DBA-05, and DBA-06 merged; DBA-03 in progress |
| Tester | 0 | 6 | All testing tasks not started |
| UI/UX Designer | 3 | 5 | UIX-01 to UIX-03 merged; UIX-04 and UIX-05 not started |

### 3.3 Task and Pull Request Status

| Task ID | Description / Status | Pull Request |
|---|---|---|
| SM-01 | Merged | #47 |
| SM-02 | In Progress | — |
| SM-03 | In This PR | Current PR |
| SM-04 | Not Started | — |
| SM-05 | Not Started | — |
| DEV-01 | Merged | #40 |
| DEV-02 | Merged | #41 |
| DEV-03 | Merged | #42 |
| DEV-04 | Merged | #43 |
| DEV-05 | Merged | #44 |
| DEV-06 | Merged | #61 |
| DEV-07 | Merged | #66 |
| DEV-08 | In Review | #68 |
| DBA-01 | Merged | #48 |
| DBA-02 | Merged | #49 |
| DBA-03 | In Progress | — |
| DBA-04 | Merged | #52 |
| DBA-05 | Merged | #53 |
| DBA-06 | Merged | #54 |
| TST-01 | Not Started | — |
| TST-02 | Not Started | — |
| TST-03 | Not Started | — |
| TST-04 | Not Started | — |
| TST-05 | Not Started | — |
| TST-06 | Not Started | — |
| UIX-01 | Merged | #51 |
| UIX-02 | Merged | #60 |
| UIX-03 | Merged | #67 |
| UIX-04 | Not Started | — |
| UIX-05 | Not Started / Blocked by I-13 | — |

### 3.4 Sprint 1 Carryover

| Task ID | Description | Status |
|---|---|---|
| S1-UIX-05 | Remaining Sprint 1 UI/UX work | In Progress / Blocked by I-13 |

The register page has been reviewed, but the task remains unfinished while the application build issue is unresolved.

## 4. Impediment Severity and Status Definitions

The following classifications are used throughout this log:

**Severity:**
- **High** blocks other work or the sprint goal.
- **Medium** slows work.
- **Low** is a nuisance.

**Status:**
- **Open**
- **In progress**
- **Resolved**

## 5. Current Impediment Log

| ID | Impediment | Severity | Status | Owner | Required Action |
|---|---|---|---|---|---|
| I-13 | Main branch fails to build. Vite reports errors in `UserDashboard.jsx`, including an unclosed `<div>` near line 22, an unclosed `<aside>` near line 21, and an unexpected `}` near line 213. Browser verification cannot proceed. | High | Open | Brean | Fix the JSX errors, confirm that the application builds and runs locally, and notify Eraño for verification. Add a local build/run check to the PR checklist and Definition of Done. |
| I-14 | Testing has not started. All six Tester tasks remain not started, including TST-01, which was due by Day 3. | High | Open | Jian | Begin the assigned testing tasks and update the testing progress. |
| I-15 | Database validation constraints for `payTerms` and `unit` remain in progress. The Product form design does not currently include a unit field. | Medium | In progress | Mark | Confirm the allowed values and coordinate the required Product form field with the UI/UX and development work. |
| I-16 | The price-history design and implementation do not fully match. The UI/UX mockup in PR #67 appears to show a read-only history log, while DEV-07 in PR #66 includes adding, editing, and deleting prices with an effective date. | High | Open | Eraño, Brean, Mark | Review the expected price-history behavior and agree on the final design and implementation before further work proceeds. |
| I-17 | Mark's open PRs #55–#59 showed two out of three checks passing in the reviewed branch list. Sprint 3 database work is also open while Sprint 2 remains incomplete. | Medium | Open | Mark | Review the failing checks, confirm the affected PRs, and prioritize outstanding Sprint 2 database work. |
| I-18 | The Sprint 2 tracking spreadsheet contains outdated or incomplete task information. UIX-03 has no name, TST-01 still lists Jhadenn, TST-02 to TST-06 have blank assignments, and `S1-DAB-02` is incorrectly written. | Medium | Open | Eraño | Update the spreadsheet to reflect the current team assignments and correct Task IDs. |
| I-19 | The sprint schedule documentation contains a date and sprint-day counting discrepancy. Sprint 2 began on November 17, 2026, not November 3, 2026. The 10-day duration should also be clarified against the November 17–December 1 date range. | Medium | Open | Eraño | Correct the Sprint 2 start date and confirm the team's sprint-day counting convention. |
| I-20 | Eraño is responsible for five Scrum Master tasks and five UI/UX tasks, in addition to the Sprint 1 UI/UX carryover. This creates a workload concentration risk. | Medium | In progress | Eraño | Monitor workload and prioritize tasks according to their impact on the sprint goal. |
| I-21 | Branch naming is inconsistent. Examples include `S3-DBA-01` and `feat/s2-dev-06-...`. | Low | Open | Eraño | Remind team members to follow the agreed branch naming convention. |
| I-22 | A team role reassignment occurred after Jhadenn left the team. Jian moved to Tester, while Eraño took on UI/UX responsibilities alongside Scrum Master duties. | Low | Resolved | Eraño | Keep the team assignment records consistent with the updated roles established on November 16, 2026. |
| I-23 | Project documentation was crowded and mixed across folders. | Low | Resolved | Eraño | Maintain the agreed documentation structure. Scrum documents are stored in `docs/Scrum/`, and testing documents are stored in `docs/Testing/` through PR #65. |

## 6. Carried-Over Impediments from Sprint 1

The following issues remain relevant to Sprint 2 and are included for continuity.

| ID | Impediment | Severity | Status | Owner | Required Action |
|---|---|---|---|---|---|
| I-02 | GitHub issues and pull requests do not consistently include issue-closing references such as `Closes #N`. | Low | Open | Team | Include the relevant issue reference in future pull requests. |
| I-04 | The live Supabase schema and migration files still need confirmation against each other. | Medium | Open | Mark | Verify the live schema and migrations before merging DBA-03. |
| I-06 | Pending status and role behavior, including Supabase Auth decisions, still need confirmation. | Medium | Open | Mark | Confirm the expected authentication and authorization behavior and document the agreed approach. |
| I-07 | The Task ID typo `S1-DAB-02` remains in documentation. | Low | Open | Eraño | Correct the Task ID to `S1-DBA-02`. |
| I-08 | Sprint 1 UI/UX work was delayed. UIX-01 to UIX-04 were completed through PRs #37, #38, #39, and #45. UIX-05 remains in progress and blocked by I-13. | Medium | In progress | Eraño | Continue the remaining UIX-05 work after the application build is fixed. |
| I-10 | Pull request reviews may be delayed while waiting for reviewers. | Medium | In progress | Team | Maintain the 24-hour review target and notify the assigned reviewer when a review is needed. |
| I-11 | Development work is concentrated among a small number of team members. The Developer is responsible for eight of the 30 Sprint 2 tasks, with seven already merged. | Medium | In progress | Team | Monitor workload and provide support where needed. |
| I-12 | Login and password-reset pages under `client/` have not yet been confirmed through a successful application run. | Medium | Open | Brean, Jian | Re-test the authentication pages after I-13 is resolved. |

## 7. Sprint Goal Readiness

### 7.1 Completed Work

The following work has been completed and merged:

- Customer list, create/edit, and soft-delete/restore functionality through PRs #40–#42.
- Product list, create/edit, and soft-delete/restore functionality through PRs #43, #44, and #61.
- Product price-history implementation through PR #66.
- Database views, queries, delete checks, demo data, and performance-related work through PRs #48–#54.
- UI/UX deliverables through PRs #51, #60, and #67.

### 7.2 Work Still Requiring Attention

The following work remains outstanding:

- Current-price display and per-action permission implementation in PR #68 are still under review.
- DBA-03 validation constraints remain in progress.
- All six Tester tasks have not started.
- UIX-04 and UIX-05 remain unfinished.
- The Sprint 2 review and retrospective still need to be completed.
- The application build issue prevents reliable browser-based verification.

### 7.3 Readiness Assessment

The sprint has made progress toward the Customer and Product module goals. However, the sprint goal cannot yet be considered fully verified because testing has not started and the main branch currently has a build issue.

The team should prioritize fixing the build, starting testing, completing the remaining database validation work, and resolving the price-history design discrepancy.

If the build issue remains unresolved, the team may use the last known good commit for limited fallback testing. Results from that commit must be identified separately and must not be treated as verification of the current main branch.

## 8. Next Check and Follow-up Actions

| Severity | Action | Responsible Member | Related Impediment |
|---|---|---|---|
| High | Fix the application build and confirm that `main` runs locally. | Brean | I-13 |
| High | Begin the Customer module test cases. | Jian | I-14 |
| High | Resolve the price-history design and implementation discrepancy. | Eraño, Brean, Mark | I-16 |
| High | Confirm the Product and Customer functionality can be tested after the build is fixed. | Jian, Brean | I-13, I-14 |
| Medium | Complete validation constraints and agree on allowed values. | Mark | I-15 |
| Medium | Review the failing automated PR checks. | Mark | I-17 |
| Medium | Correct the remaining spreadsheet Task ID and assignment errors. | Eraño | I-18 |
| Medium | Confirm Sprint 2 calendar dates and sprint-day convention. | Eraño and team | I-19 |
| Medium | Monitor workload and help prevent delays caused by task concentration. | Eraño and team | I-20, I-11 |
| Low | Remind team members to follow the branch naming convention. | Eraño | I-21 |
| Low | Correct the remaining Sprint 1 Task ID typo. | Eraño | I-07 |

## 9. Conclusion

The Sprint 2 mid-sprint check shows that the team has completed a substantial portion of the Customer and Product module development work. Several development, database, and UI/UX tasks have already been merged.

However, the sprint still has significant risks. The main branch build failure prevents reliable browser verification, testing has not started, and some database and UI/UX work remains unfinished. The price-history design and implementation also need to be aligned before the feature can be considered complete.

The immediate focus should be resolving high-severity impediments, starting the testing activities, and confirming that the implemented modules meet the sprint goal. The team should continue monitoring medium- and low-severity issues so they do not become larger blockers.

---

**Document Owner:** Eraño A. Lomibao  
**Role:** Scrum Master / UI/UX Designer  
**Project:** HOPE, Inc. ERP System  
**Sprint:** Sprint 2
