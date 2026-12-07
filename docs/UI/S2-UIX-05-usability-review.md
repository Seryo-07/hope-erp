# S2-UIX-05: Usability Review of Built Screens (Sprint 2)
 
## Task
- **Task ID:** S2-UIX-05
- **Reviewer:** Eraño A. Lomibao, UI/UX Designer
- **Reviewed:** Dec 7, 2026
- **Build reviewed:** `main` branch, run locally (client on Vite, server on `http://localhost:5000`)
 
## Review Overview
**Scope:** the Sprint 2 modules, Customers and Products, including the Price History dialog.
 
**Method:** Each screen was opened in the running app and checked against common usability heuristics: consistency, clear wording, feedback, error handling, readability, and agreement between related screens.
 
**Account used:** the demo Superadmin account (Jose Marie). Screens shown to users with limited rights were not reviewed.
 
**Severity:**
- **High:** blocks a task or shows wrong information.
- **Medium:** causes confusion or risk, with a workaround.
- **Low:** polish or consistency.
 
## Screens Reviewed
Screenshots are stored in `docs/UI/`.
 
### Customers List
![Customers List](Customers_List.png)
 
### Customers, Inactive filter
![Customers Filter Inactive](Customers_Filter_Inactive.png)
 
### Add New Customer
![Add New Customer](Add_New_Customer.png)
 
### Customer validation error
![Customer Validation Error](Customer_Validation_Error.png)
 
### Edit Customer
![Edit Customer](Edit_Customer.png)
 
### Deactivate Customer
![Deactivate Customer](Deactivate_Customer.png)
 
### Products List
![Products List](Products_List.png)
 
### Products, Inactive filter
![Products Filter Inactive](Products_Filter_Inactive.png)
 
### Add New Product
![Add New Product](Add_New_Product.png)
 
### Product validation error
![Product Validation Error](Product_Validation_Error.png)
 
### Edit Product
![Edit Product](Edit_Product.png)
 
### Product Price History
![Product Price History](Product_Price_History.png)
 
## What Works Well
- The Active, Inactive and All tabs show counts, so users can see how many records are in each group.
- Forms show field limits, such as "CUST NO (MAX 5)" and "CUSTOMER NAME (MAX 20)".
- The key field (Cust No, Product No) is read-only when editing.
- Deactivating asks for confirmation, and inactive records can be restored.
- The Product form shows an error message under each wrong field.
- The Price History dialog shows the current price at the top, then the history below it, with effective dates.
- Prices use the ₱ symbol in the Products module.
 
