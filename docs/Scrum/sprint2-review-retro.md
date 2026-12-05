# Sprint 2 Review and Retrospective: HOPE, Inc. ERP
 
- **Task:** S2-SM-05 · **Owner:** Eraño A. Lomibao (Scrum Master) · **Due:** Sprint 2, day 10 (Tue Dec 1)
- **Written:** Fri Dec 4, 2026. This is **late**: Sprint 2 ran Tue Nov 17 to Tue Dec 1, 2026, and this review is written after the planned end.
- **Team:** Brean Shein I. Ibañez (Developer) · Mark Angel D. Tugade (DB Admin) · Jian Dominic Delos Reyes (Tester) · Eraño A. Lomibao (Scrum Master, UI/UX Designer)
- **Sources:** the task spreadsheet (Task Plan tab), the merge history of `main`, and the Scrum documents listed below.
- **Related:** `docs/Scrum/board-sprint2.md`, `docs/Scrum/sprint2-retro-followup.md`, `docs/Scrum/mid-sprint-check-sprint2.md`, `docs/Scrum/velocity-burndown-sprint2.md`
 
> Items marked **[confirm]** could not be checked from the repository or spreadsheet. The named owner should confirm them before this PR is merged.
 
## 1. Sprint goal and result
 
**Goal (from the board):** deliver the Customer and Product modules, including product price history, with every action enforced by per-action rights.
 
**Result: the code was delivered, but late and not tested.** All eight Developer tasks are merged: Customer list, create and edit, soft delete and restore, Product list, create and edit, soft delete and restore, price history, and the current-price display with per-action rights. Five of six database tasks are merged. However, only 8 of 30 tasks were merged by Dec 1, no testing was done, and the usability review has not been done. Whether the Customer and Product screens work end to end in the browser has not been confirmed.
 
## 2. What was merged
 
21 of 30 tasks (70%) are merged as of Dec 4, before this PR: 8 by Dec 1, 12 on Dec 2 and 3, and S2-SM-04 after that. S2-SM-05 (this review) is the only Scrum Master task left.
 
| Role | Merged | Tasks |
|------|--------|-------|
| Developer | 8 of 8 | DEV-01 customer list, DEV-02 customer create and edit, DEV-03 customer soft delete and restore, DEV-04 product list, DEV-05 product create and edit, DEV-06 product soft delete and restore, DEV-07 price history, DEV-08 current-price display and per-action rights |
| DB Admin | 5 of 6 | DBA-01 active views and indexes, DBA-02 current price as of a date, DBA-04 child-record delete checks, DBA-05 demo data, DBA-06 search performance and index tuning |
| Tester | 0 of 6 | None |
| UI/UX Designer | 4 of 5 | UIX-01 customer wireframes, UIX-02 product and price history wireframes, UIX-03 hi-fi mockups and handoff notes, UIX-04 empty, error and confirm-delete states |
| Scrum Master | 4 of 5 before this PR | SM-01 Sprint 2 planning and board, SM-02 retro follow-up, SM-03 mid-sprint check and impediment log, SM-04 velocity and burndown. SM-05 is this PR. |
 
Counts by merge date and the burndown are in `docs/Scrum/velocity-burndown-sprint2.md`.
 
## 3. What was not merged
 
| Task | Owner | Why | Decision |
|------|-------|-----|----------|
| S2-DBA-03 Validation constraints (`payTerms`, `unit`) | Mark | No branch or PR yet. The Product form mockup has no `unit` field, so the allowed values are not agreed. | **[confirm]** finish now or move to Sprint 3 |
| S2-TST-01 to S2-TST-06 | Jian | No Tester task was started. Rows had no assigned owner for most of the sprint. | Move to Sprint 3 and start with the merged Customer and Product features. **[confirm]** with Jian |
| S2-UIX-05 Usability review of built screens | Eraño | Blocked because `main` did not build on Dec 2 (I-13). | Move to Sprint 3 once the frontend runs |
| S1-UIX-05 (carried over from Sprint 1) | Eraño | Same blocker. A draft covers the Register screen only. | Finish together with S2-UIX-05 |
 
## 4. Review of the work
 
This section records what was shown or checked. A demo of the Customer and Product screens was not recorded in the repository or spreadsheet.
 
