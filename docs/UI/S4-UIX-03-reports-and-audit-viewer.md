# S4-UIX-03: Reports and Audit Viewer Wireframes

## Task

**Task ID:** S4-UIX-03

**Task:** Report screens (7 reports, filters, Print / Save as PDF) and audit-viewer design.

## Design Overview

Created the wireframes for the Reports module and Audit Log Viewer of the HOPE, Inc. ERP System.

The Reports module provides seven report screens covering product information, employee records, employee job history, customers, products, and sales. Each report includes the appropriate report display and Print / Save as PDF actions.

The Top Customers, Top Products, and Top Sales reports include Date Range and Top N filters. Each report also follows the per-report access rights requirement.

The Audit Log Viewer provides a separate interface for the Superadmin to view audit records and use available filters.

All screens follow the existing HOPE, Inc. ERP interface design established in the previous sprint wireframes.

## Design Deliverables

### 1. Reports Landing Screen

Created a Reports landing screen containing access to the seven available reports:

- Product Master List
- Active Employees
- All Employees
- Employee Job History
- Top Customers
- Top Products
- Top Sales

Each report has an identifiable title and an action to open its corresponding report screen.

### 2. Product Master List Report

Created the Product Master List report screen.

The screen provides a report display area and the following actions:

- Print
- Save as PDF

### 3. Active Employees Report

Created the Active Employees report screen.

The screen provides a report display area for active employee records and the following actions:

- Print
- Save as PDF

### 4. All Employees Report

Created the All Employees report screen.

The screen provides a report display area for all employee records and the following actions:

- Print
- Save as PDF

### 5. Employee Job History Report

Created the Employee Job History report screen.

The screen provides a report display area for employee job history records and the following actions:

- Print
- Save as PDF

### 6. Top Customers Report

Created the Top Customers report screen with the required filters:

- Date Range
- Top N

The screen includes a report results area and the following actions:

- Generate or Apply
- Print
- Save as PDF

### 7. Top Products Report

Created the Top Products report screen with the required filters:

- Date Range
- Top N

The screen includes a report results area and the following actions:

- Generate or Apply
- Print
- Save as PDF

### 8. Top Sales Report

Created the Top Sales report screen with the required filters:

- Date Range
- Top N

The screen includes a report results area and the following actions:

- Generate or Apply
- Print
- Save as PDF

### 9. Audit Log Viewer

Created a separate Audit Log Viewer screen for the Superadmin.

The screen includes:

- Audit log records displayed in a table.
- Search and available filter controls.
- Clear filters action.
- Empty and no-results states.

The audit log fields and filter options should follow the existing audit log query and implementation.

## Developer Handoff Notes

- Follow the existing HOPE, Inc. ERP interface design and navigation layout.
- Provide all seven report screens.
- Apply per-report access rights.
- Include Print and Save as PDF actions on every report.
- Include Date Range and Top N filters on Top Customers, Top Products, and Top Sales.
- Keep the Audit Log Viewer accessible only to the Superadmin.
- Use the existing report queries and audit log data structure as the reference for displayed fields.
- Do not introduce additional report fields or audit log fields that are not supported by the existing system.

## Open Questions for the Team

1. What are the exact columns to display in each report?
2. What specific audit log fields and filter options are available in the existing implementation?
3. Should users without access to a specific report see the report hidden or disabled?

## Design Reference

[HOPE, Inc. ERP (Figma)](https://www.figma.com/design/kjEs8KVroTde0qOuXF9vKs/HOPE--Inc.-ERP?node-id=0-1&t=Hh1TphM5A9UHGcAY-1)

## Submission

Completed the S4-UIX-03 wireframe documentation covering the seven report screens, required filters, Print / Save as PDF actions, and the Superadmin Audit Log Viewer.
