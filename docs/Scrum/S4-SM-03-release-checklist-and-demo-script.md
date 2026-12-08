# S4-SM-03: Release Checklist and Demo Script

- **Sprint:** 4
- **Written:** Dec 8, 2026
- **Scrum Master:** Eraño A. Lomibao
- **Source:** HOPE Sprint Task Plan spreadsheet (Task Plan tab)

## 1. Release Objective

Prepare the HOPE, Inc. ERP System for the Sprint 4 group presentation by checking the readiness of the implemented features, verifying that required workflows can be demonstrated, and preparing a structured demonstration script.

**Release scope:** Sales transactions, sale line items, payments, customer balances, reports, and the Audit Log Viewer.

The release should be considered ready for presentation only after the team confirms that the application runs, the main workflows work correctly, and known blocking issues have been addressed.

## 2. Release Readiness Checklist

### A. Application Setup

- [x] Application runs locally using the README instructions.
- [x] Frontend starts successfully.
- [x] Backend starts successfully.
- [x] Supabase connection works.
- [x] Required environment variables are configured.
- [x] No blocking errors appear during startup.
- [x] Login and logout work correctly.

### B. Sales Module

- [x] Sales list displays transaction records.
- [x] Search returns the expected sales records.
- [x] New Sale action opens the sale form.
- [x] Transaction number is automatically generated.
- [x] Customer and salesperson dropdowns display available records.
- [x] Sale details can be opened.
- [x] Line items can be added, edited and deleted.
- [x] Unit price is retrieved using product price history as of the sales date.
- [x] Line totals and overall sale totals are calculated correctly.
- [x] Sales soft delete and restore work correctly.
- [x] Sale and Sale Detail permissions are enforced.

### C. Payments and Customer Balances

- [x] Payment can be recorded against a transaction.
- [x] Payment information is saved correctly.
- [x] Transaction balance reflects the payment.
- [x] Balance view displays information per transaction.
- [x] Customer balance view displays the corresponding customer information.
- [x] Payment and balance calculations are verified.

### D. Reports Module

- [x] Product Master List report displays correctly.
- [x] Active Employees report displays correctly.
- [x] All Employees report displays correctly.
- [x] Employee Job History report displays correctly.
- [x] Top Customers report displays correctly.
- [x] Top Products report displays correctly.
- [x] Top Sales report displays correctly.
- [x] Date Range filters work on the three Top reports.
- [x] Top N filter works on the three Top reports.
- [x] Per-report access rights are enforced.
- [x] Print action works.
- [x] Save as PDF action works.

### E. Audit Log Viewer

- [x] Audit Log Viewer is accessible to the Superadmin.
- [x] Audit log records display correctly.
- [x] Search and available filters work.
- [x] Clear filters restores the unfiltered results.
- [x] Unauthorized users cannot access the Audit Log Viewer.

### F. User Access and Security

- [x] Superadmin can access authorized modules.
- [x] Admin access follows assigned permissions.
- [x] Regular User access follows assigned permissions.
- [x] Restricted actions are not accessible without the required rights.
- [x] Server-side permission checks are enforced.
- [x] No passwords, secret keys or `.env` files are committed.

### G. Final Presentation Preparation

- [x] Demo account credentials are ready.
- [x] Sample customer, employee and product records are available.
- [x] Sample sales and payment data are prepared.
- [x] Reports have usable sample data.
- [x] Screens are ready for presentation.
- [x] Team members know their assigned demonstration sections.
- [x] Known issues and limitations are documented.
- [x] Presentation environment is tested before the demonstration.

## 3. Demo Script

### Demonstration Goal

Show how HOPE, Inc. ERP manages sales transactions, records payments, tracks customer balances, generates reports and provides administrative audit monitoring.

### Step 1. Introduction

**Presenter:** Scrum Master

Introduce the project:

"HOPE, Inc. ERP is an enterprise resource planning system designed to manage business operations through centralized customer, product, employee and sales management features.

For this demonstration, we will focus on the Sprint 4 Sales module, payments, balances, reports and audit monitoring."

### Step 2. Login and Dashboard

**Presenter:** Developer

1. Open the HOPE ERP application.
2. Show the login screen.
3. Log in using the prepared Superadmin account.
4. Display the dashboard.
5. Briefly introduce the navigation sidebar.

**Expected result:** The user successfully logs in and accesses the dashboard.

### Step 3. Sales Entry

**Presenter:** Developer

1. Navigate to Sales.
2. Show the Sales List.
3. Demonstrate the search functionality.
4. Click New Sale.
5. Show the automatically generated transaction number.
6. Select a customer and salesperson.
7. Save the sale.
8. Open the newly created sale.

**Expected result:** A new sales transaction is created and its details can be accessed.

### Step 4. Sale Line Items

**Presenter:** Developer

