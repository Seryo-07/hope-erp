# S1-UIX-05: Usability Review of Built Screens (Sprint 1)
 
## Task
- **Task ID:** S1-UIX-05
- **Reviewer:** Eraño A. Lomibao, UI/UX Designer
- **Reviewed:** Dec 6, 2026
- **Build reviewed:** `main` branch, run locally (client on Vite, server on `http://localhost:5000`)
 
## Review Overview
**Method:** Each Sprint 1 screen was opened in the running app and checked against common usability heuristics: consistency, clear wording, feedback, error handling, readability and contrast, and the right controls for each role.
 
**Accounts used:** the demo account Maria Clara (Admin) and the demo account Jose Marie (Superadmin). A normal User view could not be reviewed because registration failed (finding 1).
 
**Severity:**
- **High:** blocks a task or shows wrong information.
- **Medium:** causes confusion or risk, with a workaround.
- **Low:** polish or consistency.
 
## Screens Reviewed
Screenshots are stored in `docs/UI/`.
 
### Register
![Register](Register.png)
 
### Sign in
![Sign in](Sign_in.png)
 
### Reset password
![Reset password](reset_password.png)
 
### Main page (Dashboard), Superadmin
![Main page (Dashboard), Superadmin](SuperAdmin_MainPage.png)
 
### Main page (Dashboard), Admin
![Main page (Dashboard), Admin](Admin_MainPage.png)
 
### User Management, Superadmin
![User Management, Superadmin](SuperAdmin_UserManagement.png)
 
### User Management, Admin
![User Management, Admin](Admin_UserManagement.png)
 
### Rights dialog, Superadmin
![Rights dialog, Superadmin](SuperAdmin_RightsDialog.png)
 
### Rights dialog, Admin
![Rights dialog, Admin](Admin_RightsDialog.png)
 
## What Works Well
- The look is consistent across screens: dark navy sidebar, white cards, indigo buttons and pill badges.
- The Register screen tells users that new accounts need Administrator approval.
- The role badge (Superadmin or Admin) is visible in the header and the sidebar.
- The sidebar shows the same clear modules for both roles.
- The Rights dialog groups rights by module, with All and None shortcuts.
 
## Findings
| # | Screen | Finding | Severity | Suggested fix |
|---|---|---|---|---|
| 1 | Register | "Create account" fails with the message "Error sending confirmation email", so a new user cannot register. Observed during testing. | High | Fix the email sending setup (owner: Mark). Show a clearer message: "We couldn't send the confirmation email. Please try again later." |
| 2 | Register | Password has a show/hide icon but Confirm Password does not. | Low | Add the same icon to Confirm Password. |
| 3 | Sign in | The demo accounts box uses yellow text on a pale background, which is hard to read, and it says any password works. | Medium | Raise the contrast now. Remove the box before the final release. |
| 4 | Sign in | The password field placeholder says "Create a password". | Low | Change it to "Enter your password". |
| 5 | Sign in | The button reads "Sign in Google". | Low | Change it to "Sign in with Google". |
| 6 | Sign in, Reset password | Capitalisation is inconsistent: "Remember Me", "Forgot Password?" and "Send reset Link", while other text uses sentence case ("Forgot your password?"). | Low | Use sentence case everywhere. |
| 7 | Reset password | The green banner "Password reset link sent to your email" appears for any email, including unregistered ones. The explanation is only in small grey text. | Low | Use "If an account exists for this email, we've sent a reset link." |
| 8 | Dashboard | Total Customers shows 0 but says "+24 this month". Products shows 0 but says "5 new this month". | High | Connect the cards to real data or remove the trend text. |
| 9 | Dashboard | Revenue shows "$00.00". | Low | Show "$0.00". |
| 10 | Dashboard | "0% vs last week" appears in green, which reads as good news when nothing changed. | Low | Use a neutral grey for 0%. |
| 11 | Dashboard | The button says "Logout" while the app uses "Sign in". | Low | Change it to "Sign out". |
| 12 | Dashboard | Quick Action names differ from the sidebar: "Manage Product" vs "Products", "Report" vs "Reports", "Sales Pipeline" vs "Sales". | Low | Use the same names as the sidebar. |
| 13 | User Management | Names and roles do not match the Sign in page. admin@hope.com is listed as SUPERADMIN and superadmin@hope.com as ADMIN, the reverse of the hint on Sign in. Jose Marie is listed as USER but signed in with a SUPERADMIN badge. | High | Confirm the correct roles with the team and fix the demo data. |
| 14 | User Management | The subtitle "Superadmin: manage all accounts, assign Admin role…" is also shown to Admin. | Low | Show a subtitle that fits the signed-in role. |
| 15 | User Management | Superadmin can BLOCK another Superadmin (Juan Dela Cruz) but has no BLOCK for the Admin (Maria Clara). The actions are not consistent. | Medium | Decide the rule with the team and apply it to every row. |
| 16 | User Management | All actions look the same, so BLOCK and DISAPPROVE look as safe as EDIT. | Medium | Style destructive actions differently and add a confirmation step. |
| 17 | User Management | The button order differs between rows: BLOCK, EDIT, RIGHTS on one row and APPROVE, DISAPPROVE, RIGHTS, EDIT on another. | Low | Use one fixed order. |
| 18 | User Management (Admin) | Rows with no allowed actions show a line of dashes with no explanation. | Low | Show "No actions available" or a tooltip. |
| 19 | Rights dialog | The list is long and needs scrolling, with no search. Save Rights is always active and nothing shows that a change was made. | Medium | Add a changed-count or disable Save until something changes. |
| 20 | Rights dialog | Each module has a checkbox plus All and None buttons, which duplicate each other. | Low | Keep one of them. |
| 21 | Rights dialog | The right names are in pale grey and look disabled. | Medium | Use a darker text colour that meets contrast guidelines. |
| 22 | Rights dialog | The Save Rights button is a brighter blue than the indigo buttons used elsewhere. | Low | Use the standard indigo button. |
 
**Totals:** 22 findings: 3 High, 5 Medium, 14 Low.
 
## Developer Handoff Notes
**Fix before the Dec 10 demo (High):**
- Finding 1: registration email error.
- Finding 8: dashboard card numbers that contradict their trend text.
- Finding 13: role and name mismatch.
 
**Quick wins (text and style only):** findings 4, 5, 6, 9, 10, 11, 12, 14 and 22.
 
**Needs a team decision first:** findings 3, 15, 16 and 19.
 
## Open Questions for the Team
1. Which roles are correct for the demo accounts (finding 13)?
2. Can a Superadmin block another Superadmin or an Admin (finding 15)?
3. Are the dashboard cards meant to be connected to the database yet (finding 8)?
4. Will the demo accounts box stay for the presentation (finding 3)?
 
## Limits of This Review
- The normal User view was not reviewed because registration failed.
- Only the screens built in Sprint 1 were reviewed. Customers, Products, Human Resources, Sales and Reports are covered in S2-UIX-05 and S3-UIX-05.
 
## Submission
- **Document:** `docs/UI/S1-UIX-05-usability-review.md`
- **Screenshots:** `docs/UI/`
- **Branch:** `S1-UIX-05`
 
