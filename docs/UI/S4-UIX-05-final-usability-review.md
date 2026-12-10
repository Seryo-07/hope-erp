# S4-UIX-05: Final UI Consistency and Usability Pass (Sprint 4)
 
## Task
- **Task ID:** S4-UIX-05
- **Reviewer:** Eraño A. Lomibao, UI/UX Designer
- **Reviewed:** Dec 10, 2026
- **Build reviewed:** `main` branch, run locally (client on `http://localhost:5173`, server on `http://localhost:5000`)
 
## Review Overview
**Scope:** the Sprint 4 screens: Sales (list, New Sale, Sale Details with line items and payments, Inactive tab) and Reports (Product Master List, Active Employees, All Employees, Employee Job History, Top Customers, Top Products, Top Sales, Balance View, Print and Save as PDF). It also includes a consistency check across the Customers, HR, Sales and Reports modules, using the findings from S1-UIX-05, S2-UIX-05 and S3-UIX-05.
 
**Method:** Each screen was opened in the running app and checked against common usability heuristics: consistency, clear wording, feedback, error handling, readability, and agreement with the Sprint 4 designs (S4-UIX-01 to 04).
 
**Accounts used:** the demo Superadmin account (Jose Marie) for Sales and Reports, and one registered User account for the Customers screen.
 
**Severity:**
- **High:** blocks a task or shows wrong information.
- **Medium:** causes confusion or risk, with a workaround.
- **Low:** polish or consistency.
 
## Screens Reviewed
Screenshots are stored in `docs/UI/UI_Screenshots/`.
 
### Sales, Active filter
![Sales Active](UI_Screenshots/Sales_Active.png)
 
### Sales, Inactive filter
![Sales Inactive](UI_Screenshots/Sales_Inactive.png)
 
### New Sale Transaction
![New Sale Transaction](UI_Screenshots/New_Sale_Transaction.png)
 
### Sale Details, line items and payments
![Sale Detail](UI_Screenshots/Sales_Detail.png)
 
### Add line item, error
![Sales Add Item Validation Error](UI_Screenshots/Sales_AddItem_ValidationError.png)
 
### Add line item, success
![Sales Payments Add Item Successful](UI_Screenshots/SalesPayments_AddItem_Successful.png)
 
### Report: Product Master List
![Reports Product Master List](UI_Screenshots/Reports_Product-Masterlist.png)
 
### Report: Active Employees
![Reports Active Employees](UI_Screenshots/Reports_ActiveEmployees.png)
 
### Report: All Employees
![Reports All Employees](UI_Screenshots/Reports_AllEmployees.png)
 
### Report: Employee Job History
![Reports Employee Job History](UI_Screenshots/Reports_EmployeeJobHistory.png)
 
### Report: Top Customers
![Reports Top Customers](UI_Screenshots/Reports_TopCustomers.png)
 
### Report: Top Products
![Reports Top Products](UI_Screenshots/Reports_TopProducts.png)
 
### Report: Top Sales
![Reports Top Sales](UI_Screenshots/Reports_TopSales.png)
 
### Balance View, Per Transaction
![Reports Balance View Per Transaction](UI_Screenshots/Reports_BalanceView_PerTransaction.png)
 
### Balance View, Per Customer
![Reports Balance View Per Customer](UI_Screenshots/Reports_BalanceView_PerCustomer.png)
 
### Print
![Reports Print](UI_Screenshots/Reports_Print.png)
 
### Save as PDF
![Reports Save As PDF](UI_Screenshots/Reports_SaveAsPDF.png)
 
### Edit Customer, User account
![Edit Customer User View](UI_Screenshots/Edit_Customer_User_View.png)
 
## What Works Well
- The Sales list follows the same pattern as Customers: Active, Inactive and All tabs with counts, a search box, an Add button, and Details, Edit and Delete on each row.
- The Inactive tab shows a red Inactive badge, the delete stamp and a Restore button, the same as the other modules.
- Sale Details keeps everything for one sale in a single dialog: a summary line with the date, customer and employee, the line items, the total, and the payments.
- Choosing a product fills in the unit price and line total at once ($58.00 and $650.00 in the screenshots).
- The balance in Payments is colour-coded: orange for an amount still due ($450.00), green when settled ($0.00).
- The duplicate product error tells the user what to do: "Product AD0001 already exists in TST12. Edit its quantity instead." Success and error messages appear in the same place.
- The OR number is generated and greyed out, with "(Auto)" in the label.
- The Reports page has all eight reports in one row of tabs. Each report has its own search box and the same Print and Save as PDF buttons in the same place.
- The report titles explain their scope, such as "Active Employees (Not Separated)" and "All Employees (Including Separated)".
- The Top reports have From, To and Show (Top 10) filters. Balance View adds a Per Transaction and Per Customer switch, a Status filter and a date range, with status badges.
- The figures agree between reports. For example, B&G Foods shows 15,412.87 in Top Customers and the same total billed in Balance View, Per Customer.
 
