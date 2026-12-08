# S4-UIX-02: Payment and Balance Screens
 
## Task
 
Wireframes: payment and balance screens.
 
## Design Overview
 
Designed the payment and balance screens for the Sales module of the HOPE, Inc. ERP System. A payment is recorded against one sales transaction, and the balance is the sale total minus the payments recorded. The design follows the style used in previous sprints: Plus Jakarta Sans, a dark navy sidebar, white cards, indigo primary buttons, pill status badges, and the same table, form and dialog patterns.
 
The Payments section sits on the Sale Details screen under the line items. It shows a summary of the sale total, total paid and balance, then a table of payments, with a Record Payment dialog. A Balances screen lists every transaction with its total, amount paid, balance and payment status, and a second view groups the same figures by customer.
 
## Design Deliverables
 
### 1. Payments Section on Sale Details
 
- Summary cards: Sale Total, Total Paid, Balance
- Payment status badge: Unpaid, Partially paid, Paid
- `+ Record Payment` button, hidden or disabled when the balance is zero
- Table columns: Payment Date, Amount, Stamp, Actions
- Edit and Delete actions on each payment
- Empty state when no payment has been recorded: "No payments yet"
 
### 2. Record Payment Dialog
 
- Transaction No. (read-only)
- Customer (read-only)
- Current balance (read-only)
- Payment Date
- Amount
- Record Payment and Cancel buttons
- Balance after this payment, shown as the user types the amount
 
### 3. Edit Payment Dialog
 
- Same fields as Record Payment, with the existing values
- Save Changes and Cancel buttons
 
### 4. Delete Payment Dialog
 
- Confirmation message that names the payment date and amount
- Red Delete button and Cancel button
- The balance and status update after deletion
 
### 5. Balance per Transaction
 
- Page title: Balances, with a tab or switch for By Transaction and By Customer
- Search by transaction number or customer
- Status filter: All, Unpaid, Partially paid, Paid
- Table columns: Transaction No., Sales Date, Customer, Sale Total, Total Paid, Balance, Status
- Clicking a row opens its Sale Details
- Totals row below the table
 
### 6. Balance per Customer
 
- Table columns: Customer, Number of Sales, Total Sales, Total Paid, Balance
- Customers with an outstanding balance are shown first
- Expanding a customer shows its transactions with the same columns as the transaction view
- Totals row below the table
 
### 7. Interface States
 
- Loading state for the summary cards and both tables
- Empty state when there are no sales to show
- Empty state when search or filter returns nothing
- Validation errors under the fields: amount required, amount must be greater than zero, amount cannot be more than the balance, payment date required
- Error message when saving fails
- Restricted state when the user does not have the right to see payments or balances
 
## Developer Handoff Notes
 
- Reuse the existing sidebar, top bar, tables, buttons, forms and dialogs from earlier sprints.
- Balance = sale total minus the sum of its active payments. Calculate it on the server and show the same value in every place.
- Payments are soft deleted like other records. Deleted payments do not count in the balance.
- Show the balance after the payment in the dialog before the user saves.
- Reject an amount of zero, a negative amount and an amount over the balance, with the message under the Amount field.
- Show money with the ₱ symbol and two decimals, and dates as YYYY-MM-DD, as on the other screens.
- Status colours: Unpaid red, Partially paid amber, Paid green, using the existing pill badge style.
- Balance screens and the Payments section follow the per-action rights from the rights catalogue. A user without the right sees the restricted state, not an empty table.
- Show the user's name and action in plain words in the Stamp column, for example "Added by Jose Marie, Dec 8, 2:12 PM".
 
## Open Questions for the Team
 
1. **Payment fields.** Does a payment need more than a date and an amount, such as a payment method or a reference number?
2. **Overpayment.** Is an amount over the balance rejected, as designed, or allowed as a credit?
3. **Editing and deleting payments.** Can a payment be edited or deleted after it is recorded, and by whom?
4. **Sales that are deleted.** Do deleted sales appear on the Balances screens?
5. **Customer view.** Should the By Customer view be a separate page or a tab on the same page?
 
## Design Reference
 
[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=0-1&t=Hh1TphM5A9UHGcAY-1)
 
## Submission
 
S4-UIX-02 Payment and balance wireframes with the Payments section on Sale Details, Record, Edit and Delete Payment dialogs, Balance per Transaction, Balance per Customer, and interface states, prepared for team review and implementation.
 
