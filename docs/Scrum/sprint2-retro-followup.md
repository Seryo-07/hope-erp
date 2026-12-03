# Sprint 2: Follow-up of Sprint 1 Retro Actions
 
- **Task:** S2-SM-02 · **Owner:** Eraño A. Lomibao (Scrum Master) · **Due:** Sprint 2, day 3
- **Written:** Wed Dec 2, 2026
- **Source:** `docs/Scrum/sprint1-review-retro.md`, section 6 "Actions for Sprint 2"
- **Evidence used:** the task spreadsheet (Task Plan tab, read on Dec 2), the GitHub repository (PRs, branches, files) and team chat
- **Team now:** Brean Shein I. Ibañez (Developer) · Mark Angel D. Tugade (DB Admin) · Jian Dominic Delos Reyes (Tester) · Eraño A. Lomibao (Scrum Master, UI/UX Designer)
> Items marked **[confirm]** could not be checked from the repository or spreadsheet. The owner should confirm them before this PR is merged.
 
---
 
## 1. What changed since the retro
 
- **Team change.** Jhadenn Cypher left the team. Jian Dominic Delos Reyes, the planned Sprint 1 UI/UX Designer who delivered no Sprint 1 tasks, became the Tester. Eraño took over UI/UX.
- **Sprint 1 is now 29 of 30 merged** (the retro counted 22 of 30). Only S1-UIX-05 (usability review) is still open, in progress with no PR yet.
- **Sprint 2 is 16 of 30 merged** (per the spreadsheet): Developer 7 of 8 (DEV-08 in review, PR #68), DB Admin 5 of 6 (DBA-03 in progress), UI/UX 3 of 5 (UIX-01 to 03, PRs #51, #60, #67), Scrum Master 1 of 5 (SM-01, PR #47). SM-02 is in progress. No Tester task has started.
- **Docs were reorganised.** Scrum documents moved to `docs/Scrum/` and test documents to `docs/Testing/`.
---
 
## 2. Status of each retro action
 
| # | Action (from the retro) | Owner | Status | Evidence | Next step |
|---|---|---|---|---|---|
| 1 | Run Register, Login, Reset Password and the main page end to end before the midterm demo; keep screenshots or a recording | Jhadenn, Brean, Eraño | **Done [confirm]** | Demo was on Wed Nov 4. The retro's demo table (section 4) was never updated with the result. | Record the demo result in the retro's section 4 table. |
| 2 | Finish TST-06 (bug reports and fix verification) | Jhadenn | **Done** | Spreadsheet shows Merged. Its PR link still points to PR #9 (Mark's database setup PR), where the bug report was posted as a comment, not to a TST-06 PR of its own. | Replace the link, or note that it is a comment on #9. From Sprint 2, each bug report gets its own issue (see action 5). |
| 3 | Confirm the live Supabase schema matches the migrations, and the right codes in `rights-catalogue.md` match the database | Mark, Brean | **[confirm]** | No PR or note records this check. | Mark to confirm in team chat or a PR comment. S2-DBA-03 (validation constraints) is still open, so confirm before it is merged. |
| 4 | Confirm Jian's repo access; deliver a minimal design system and mockups (UIX-01, UIX-04); carry UIX-02, 03, 05 to Sprint 2 | Jian, Eraño | **Partly done, by a different owner** | Eraño delivered UIX-01 to UIX-04 (PRs #37, #38, #39, #45), not Jian. S1-UIX-05 shows In progress with no PR. A draft review (`S1-UIX-05-usability-review.md`) covers Register only; the other screens could not be tested because `main` failed to build on Dec 2 (see N7). | Finish S1-UIX-05 once the build is fixed, and no later than S2-UIX-05 (day 9). Confirm Jian's access as Tester. |
| 5 | Create an issue for every task and require `Closes #N` in every PR | Eraño, all | **Not done** | The PR template (`.github/pull_request_template.md`) has a Task ID field but no `Closes #` line. The Sprint 2 PRs do not link issues. | Add `Closes #` to the PR template. Create one issue per open task using the existing task issue template. |
| 6 | Re-plan Sprint 2 due days on weekdays, at most three tasks due on any one day per person, and balance work across roles | Eraño | **Partly done** | The three-per-day limit holds in `board-sprint2.md`. Due days were kept from the spreadsheet, so some still fall on weekends. Work is not balanced: Eraño holds 10 tasks (Scrum Master + UI/UX), Brean 8. | Move weekend due days to weekdays in the spreadsheet. |
| 7 | Fix the S1-DAB-02 Task ID typo and keep each Merged row's PR link current | Eraño | **Partly done** | The spreadsheet still says `S1-DAB-02`. The S1-TST-03 and S1-TST-04 rows now show PR #20 and #21 (re-check that they are links, not titles). | Rename `S1-DAB-02` to `S1-DBA-02`. |
| 8 | Hold the mid-sprint check on the due day and update the impediment log | Eraño | **Pending** | S2-SM-03 is due on Sprint 2 day 5 and shows Not started. | Write S2-SM-03. Start `docs/Scrum/sprint2-impediment-log.md` (do not keep appending to the Sprint 1 log). |
| 9 | Agree a "done" rule: merged, applied to the shared database if it changes it, and checked in the browser | All | **Not done [confirm]** | `docs/Scrum/definition-of-done.md` has not been updated since Sprint 1. N7 shows why it matters: `main` failed to build. | Add the extra conditions to the Definition of Done, including "app builds and runs locally", and get team approval on the PR. |
| 10 | Ask the teacher whether late merges and issues linked after merging count toward grading | Eraño | **[confirm]** | No answer is recorded. | Record the teacher's answer here or in the impediment log. |
 
**Summary:** 2 done, 3 partly done, 2 not done, 1 pending, 2 waiting for confirmation.
 
---
 
## 3. Issues seen in Sprint 2 so far
 
These go to the S2-SM-03 mid-sprint check and the Sprint 2 impediment log.
 
| # | Issue | Evidence | Suggested action | Owner |
|---|---|---|---|---|
| N1 | Testing has not started | All six Sprint 2 Tester tasks are Not started, while 7 Developer tasks are merged and 1 is in review. S2-TST-01 (customer test cases) was due on day 3. Its row in the spreadsheet still carries Jhadenn's name; the other five have no name. | Assign S2-TST-01 to 06 to Jian in the spreadsheet. Jian to start with customer test cases and test the merged Customer and Product screens first. Share review duty so Jian is not the only one checking. | Jian, Eraño |
| N2 | S2-DBA-03 is still open | Validation constraints (`payTerms`, `unit`) are In progress with no PR. The Product form in the S2-UIX-03 mockups has no `unit` field, so the two do not match. | Mark to finish S2-DBA-03 and agree the allowed `payTerms` and `unit` values with Brean and Eraño. | Mark |
| N3 | Sprint 3 work is open while Sprint 2 is incomplete | Sprint 3 DB Admin tasks are in review (PRs #55 to #58), while Sprint 2 Tester, UI/UX and Scrum Master tasks are not finished. | Finish Sprint 2 first. Count Sprint 3 DB work in the Sprint 3 board and burndown, not in Sprint 2. | Mark, Eraño |
| N4 | Failing automated checks (last seen Dec 2) | PRs #55 to #59 showed 2 of 3 checks passing on the Dec 2 branch list. | Re-check. If still failing, open the failing check, fix it, then request review. | Mark |
| N5 | Inconsistent branch names | Both `S3-DBA-01` and `feat/s2-dev-06-...` styles are in use. | Agree one style (for example `feat/s2-dev-06-short-name`, `db/s2-dba-01-short-name`, `docs/s2-sm-02-short-name`) and add it to the role guide. | Eraño |
| N6 | Schedule slip [confirm] | If Sprint 2 follows Sprint 1's calendar-day count (day 1 = Tue Nov 3), day 10 was Thu Nov 12, but Sprint 2 is 16 of 30 merged on Dec 2. The spreadsheet lists Sprints 3 and 4 in the part I could read; confirm whether a Sprint 5 exists. | Agree new Sprint 2 and later dates with the team, and record them in `board-sprint2.md`. | Eraño |
| N7 | `main` did not build on Dec 2 | After pulling `main` on Dec 2, the client showed a Vite error: `UserDashboard.jsx` has an unclosed `<div>` (line 22) and `<aside>` (line 21), and an unexpected `}` at line 213. No screen could be tested. | Brean to fix and merge. Eraño to re-pull and finish S1-UIX-05. Add "app builds and runs locally" to the PR checklist so a broken `main` is caught before merge. | Brean |
| N8 | Built features may not match the mockups | S2-UIX-03 (PR #67) makes price history read-only with no effective date and has no `unit` field. S2-DEV-07 (price history, PR #66) is already merged and describes "add, edit and delete price with effective date". | Compare PR #66 with the mockups and decide which is correct. Open questions are listed in the S2-UIX-03 handoff. Do this before S2-TST-02 so Jian tests the right behavior. | Eraño, Brean, Mark |
| N9 | Spreadsheet not updated for the team change | S2-UIX-03 has no name, S2-TST-01 shows Jhadenn, S2-TST-02 to 06 have no name. | Fill in the "Assigned to" column for all Sprint 2 Tester, DB Admin and UI/UX rows. | Eraño |
 
---
 
## 4. Checklist for the team
 
- [ ] Eraño: assign S2-TST-01 to 06 to Jian and fill the blank names in the spreadsheet (N1, N9)
- [ ] Jian: start S2-TST-01 (customer test cases) in `docs/Testing/` (N1)
- [ ] Mark: confirm action 3, finish S2-DBA-03 and fix any failing checks (N2, N4)
- [ ] Brean: fix the build error in `UserDashboard.jsx` (N7)
- [ ] Eraño, Brean, Mark: settle the price history and `unit` questions (N8)
- [ ] Eraño: record the demo result (action 1) and the teacher's answer (action 10)
- [ ] Eraño: rename `S1-DAB-02` and check the S1-TST-03 and S1-TST-04 links (action 7)
- [ ] Eraño: add `Closes #` to the PR template and create issues for open tasks (action 5)
- [ ] All: approve the updated Definition of Done (action 9)
 
