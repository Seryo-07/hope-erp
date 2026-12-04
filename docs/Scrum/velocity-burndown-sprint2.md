# Sprint 2 Velocity and Burndown: HOPE, Inc. ERP
 
- **Task:** S2-SM-04 · **Owner:** Eraño A. Lomibao (Scrum Master) · **Due:** Sprint 2, day 8
- **Written:** Fri Dec 4, 2026. This update is **late**: it was due on day 8 of Sprint 2 (Nov 17 to Dec 1) and is written after the planned sprint end.
- **Sprint 2 dates:** Nov 17 to Dec 1, 2026 (from `board-sprint2.md`)
- **Sources:** the task spreadsheet (Task Plan tab, read on Dec 4) and the merge history of `main` in the GitHub repository (commit dates, Asia/Manila time).
- **Related:** `docs/Scrum/board-sprint2.md`, `docs/Scrum/mid-sprint-check-sprint2.md`, `docs/Scrum/sprint1-review-retro.md`
 
## 1. How the numbers are counted
 
- **Unit:** one task is one planned PR. The team does not use story points, so velocity is the number of tasks merged.
- **Merged date:** the date the PR's commit landed on `main`.
- **Burndown:** tasks planned in the sprint minus tasks merged by the end of each day. The ideal line goes from 30 tasks on Nov 17 to 0 on Dec 1.
- Pull requests that are not on the task list (fixes, follow-ups, documentation moves) are not counted as tasks. See section 4.
 
## 2. Velocity
 
| | Planned | Merged by sprint end | Merged after sprint end | Merged, date unknown | Merged total (Dec 4) | Still open |
|---|---|---|---|---|---|---|
| Sprint 1 (Oct 24 to Nov 2) | 30 | 5 | 19 | 5 | 29 | 1 (S1-UIX-05) |
| Sprint 2 (Nov 17 to Dec 1) | 30 | 8 | 12 | 0 | 20 | 10 |
 
**Sprint 1 note.** Five tasks were merged by Nov 2: S1-SM-01, S1-SM-02, S1-DEV-01, S1-DBA-02 and S1-SM-03. Fifteen more were merged on Nov 3 and 4. The four UI/UX tasks S1-UIX-01 to 04 were merged between Nov 18 and Nov 27, during Sprint 2. Five tasks (S1-DBA-01, 04, 05, 06 and S1-TST-06, linked to PRs #9, #17, #22 and #23) are marked merged in the spreadsheet, but their commits are not in the history of `main`, so they have no date. Some may have been merged by Nov 2, so the Sprint 1 "by sprint end" figure could be higher. **[confirm]** with Mark.
 
### Sprint 2 by role
 
| Role | Planned | Merged by Dec 1 | Merged Dec 2 to 4 | Merged total | Still open |
|---|---|---|---|---|---|
| Developer | 8 | 5 | 3 | 8 | 0 |
| DB Admin | 6 | 0 | 5 | 5 | 1 (DBA-03) |
| Tester | 6 | 0 | 0 | 0 | 6 |
| UI/UX Designer | 5 | 2 | 2 | 4 | 1 (UIX-05) |
| Scrum Master | 5 | 1 | 2 | 3 | 2 (SM-04, SM-05) |
| **Total** | **30** | **8** | **12** | **20** | **10** |
 
## 3. Burndown
 
![Sprint 2 burndown, Nov 17 to Dec 4](velocity-burndown-sprint2.png)
 
| Date | Ideal remaining | Actual remaining | Merged that day |
|---|---|---|---|
| Nov 17 to 23 | 30 down to 17 | 30 | none |
| Nov 24 | 15 | 29 | S2-DEV-01 |
| Nov 25 to 27 | 13 to 9 | 29 | none |
| Nov 28 | 6 | 28 | S2-SM-01 |
| Nov 29 | 4 | 25 | S2-DEV-02, DEV-03, DEV-04 |
| Nov 30 | 2 | 22 | S2-DEV-05, S2-UIX-01, S2-UIX-02 |
| Dec 1 (planned end) | 0 | 22 | none |
| Dec 2 | | 14 | S2-DEV-06, DEV-07, DBA-01, DBA-02, DBA-04, DBA-05, DBA-06, UIX-03 |
| Dec 3 | | 10 | S2-DEV-08, SM-02, SM-03, UIX-04 |
| Dec 4 (midday) | | 10 | none |
 
## 4. What the numbers show
 
1. **Nothing was merged in the first seven days.** The first Sprint 2 task merged on Nov 24 (day 8), and the line stayed flat until Nov 28. On Dec 1, the planned end, 22 of 30 tasks were still open.
2. **Work landed in bursts at the end.** Twelve of the 20 merged tasks landed after the planned end, and eight of them on Dec 2 alone. This is the same pattern as Sprint 1, when most Developer work landed on Nov 3 and 4. Retro lesson 7 (merge earlier so there is time to test) has not yet taken effect.
3. **All five merged DB Admin PRs landed on Dec 2 between 09:33 and 09:50.** They look like a batch merge. **[confirm]** whether the work was ready earlier and waiting for review. If so, review time is the bottleneck.
4. **Testing has not started.** All six Tester tasks are open (see I-14 in the Sprint 2 impediment log), so no merged feature has been tested yet.
5. **Unplanned PRs.** Six merged PRs are not on the task list (#70, #73, #75, #76, #78 and #79). **[confirm]** with their authors what each one is (fix, follow-up or documentation). They are not in the velocity count.
6. **No branch exists for S2-DBA-03**, and no Sprint 2 test documents are in `docs/Testing/`. Both open items need an owner and a date.
 
## 5. Use for Sprint 3
 
- **Do not plan from the 30-task scope alone.** Sprint 3 already has 4 DB Admin tasks merged (S3-DBA-01, 02, 03 and 05) while Sprint 2 still has 10 tasks open.
- **Plan from observed throughput:** Sprint 2 reached 20 tasks in total but only 8 inside the planned window. Plan Sprint 3 at about 20 tasks, and keep the Tester tasks only if the Tester has capacity.
- **Use the day-5 check.** Hold the mid-sprint check on day 5 of Sprint 3 and move any task with no PR open by then.
- **Ask for PRs early.** Open a draft PR when work starts, and merge within one working day of approval, so the burndown moves during the sprint.
 
## 6. Actions
 
| # | Action | Owner | By |
|---|---|---|---|
| 1 | Assign S2-TST-01 to 06 and S2-UIX-05 to named owners in the spreadsheet | Eraño | Today |
| 2 | Finish S2-DBA-03 or move it to Sprint 3 | Mark | Before the Sprint 2 review |
| 3 | Start the Sprint 2 test cases for the merged Customer and Product features | Jian | Before the Sprint 2 review |
| 4 | Confirm the dates of S1-DBA-01, 04, 05, 06 and the unplanned Developer PRs listed in section 4 | Mark, Brean | Before the Sprint 2 review |
| 5 | Set the Sprint 3 start date and scope using the guidance in section 5 | Team | Sprint 2 review (S2-SM-05) |
 
## 7. Notes
 
- Counts come from the spreadsheet and the history of `main` on Dec 4 and should be re-checked after any later merge.
- The chart uses calendar days, so weekends are included in the line.
 
