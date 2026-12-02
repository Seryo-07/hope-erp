# S2-UIX-03: Hi-fi Mockups and Handoff Notes
 
## Task
 
Hi-fi mockups and developer handoff notes for the Customer, Product and Product Price History screens.
 
## Design Overview
 
Created high-fidelity mockups of the Customer Management, Product Management and Product Price History screens for the HOPE, Inc. ERP System, based on the wireframes in S2-UIX-01 and S2-UIX-02.
 
The designs apply the design system from S1-UIX-01 and follow the same visual style as the Sprint 1 hi-fi mockups (S1-UIX-04): dark navy sidebar, indigo primary actions, status badges and role badges. Each list screen is shown for the Superadmin, Admin and User roles so developers can see exactly which actions each role gets.
 
## Design Deliverables
 
### 1. Customer Management Screen
- Customer table: Cust No, Customer Name, Address, Pay Terms, Status, Stamp, Actions
- Active, Inactive and All filters with counts
- Customer search
- Add Customer, Edit and Delete actions
- Superadmin, Admin and User views
### 2. Add Customer Dialog
- Read-only, system-generated Customer No
- Customer Name field
- Address field
- Payment Terms dropdown
- Save Customer and Cancel buttons
### 3. Edit Customer Dialog
- Read-only Customer No
- Customer Name, Address and Payment Terms fields
- Audit Stamp (created or edited by, date and time)
- Save Changes and Cancel buttons
### 4. Product Management Screen
- Product table: Prod No, Product Name, Category, Unit Price, Stock, Status, Stamp, Actions
- Active, Inactive and All filters with counts
- Category filter and product search
- History, Edit and Delete actions
- Superadmin, Admin and User views (User sees View Price History only)
### 5. Add Product Dialog
- Read-only, system-generated Product No
- Category dropdown, Product Name, Unit Price (₱), Stock Quantity and Status
- Required field markers
- Save Product and Cancel buttons
### 6. Edit Product Dialog
- Read-only Product No
- Category, Product Name, Unit Price, Stock Quantity and Status
- Note that price updates are logged to Price History
- Save Changes and Cancel buttons
### 7. Product Price History Screen
- Selected product information and current unit price
- Date and Time, Previous Price, New Price, Price Change (increase and decrease indicators) and Updated By
- Filter, search and pagination
- Read-only audit log
- Back to Products navigation
### 8. Price History States
- Populated price history table
- Empty history state
## Developer Handoff Notes
 
### Global layout
| Element | Spec |
|---|---|
| Sidebar | Dark navy, 240px wide. Groups: WORKSPACE (Dashboard, Customers, Products, Human Resources, Sales, Reports) and ADMINISTRATION (User Management, System Settings). Active item highlighted in indigo. User name, role badge and Logout at the bottom. |
| Top bar | White, 64px high. Page name on the left, role badge on the right: ADMIN (purple), SUPERADMIN (amber), USER (green). |
| Content | Page title, toolbar row, then a white card with a 1px border and rounded corners. |
| Dialogs | Centered white card, about 576px wide, over a dimmed page. Title, one-line subtitle and close `×`. Footer buttons below the fields. |
| Buttons | Primary: solid indigo with white text. Secondary: white with a thin border. |
| Status badge | Green pill for Active, muted gray pill for Inactive. |
| Stamp | Small gray text: `CREATED system 2026-10-01 9:00 AM` or `EDITED user1 2026-10-13 1:01 PM`. |
 
Sidebar by role: Superadmin sees everything. Admin sees everything except System Settings. User sees Dashboard, Customers, Products, Sales and Reports only. Items follow the user's rights.
 
### Wording
- Customer: `Customer Management`, `+ Add Customer`, `Save Customer`, `Save Changes`, `Search customers...`
- Product: `Product Management`, `+ Add Product`, `Save Product`, `Search products...`, `All Categories`
- Price history: `Product Price History`, `Read-Only`, `All Changes`, `Search by user or date...`, `Back to Products`
- Empty state: `No price history recorded` with the text "No unit price changes have been recorded for [product] ([no.]). Entries are created automatically when the product's unit price is updated."
- Product with no price: `No current price` in muted italic, never `₱0.00`
### Fields and validation
| Screen | Field | Notes |
|---|---|---|
| Add Customer | Customer No | Read-only, auto-generated (`C-006`) |
| | Customer Name | Placeholder `e.g., Wayne Enterprises` |
| | Address | Multi-line, `Street address, city, and state` |
| | Payment Terms | Dropdown, default `Net 30`. Samples: Net 15, Net 30, Net 45, COD |
| Add Product | Product No. | Read-only, auto-generated (`P-007`) |
| | Category * | Dropdown, `Select category...` |
| | Product Name * | `e.g., Ergonomic Office Chair` |
| | Unit Price (₱) * | `0.00` |
| | Stock Quantity * | `0` |
| | Status | Dropdown, default `Active` |
 
Suggested validation messages: `Customer name is required.`, `Address is required.`, `Category is required.`, `Product name is required.`, `Unit price must be greater than 0.`, `Stock quantity must be 0 or greater.`
 
### Rights behavior
| Right | When the user does not have it |
|---|---|
| Add Customer | `+ Add Customer` hidden |
| Edit Customer | `Edit` hidden |
| Delete Customer | `Delete` hidden |
| Add Product | `+ Add Product` hidden |
| Edit Product | `Edit` hidden |
| Delete Product | `Delete` hidden |
| View Price History | `History` or `View Price History` hidden, route blocked |
 
Users without Add, Edit or Delete rights also do not see the Inactive and All filters. They see active records only. Hiding a button is never enough: the server must check the same right on every endpoint.
 
## Open Questions for the Team
 
These were found while preparing the handoff and should be settled with the Developer and DB Admin before building.
 
1. **Price history is read-only in this design.** Prices are logged automatically when Unit Price is edited. The task sheet describes S2-DEV-07 as "add, edit and delete price with effective date", and the mockups have no effective date field. Decide which version is correct and update the other.
2. **`unit` field.** The database has a `unit` constraint (S2-DBA-03), but the Product form and list have no Unit field. Confirm whether `unit` (pcs, box, kg) should be added.
3. **Customer User view.** `Delete` is shown greyed out with a lock icon. The agreed rule is to hide actions the user has no right to. Hide it, or document the lock style for every screen.
4. **Customer form** has no required markers or validation messages, unlike the Product form.
5. **Restore action** for inactive customers and products (S2-DEV-03, S2-DEV-06) is not shown yet.
6. **Product with no price** (`No current price`) is not shown in the Product list.
7. **Font.** The mockups use an Inter-style font. The running app loads Plus Jakarta Sans. Confirm which one the design system specifies.
8. **Right names** should be checked against `docs/Scrum/rights-catalogue.md`.
Confirm-delete, error and loading states are covered by S2-UIX-04.
 
## Design Reference
 
[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=0-1&t=Snnd5xLyTboqnQsH-1)
 
## Submission
 
S2-UIX-03 hi-fi mockups of the Customer Management, Product Management and Product Price History screens, with Superadmin, Admin and User views and developer handoff notes, prepared for team review and implementation.
 
