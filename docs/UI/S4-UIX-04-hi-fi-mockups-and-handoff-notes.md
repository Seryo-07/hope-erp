# S4-UIX-04: Hi-Fi Mockups and Handoff Notes

## Task

Hi-fi mockups and handoff notes for the Sprint 4 Sales, Payment, Balance, Reports and Audit Viewer screens.

## Design Overview

Created the high-fidelity mockups for the Sprint 4 screens, based on the wireframes in S4-UIX-01, S4-UIX-02 and S4-UIX-03.

The visual style follows the existing HOPE, Inc. ERP design system used in the previous sprint mockups. It maintains the dark navy sidebar, white cards, indigo primary buttons, pill badges and Plus Jakarta Sans font.

The mockups reuse the existing application layout, colors, typography, buttons, tables, forms and dialogs. No new visual theme is introduced, allowing developers to follow the established Customer, Product and Human Resources styles.

## Design Deliverables

### 1. Sales Entry and Line Items

Based on S4-UIX-01.

- Sales List with search, table and New Sale action
- New Sale dialog
- Sale Details screen
- Add and Edit Line Item dialogs
- Delete Line Item confirmation dialog
- Automatic transaction number display
- Unit price lookup and automatic line total calculation

### 2. Payments and Balances

Based on S4-UIX-02.

- Sales List and related payment screens
- New Sale and Edit Sale dialogs
- Sale Details screen
- Add and Edit Line Item dialogs
- Delete Line Item confirmation dialog
- Record Payment dialog
- Edit Payment dialog
- Delete Payment confirmation dialog
- Customer Balances screens

### 3. Reports

Based on S4-UIX-03.

- Reports landing screen
- Product Master List report
- Active Employees report
- All Employees report
- Employee Job History report
- Top Customers report
- Top Products report
- Top Sales report
- Date Range and Top N filters for the three Top reports
- Print and Save as PDF actions

### 4. Audit Log Viewer

Based on S4-UIX-03.

- Separate Audit Log Viewer screen
- Audit log records table
- Search and available filter controls
- Clear filters action
- Empty and no-results states
- Superadmin-only access

### 5. States

- Empty, loading, validation, error and confirmation states where applicable
- Consistent dialog layouts and button behavior
- Permission-based visibility of actions
- Print and Save as PDF interface states
- Consistent table, filter and form styling across all Sprint 4 screens

## Developer Handoff Notes

### Sidebar and Layout

The sidebar keeps the existing HOPE, Inc. ERP navigation and visual structure.

- Use the same dark navy sidebar.
- Keep the existing Workspace and Administration sections.
- Highlight the active module based on the current screen.
- Maintain the white top bar with the page title and SUPERADMIN badge.
- Use the same light gray page background and white content cards.

### Screen Summary

| Module       | Screens                            | Main actions                   |
| ------------ | ---------------------------------- | ------------------------------ |
| Sales        | Sales List, New Sale, Sale Details | Search, New Sale, View Details |
| Line Items   | Add, Edit and Delete Line Items    | Add, Edit, Delete              |
| Payments     | Record, Edit and Delete Payment    | Record Payment, Edit, Delete   |
| Balances     | Customer Balances                  | View and filter balances       |
| Reports      | Seven report screens               | Filter, Print, Save as PDF     |
| Audit Viewer | Audit Log Viewer                   | Search, Filter, Clear Filters  |

### Shared Rules

- Reuse existing colors, typography, buttons, inputs, tables and dialog styles.
- Primary actions use deep indigo buttons.
- Destructive actions use danger red buttons.
- Secondary actions use white buttons with gray borders.
- Maintain consistent spacing, card padding and dialog sizing.
- Tables use uppercase gray-blue column headings and thin row dividers.
- Use the same pill badge styling established in previous sprint mockups.
- Maintain consistent loading, empty, error and confirmation states.
- Follow the existing permission rules and avoid displaying actions that the current user cannot access.

### Sales and Line Item Behavior

- Transaction numbers are automatically generated.
- Unit price is populated using the applicable product price as of the sales date.
- Unit price is read-only in the line item form.
- Line total is automatically calculated using Quantity × Unit Price.
- Sale totals update when line items are added, edited or deleted.

### Payment and Balance Behavior

- Follow the payment and balance wireframes from S4-UIX-02.
- Keep payment recording and editing separate from sales entry.
- Display customer balance information using the existing balance design.
- Follow the existing payment and balance data rules.

### Reports and Audit Viewer Behavior

- All seven reports have their own report screens.
- Top Customers, Top Products and Top Sales include Date Range and Top N filters.
- Every report includes Print and Save as PDF actions.
- The Audit Log Viewer is accessible only to the Superadmin.
- Use the existing report and audit log fields rather than introducing unsupported fields.

### Responsive Behavior

- Desktop first (1440px frames).
- Tables scroll horizontally on narrow screens.
- Dialogs become full width below 600px.
- Keep forms and filters readable on smaller screens.

## Open Questions for the Team

1. **Sales transaction number:** Confirm the final transaction number format.
2. **Product pricing:** Confirm the exact price history lookup rule when multiple price records exist.
3. **Payment fields:** Confirm the final payment fields and validation rules with the Developer and DB Admin.
4. **Balance display:** Confirm the final balance calculation and displayed columns.
5. **Report columns:** Confirm the exact columns for each of the seven reports.
6. **Audit log filters:** Confirm the available audit log fields and filter options.
7. **Report permissions:** Confirm the exact per-report access rights and which roles can access each report.

## Frame Checklist

The section `S4-UIX-04: Hi-Fi Mockups and Handoff Notes` in the HOPE, Inc. ERP Figma file holds these frames:

- [x] Sales List and New Sale
- [x] Sale Details
- [x] Add Line Item
- [x] Edit Line Item
- [x] Delete Line Item
- [x] Payment screens: Record, Edit and Delete Payment
- [x] Customer Balances screens
- [x] Reports landing screen
- [x] Product Master List report
- [x] Active Employees report
- [x] All Employees report
- [x] Employee Job History report
- [x] Top Customers report with filters
- [x] Top Products report with filters
- [x] Top Sales report with filters
- [x] Audit Log Viewer
- [x] Empty, loading, error and confirmation states where applicable
- [x] Frames named with the screen and state so developers can find them easily (for example, `Sales List - Empty State`)

## Design Reference

[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=0-1&t=Hh1TphM5A9UHGcAY-1)

**Sprint 4 Wireframe References:**

- S4-UIX-01: Sales Entry and Line Items
- S4-UIX-02: Payment and Balance Screens
- S4-UIX-03: Reports and Audit Viewer

## Submission

S4-UIX-04 high-fidelity mockups and developer handoff notes for the Sprint 4 Sales, Payment, Balance, Reports and Audit Viewer screens, prepared for team review and implementation.
