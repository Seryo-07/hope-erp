# S2-UIX-04: Empty, Error and Confirm-Delete States
 
## Task
 
Design the empty, error and confirm-delete states for the Customer, Product and Product Price History screens.
 
## Design Overview
 
Created the non-happy-path states for the Sprint 2 screens in the HOPE, Inc. ERP System, so every screen tells the user what happened and what to do next. The designs reuse the visual style from S2-UIX-03: dark navy sidebar, white cards, indigo primary buttons and pill badges. Destructive actions use the same danger red as the price-decrease pill on the Price History screen.
 
The same patterns are applied to Customers and Products. Build the Customer frames first and duplicate them for Products, changing only the wording.
 
## Design Deliverables
 
### 1. Empty States
- Customers: no records yet
- Customers: no results for a search or filter
- Customers: empty Inactive tab
- Products: no records yet
- Products: no results for a search or filter
- Products: empty Inactive tab
- Product Price History: no history recorded (already designed in S2-UIX-03)
 
### 2. Error States
- Customers and Products: the list could not be loaded
- Add and Edit dialogs: validation errors under each field
- Add and Edit dialogs: the save failed (message at the top of the dialog)
- Permission denied (the user lacks the right for an action)
- Product Price History: the history could not be loaded
 
### 3. Confirm-Delete States
- Delete Customer: confirmation dialog
- Delete Customer: blocked because active related records exist
- Delete Product: confirmation dialog
- Delete Product: blocked because active related records exist
- Restore (optional): lighter confirmation for Inactive records
 
### 4. Feedback Messages
- Success messages after save, delete and restore (toast)
 
## Developer Handoff Notes
 
### Empty states
Shown inside the table card in place of the table rows. Centered content: icon in a light gray circle, heading, one line of text, then an optional button.
 
| State | Heading | Text | Button |
|---|---|---|---|
| Customers, no records | `No customers yet` | `Customer records you add will appear here.` | `+ Add Customer` (only with the Add Customer right) |
| Customers, no records, user without the Add right | `No customers to show` | `There are no active customers yet.` | none |
| Customers, no search results | `No customers found` | `No customers match "[search text]". Try a different search or filter.` | `Clear search` (secondary) |
| Customers, Inactive tab empty | `No inactive customers` | `Deleted customers will appear here, where they can be restored.` | none |
| Products, no records | `No products yet` | `Product records you add will appear here.` | `+ Add Product` (only with the Add Product right) |
| Products, no search results | `No products found` | `No products match "[search text]". Try a different search or filter.` | `Clear search` |
| Products, Inactive tab empty | `No inactive products` | `Deleted products will appear here, where they can be restored.` | none |
| Price history | `No price history recorded` | As in S2-UIX-03 | `Back to Products` |
 
The toolbar (tabs, search, Add button) stays visible above the empty state. Tab counts show `(0)`.
 
### Error states
 
| State | Where | Design | Wording |
|---|---|---|---|
| List load failed | Table card replaces the rows | Warning icon, heading, text and a `Try again` button | Heading `Couldn't load customers` (or `products`). Text `Something went wrong while loading the list. Check your connection and try again.` |
| Validation errors | Under each invalid field in the dialog | Field border turns red, red helper text below, red `*` stays on required labels | `Customer name is required.` `Address is required.` `Category is required.` `Product name is required.` `Unit price must be greater than 0.` `Stock quantity must be 0 or greater.` |
| Save failed | Alert banner at the top of the dialog body, above the fields | Light red background, red border, warning icon, dismiss `×`. The user's input is kept. | `Couldn't save customer. Please try again.` (or `product`) |
| Permission denied | Alert banner above the table, or in the dialog | Same style as Save failed | `You don't have permission to do this.` |
| History load failed | Below the product summary card | Same as List load failed | `Couldn't load price history` / `Try again` |
 
Buttons stay enabled after an error so the user can retry. While saving, the primary button shows `Saving...` and is disabled to prevent double submits.
 
### Confirm-delete states
Dialog about 480px wide, centered over a dimmed page, same style as the Add and Edit dialogs.
 
| State | Title | Body | Buttons |
|---|---|---|---|
| Delete customer | `Delete customer?` | `C-001 · Acme Corporation will be moved to Inactive. You can restore it later.` | `Delete customer` (danger red, solid) and `Cancel` |
| Delete product | `Delete product?` | `P-001 · Ergonomic Office Chair will be moved to Inactive. Its price history is kept. You can restore it later.` | `Delete product` (danger red) and `Cancel` |
| Delete blocked (customer) | `Can't delete this customer` | `Acme Corporation still has active related records. Close or remove them first, then try again.` | `Close` only |
| Delete blocked (product) | `Can't delete this product` | `Ergonomic Office Chair still has active related records. Close or remove them first, then try again.` | `Close` only |
| Restore (optional) | `Restore customer?` | `C-001 · Acme Corporation will return to the Active list.` | `Restore customer` (primary indigo) and `Cancel` |
 
- Blocked dialogs use a warning icon, not a red button, because there is nothing to confirm.
- `Cancel` is focused by default in delete dialogs so a stray Enter key does not delete.
- Delete means soft delete. No record is physically removed.
 
### Feedback messages (toasts)
Small card at the top right, auto-dismisses after about 4 seconds, with a green check for success and a red icon for errors.
 
- `Customer saved.` · `Customer deleted.` · `Customer restored.`
- `Product saved.` · `Product deleted.` · `Product restored.`
 
### Rights behavior
- The `+ Add` button in an empty state follows the same right as the toolbar button. Without the right, it is hidden, not disabled.
- Delete and Restore actions follow the Delete rights. A user without them never sees these dialogs.
- Permission denied is a fallback. The server must still reject any action the user does not have the right for.
 
## Open Questions for the Team
 
1. **Blocked delete message.** The database checks for active child records (S2-DBA-04). Confirm which related records exist for a customer and a product (for example, sales orders), so the message can name them.
2. **Restore dialog.** Restore may not need a confirmation. Decide whether to build it or restore with one click and a toast.
3. **Error wording.** Confirm that Brean can show the server's message when it is more specific than the default text.
 
## Design Reference
 
[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=0-1&t=aaedYq2ZjajR2EOD-1)
 
## Submission
 
S2-UIX-04 empty, error and confirm-delete states for the Customer, Product and Product Price History screens, with wording and handoff notes, prepared for team review and implementation.
 