| Feature | Evidence it exists | Checked in the browser? |
|---------|--------------------|-------------------------|
| Customer list, create, edit | PRs #40, #41 | **[confirm]** |
| Customer soft delete and restore | PR #42 | **[confirm]** |
| Product list, create, edit | PRs #43, #44 | **[confirm]** |
| Product soft delete and restore | PR #61 | **[confirm]** |
| Price history | PR #66 | **[confirm]**. Design and build may disagree (I-16). |
| Current-price display and per-action rights | PR #68 | **[confirm]** |
| Database views, delete checks, demo data, search performance | PRs #48, #49, #52, #53, #54 | Documented in the database docs. Delete checks reported as passed by Mark. |
 
**Open design question.** The mockups make price history a read-only log with no effective date, while PR #66 is described as add, edit and delete price with effective date. Decide which is correct before S2-TST-02 is written.
 
## 5. Retrospective
 
### What went well
 
- **The core feature code was delivered.** All eight Developer tasks are merged, including soft delete with restore and per-action rights.
- **Database work was documented.** Mark's delete checks and search performance notes are written up with results.
- **Design was delivered in full for the planned screens.** UIX-01 to UIX-04 give the developer wireframes, hi-fi mockups, handoff notes and the empty, error and confirm-delete states.
- **Scrum records are current.** Board, retro follow-up, mid-sprint check, impediment log and velocity are in `docs/Scrum/`, and the Scrum, Testing and UI documents are now in their own folders.
- **The team handled the role change.** Jian moved to Tester and Eraño to UI/UX on Nov 16, before the sprint started, so no role was empty on day 1.
 
### What did not go well
 
- **Work landed at the end again.** Nothing was merged until day 8, and 12 of the 20 merged tasks landed after Dec 1. This repeats the Sprint 1 pattern.
- **Testing did not happen.** All six Tester tasks are open, and no Sprint 2 test documents exist in `docs/Testing/`.
- **`main` did not build on Dec 2.** A syntax error in `UserDashboard.jsx` stopped the app from running, and screens could not be reviewed.
- **Check-ins and records were late.** The mid-sprint check (day 5), the velocity update (day 8) and this review (day 10) were all written after the sprint ended.
- **Design and build drifted apart.** The price history behavior and the missing `unit` field show that mockups and built features were not compared before merge.
- **Sprint 3 work started early.** Sprint 3 DB tasks were merged while Sprint 2 work was open, so Sprint 2 and Sprint 3 counts overlap.
- **The spreadsheet was not kept current.** Names were blank for several rows, and a Task ID typo (`S1-DAB-02`) remained.
 
### Lessons learned
 
1. **Merge small and early.** A draft PR opened on the day work starts shows progress and gives time to test.
2. **Testing needs an owner from day 1.** An unassigned task is a task that does not happen.
3. **"Done" must include "the app runs".** A merged PR that breaks the build blocks everyone else.
4. **Compare the build with the design before merging.** One short check against the mockup would have caught the price history difference.
5. **Hold check-ins on their due day.** A day-5 check written on day 16 cannot change the sprint.
 
## 6. Actions for Sprint 3
 
| # | Action | Owner | By |
|---|--------|-------|----|
| 1 | Fix the build error and add "app builds and runs locally" to the PR checklist and Definition of Done | Brean, Eraño | Before Sprint 3 day 2 |
| 2 | Assign every Sprint 3 task to a named person in the spreadsheet on day 1 | Eraño | Sprint 3 day 1 |
| 3 | Start the Sprint 2 test cases for the merged Customer and Product features | Jian | Sprint 3 day 3 |
| 4 | Finish S2-DBA-03 or move it to Sprint 3, and agree the allowed `payTerms` and `unit` values | Mark, Brean, Eraño | Sprint 3 day 3 |
| 5 | Decide the price history behavior (mockup vs PR #66) and update the mockup or the code | Eraño, Brean | Sprint 3 day 3 |
| 6 | Finish S1-UIX-05 and S2-UIX-05 once the frontend runs, and keep the fix list in `docs/UI/` | Eraño | Sprint 3 day 5 |
| 7 | Open a draft PR when work starts, and merge within one working day of approval | All | Every sprint |
| 8 | Hold the mid-sprint check on day 5 and the velocity update on day 8 of Sprint 3 | Eraño | Sprint 3 days 5 and 8 |
| 9 | Add `Closes #` to the PR template and create issues for open tasks (carried over from the Sprint 1 retro) | Eraño | Sprint 3 day 3 |
| 10 | Confirm the Sprint 3 schedule and whether a Sprint 5 exists, so the 8-week limit is met | Eraño | Sprint 3 day 1 |
 
## 7. Notes
 
- Sprint 3 is planned for about 20 tasks, using Sprint 2 throughput (see `velocity-burndown-sprint2.md`). Confirm the number with the team.
- Sprint 2 task counts come from the spreadsheet and the history of `main` on Dec 4.
 