## Findings
| # | Screen | Finding | Severity | Suggested fix |
|---|---|---|---|---|
| 1 | Balance View (both views) | The three cards do not add up. Total Billed is 689,643.47 and Total Paid is 709,040.58, which is 19,397.11 more than billed, yet Outstanding Balance shows 25,058.89. This is not Billed minus Paid. Some sales are probably overpaid, but the cards do not say so. | High | Check the figures with the DB Admin. Show overpaid amounts as a separate figure or add a short note under each card explaining how it is calculated. |
| 2 | Print (Product Master List) | The page address printed in the footer begins with `localhost:5173/#access_token=` followed by a long value. Anyone holding the printout or PDF can read the login token. | High | Remove the token from the address after login. Make sure the report print layout does not depend on the browser header and footer. |
| 3 | Print and Save as PDF | The two buttons give different results. Print shows 4 pages with the header "HOPE ERP - Enterprise Intelligence" and the on-screen table. Save as PDF shows 3 pages with the title, "HOPE, Inc. ERP" and the date and time, in a pop-up window that reads about:blank. | Medium | Use one print layout for both buttons, with the same header, product name and date. |
| 4 | Sale Details, Payments | Each payment row has only Delete. S4-UIX-02 designed an Edit Payment dialog. | Medium | Confirm whether Edit Payment is out of scope. If it is, update the design. If not, add the Edit button. |
| 5 | Sales list, Payments, Customers | The Stamp shows "ADD authenticator 2026-12-10 11:57 AM" and "RESTORE authenticator 2026-12-09 08:55 PM". "authenticator" is not the name of the person who did the action, and the action word is raw system text. Same as S2-UIX-05, finding 1, and S3-UIX-05, finding 6. | Medium | Show the action in plain words with the user's name, for example "Added by Jose Marie, Dec 10, 11:57 AM". |
| 6 | Edit Customer (User account) | The subtitle reads "Update record details for C0001 (Jade Jenner)", but the customer is Globus Medical, Inc. "Jade Jenner" is a placeholder name. In `App.jsx`, `Customers.jsx` and `Products.jsx`, any login without "admin" in the email is treated as a User and shown and stamped as Jade Jenner, so audit stamps cannot tell users apart. | Medium | Show the customer's name in the subtitle. Use the real name of the logged-in account for the display and the stamp. |
| 7 | Sales, Reports, HR | Money is shown three ways: "$" in Sales, Sale Details and Payments, no symbol in Reports and Balance View, and "₱" for salaries in HR (S3-UIX-05, finding 14). | Medium | Agree on one currency symbol and use it on every screen and report. |
| 8 | New Sale Transaction | Transaction numbers follow three patterns: "TR000124" for the original sales, "TST12" for test sales, and "T-12002" for new sales. The Transaction No field also looks editable, while OR No. is greyed out and labelled "(Auto)". | Medium | Agree on one format. If the number is automatic, grey out the field and add "(Auto)" to the label. |
| 9 | Sales list, Sale Details | Delete looks the same as Edit in the Sales list and line items, but it is red in the Payments list. Same as S2-UIX-05, finding 17. | Medium | Style Delete the same way everywhere, as a destructive action. |
| 10 | Report: Employee Job History | The table shows only EMP NO., Job Code and Department codes (for example "00065", "ACCT", "ACT"), so a reader cannot tell who the employee is or what the codes mean. | Medium | Add the employee name and show the job and department names next to the codes. |
| 11 | Sales, Reports | The date pickers show "mm/dd/yyyy" and the new sale date shows "12/10/2026", while the tables show "2026-12-09". Same as S3-UIX-05, finding 8. | Low | Show dates in one format everywhere. |
| 12 | Sales, Top Sales | The same person is called "Employee" in Sales and Sale Details and "Salesperson" in Top Sales. The button says "+ Add Sale", the dialog says "New Sale Transaction" and its button says "Create Sale". | Low | Use one name for the person and one for the action. |
| 13 | Customers, Sales | The page names follow different patterns: Customers has "Customers" in the top bar and "Customer Management" as the heading, while Sales has "Sales Management" in the top bar and "Sales" as the heading. | Low | Use the same pattern on every page. |
| 14 | Edit Customer, New Sale, Sale Details | The dialogs look different. Edit Customer has capital labels with limits ("CUST NO (MAX 5)"), required stars and an X button. New Sale has plain labels, no required marks and no X. Sale Details has a "Close" text button. | Low | Use one dialog style, with the same labels, required marks and close control. |
| 15 | Edit Customer, Sales | "Save Changes" is bright blue, while Add Sale, Create Sale, Add Item, Record Payment and Save as PDF are dark indigo. Same as S1-UIX-05, finding 22, and S3-UIX-05, finding 18. | Low | Use the standard indigo for all primary buttons. |
| 16 | Balance View (Per Transaction), Top Products, Top Sales | When captured, these screens showed only "Loading balance view...", "Loading top products..." or "Loading top sales..." in an empty table. There is no spinner, and in Balance View the cards were already filled while the table was empty. | Low | Add a spinner and confirm that all three load their rows. |
| 17 | Reports | The row of tabs moves between reports. Active Employees has a subtitle that pushes the tabs down, and Employee Job History has an extra drop-down in the heading. | Low | Show a subtitle on every report, or on none, and keep the tabs in one place. |
| 18 | Reports | Column names differ: "EMP NO." in Employee Job History and "EMP NO" in Active and All Employees. | Low | Use one spelling. |
| 19 | Sale Details | The success message "Added PS0008 (1)." is short and cryptic. | Low | Write "Added Laptop Stand (1) to TST12." |
| 20 | Sales, Reports | Test sales and shortened seed names remain: TST12, TST1000 ($0.00) and TST12000 (Inactive) in Sales, and "University HSchool", "Brooklyn Latin Sch", "Dell UltrShrp U2412M" and "Apple Dsplay MC914" in the reports. | Low | Remove the test records and correct the names before the demo. |
 