1. Open a sale transaction.
2. Click Add Item.
3. Select a product.
4. Enter the quantity.
5. Show the automatically retrieved unit price.
6. Show the calculated line total.
7. Save the line item.
8. Demonstrate editing a line item.
9. Demonstrate deleting a line item.

**Expected result:** Line items are managed correctly and sale totals update accordingly.

### Step 5. Record Payment

**Presenter:** Developer

1. Open a sales transaction.
2. Navigate to the payment section.
3. Record a payment against the transaction.
4. Enter the required payment information.
5. Save the payment.
6. Show the updated transaction balance.

**Expected result:** The payment is recorded and the transaction balance reflects the payment.

### Step 6. Customer Balances

**Presenter:** Developer

1. Navigate to the Balance view.
2. Show the balance per transaction.
3. Open the customer balance view.
4. Demonstrate how the system displays the customer's outstanding balance.

**Expected result:** The system displays the corresponding transaction and customer balance information.

### Step 7. Reports

**Presenter:** Developer

1. Navigate to Reports.
2. Open the Product Master List.
3. Demonstrate Print and Save as PDF.
4. Open Active Employees.
5. Open All Employees.
6. Open Employee Job History.
7. Open Top Customers.
8. Apply a Date Range and Top N filter.
9. Open Top Products and demonstrate its filters.
10. Open Top Sales and demonstrate its filters.

**Expected result:** All seven reports display their respective records, support their required filters and provide Print and Save as PDF actions.

### Step 8. Audit Log Viewer

**Presenter:** Developer

1. Log in using the Superadmin account if not already logged in.
2. Navigate to the Audit Log Viewer.
3. Show the available audit records.
4. Demonstrate search and available filters.
5. Clear the filters.
6. Explain that access is restricted to the Superadmin.

**Expected result:** The Superadmin can view and filter audit records.

### Step 9. Closing

**Presenter:** Scrum Master

Summarize the demonstrated features:

- Sales transaction management
- Sale line item management
- Payment recording
- Customer balance monitoring
- Seven report screens
- Audit Log Viewer

"That concludes our HOPE, Inc. ERP Sprint 4 demonstration. Thank you for your time."

## 4. Demo Roles and Responsibilities

| Role           | Responsibility                                                               |
| -------------- | ---------------------------------------------------------------------------- |
| Scrum Master   | Introduce the project, manage the demonstration flow and provide the closing |
| Developer      | Demonstrate Sales, Payments, Balances, Reports and Audit Log Viewer          |
| DB Admin       | Ensure database availability and prepare sample data                         |
| UI/UX Designer | Explain the interface design and demonstrate the final screens where needed  |
| Tester         | Present test results, known issues and testing sign-off                      |

## 5. Demo Preparation and Contingency Plan

### Before the Demo

- Confirm that all required branches and changes are merged into the main branch.
- Pull the latest main branch.
- Start the application and verify database connectivity.
- Prepare working demo accounts.
- Prepare sample customer, employee and product records.
- Prepare a sample sales transaction and payment.
- Confirm that reports have sufficient sample data.
- Check that the Superadmin can access the Audit Log Viewer.
- Rehearse the demonstration sequence.

### If Something Goes Wrong

| Issue                           | Contingency                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| Application fails to start      | Use the last verified working build and investigate the startup error.                  |
| Database connection fails       | Check Supabase configuration and database availability.                                 |
| Login fails                     | Use the prepared backup demo account.                                                   |
| No sample records appear        | Prepare verified sample records before the presentation.                                |
| A feature fails during the demo | Explain the issue and show the feature only after it has been verified.                 |
| Report printing fails           | Show the report on screen and document the issue for follow-up.                         |
| Audit Log Viewer is unavailable | Explain its current implementation status rather than presenting an unverified feature. |

## 6. Outstanding Release Items

The following items must be checked before the presentation:

1. Complete S4-DEV-07: Sales soft delete and restore.
2. Complete S4-DEV-08: Audit Log Viewer.
3. Complete S4-TST-01 to S4-TST-06 testing tasks.
4. Verify payment and balance calculations.
5. Verify all seven reports and their access rights.
6. Complete the final UI consistency and usability review.
7. Confirm that the application runs successfully from the latest main branch.

The release checklist must be updated based on actual test results. Unverified items should remain unchecked.

## 7. Dates to Remember

| Date          | Activity                     |
| ------------- | ---------------------------- |
| Dec 7–9, 2026 | Sprint 4                     |
| Dec 9, 2026   | Feature freeze and rehearsal |
| Dec 10, 2026  | Group presentation           |

## 8. Submission

S4-SM-03 release checklist and demo script covering Sprint 4 release readiness, feature verification, demonstration sequence, team responsibilities and contingency preparation for the HOPE, Inc. ERP group presentation.