## Findings
| # | Screen | Finding | Severity | Suggested fix |
|---|---|---|---|---|
| 1 | Customers and Products lists | The Stamp column shows raw system text, such as "ADD system 2026-10-29 11:47 PM" and "DELETE authenticator 2026-12-04 02:12 AM". "Authenticator" is not a person, so it is unclear who made the change. | Medium | Show the action in plain words with the user's name, for example "Deactivated by Jose Marie, Dec 4, 2:12 AM". |
| 2 | Customers list | The wording changes for one action: the row button says "Delete", the dialog says "Deactivate", the status says "Inactive" and the stamp says "DELETE". | Medium | Use one word. "Deactivate" and "Restore" match what the system does. |
| 3 | Customers and Products, Inactive filter | Test records remain in the lists: TEST (TESTI), Ortigas Suite and Temporary Test Product (TDEL01). | Low | Remove test records before the Dec 10 demo. |
| 4 | Add New Customer | Cust No is prefilled with C0090 and looks editable, while the Edit form shows it greyed out. It is unclear whether the user can change it. | Low | Make it read-only with a hint "Assigned automatically", or confirm it is typed by hand. |
| 5 | Add New Customer, validation | Only one error appears, in a banner at the top ("Customer Name is required."). Address is also required, and no field is highlighted. The Product form shows inline errors instead. | Medium | Show an error under each field, as the Product form does. |
| 6 | Edit Customer | The subtitle reads "Update record details for C0001 (Jose Marie)". Jose Marie is the signed-in user, not the customer (Globus Medical, Inc). | Medium | Show the customer name, or remove the name in brackets. Confirm with Brean what it should show. |
| 7 | Deactivate Customer | The dialog names the customer only by code ("deactivate customer C0001?") and does not say the customer can be restored. The icon is a trash can. | Low | Show the customer name, add "You can restore this customer later", and use a different icon from permanent deletion. |
| 8 | Edit Product | For product AD0001 the Category shows "Electronics", but the list shows "General". Saving may change the category without the user noticing. | High | Make the form show the real category. If "General" is missing from the dropdown, add it. |
| 9 | Add New Product | The Product No is "P-011", but existing products use codes like AD0001 and AK0001. | Medium | Use one numbering format, or confirm with the team how product numbers are made. |
| 10 | Edit Product and Price History | Unit price can be edited in the Product form, and prices also change in Price History with an effective date. There are two places to change a price. | Medium | Show the price as read-only in the Product form, with a link to Price History. Decide with the team (open question in PR #66). |
| 11 | Product forms and Price History | The Product forms have no Unit field, but Price History shows "Unit: ea". | Medium | Add the Unit field to the forms (S2-DBA-03), or remove it from Price History. |
| 12 | Add New Product, validation | The placeholders "0.00" and "0" look like entered values, but the form reports them as errors ("Enter a valid non-negative price."). | Low | Leave the fields blank with a darker or different placeholder, or prefill real 0 values. |
| 13 | Edit Product | The price shows as "58" in the form and "₱58.00" in the list. | Low | Show the price with the same format in both places. |
| 14 | Products list | Every product shows Stock 0 and Category General, so the stock column and the category filter cannot be judged. | Low | Add varied demo data (S2-DBA-05) before the demo. |
| 15 | Price History | The current price row is not marked. Both rows have the status "Active", so it is unclear which price is in effect today. | Low | Add a "Current" badge to the row in effect today. |
| 16 | Price History | The stamp wording differs from the list ("CREATED system …" vs "ADD system …") and wraps onto two lines. | Low | Use the same stamp style as finding 1 and give the column more width. |
| 17 | Customers and Products lists | Edit, Delete and Price look the same, so Delete does not look different from safe actions. | Medium | Style Delete as a destructive action (red text or outline). |
| 18 | Products and Dashboard | Products use ₱ while the Dashboard revenue shows "$00.00". | Low | Use ₱ everywhere. |
| 19 | Add and Edit dialogs | The dialog buttons (Create, Save Changes) are a brighter blue than the indigo buttons on the page. Same issue as S1-UIX-05, finding 22. | Low | Use the standard indigo. |
| 20 | Both pages | Page titles read "Customer Management" and "Product Management", while the sidebar says "Customers" and "Products". | Low | Use the same names. |
 
**Totals:** 20 findings: 1 High, 8 Medium, 11 Low.
 
## Developer Handoff Notes
**Fix before the Dec 10 demo (High):**
- Finding 8: the Edit Product category mismatch.
 
**Quick wins (text and style only):** findings 2, 7, 12, 13, 16, 18, 19 and 20.
 
**Needs a team decision first:** findings 1, 4, 6, 9, 10 and 11.
 
**Data clean-up before the demo:** findings 3 and 14.
 
## Open Questions for the Team
1. Where should a product's price be changed: the Product form, Price History, or both (finding 10)?
2. Should the Product forms include the Unit field (finding 11)?
3. What format should product numbers have (finding 9)?
4. What should the name in the Edit Customer subtitle be (finding 6)?
5. Is "Deactivate" the agreed word for the action now called Delete (finding 2)?
 
## Limits of This Review
- Reviewed with the Superadmin account only, so the view for users without Add, Edit or Delete rights was not checked.
- Not captured: a search with no results, the message when a delete is blocked, the Add Price form, and the product delete confirmation.
- Human Resources, Sales and Reports are covered in S3-UIX-05 and later tasks.
 
## Submission
- **Document:** `docs/UI/S2-UIX-05-usability-review.md`
- **Screenshots:** `docs/UI/`
- **Branch:** `S2-UIX-05`
 