**Totals:** 20 findings: 2 High, 8 Medium, 10 Low.
 
## Consistency Check Across Modules
| Check | Result | Findings |
|---|---|---|
| Active, Inactive and All tabs with counts | Consistent in Customers, HR and Sales | none |
| Restore on the Inactive tab | Consistent in Customers, HR and Sales | none |
| Audit stamp | Raw system text in every module | 5, 6 |
| Money format | Three formats | 7 |
| Date format | Pickers and tables differ | 11 |
| Page names | Two patterns | 13 |
| Dialog layout and close control | Three styles | 14 |
| Primary button colour | Mostly indigo, one blue | 15 |
| Delete button style | Three looks | 9 |
 
## Developer Handoff Notes
**Check before the Dec 10 demo (High and risk):**
- Finding 1: confirm the Balance View figures and explain the cards.
- Finding 2: remove the token from the address bar and the printout.
- Finding 16: confirm that Top Products, Top Sales and Balance View (Per Transaction) load their rows.
- Finding 6: the name shown for User accounts.
 
**Quick wins (text and style only):** findings 11, 12, 13, 14, 15, 17, 18 and 19.
 
**Needs a team decision first:** findings 3, 4, 7, 8 and 10.
 
**Data clean-up before the demo:** finding 20.
 
## Open Questions for the Team
1. What should Total Paid, Total Billed and Outstanding Balance include, and how should overpaid sales appear (finding 1)?
2. Is Edit Payment part of the final scope (finding 4)?
3. Which currency symbol does HOPE, Inc. use (finding 7)?
4. What is the transaction number format, and is it generated (finding 8)?
5. Should the Employee Job History report show names (finding 10)?
 
## Limits of This Review
- Sales and Reports were reviewed with the Superadmin account. The User account was reviewed only on the Customers screen, and whether its Edit button follows the rights given to the user was not checked.
- Not captured: the delete confirmations for sales, line items and payments, the Edit Sale and Edit Line Item dialogs, the New Sale validation error, the overpayment error, the Restore confirmation, Audit Logs, User Management and the Dashboard.
- Top Products, Top Sales and Balance View (Per Transaction) were captured while loading, so their data was not reviewed.
- The "Information Tich" department name from S3-UIX-05 was not re-checked.
- Products and HR were last reviewed in S2-UIX-05 and S3-UIX-05.
 
## Submission
- **Document:** `docs/UI/S4-UIX-05-final-usability-review.md`
- **Screenshots:** `docs/UI/UI_Screenshots/`
- **Branch:** `S4-UIX-05`
 
