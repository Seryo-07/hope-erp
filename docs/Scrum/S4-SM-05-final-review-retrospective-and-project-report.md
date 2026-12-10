# S4-SM-05: Final Review, Retrospective and Project Report

- **Project:** Hope, Inc. ERP
- **Sprint:** 4
- **Written:** December 10, 2026
- **Scrum Master:** Eraño A. Lomibao
- **Project Duration:** Four sprints
- **Project Repository:** https://github.com/Seryo-07/hope-erp

## 1. Project Overview

Hope, Inc. ERP is a database-driven Enterprise Resource Planning system designed to centralize and manage the business operations of Hope, Inc.

The system provides a centralized platform for managing customer information, product records, product pricing, employee information, sales transactions, reports and user accounts.

Its main purpose is to improve the organization of business records, simplify administrative processes, maintain accurate information and provide controlled access to different system functions through user roles and permissions.

The application follows a client-server architecture in which the frontend communicates with the backend, while the backend handles application requests and database operations.

## 2. Project Objectives

The project aimed to:

- Centralize business information in one database-driven application.
- Simplify customer and product record management.
- Maintain product prices and historical pricing information.
- Organize employee, job and department records.
- Manage sales transactions and their corresponding details.
- Provide reports for monitoring and reviewing business information.
- Implement user authentication and role-based access control.
- Improve data organization, accuracy and accessibility.

## 3. Final System Modules

The completed project covers six main modules:

| Module | Description |
|---|---|
| Customer Management | Manages customer records, updates, searches and customer information. |
| Product Management | Manages product records, product information and effective-dated price history. |
| Human Resources Management | Organizes employee records, job positions, departments and employee job history. |
| Sales Management | Handles sales transactions, customer and employee associations, sale details and transaction totals. |
| Reports | Provides seven reports covering product, employee, job history, customer and sales information. |
| User Management | Manages user accounts, account status, roles and permissions. |

## 4. Technology Stack and Architecture

The system uses a three-component client-server architecture.

| Component | Technology | Responsibility |
|---|---|---|
| Frontend | React.js | Provides the user interface and user interactions. |
| Backend | Node.js and Express.js | Handles application requests, authentication, permissions and business operations. |
| Database | Supabase (PostgreSQL) | Stores and manages system information. |

The frontend communicates with the backend, which processes requests and performs database operations through the shared Supabase project.

## 5. Project Team

| Member | Name | Role |
|---|---|---|
| M1 | Eraño A. Lomibao | Scrum Master, UI/UX Designer |
| M2 | Jian Dominic M. Delos Reyes | Tester |
| M3 | Brean Shein I. Ibañez | Developer |
| M4 | Mark Angel D. Tugade | DB Admin |
| M5 | Jhadenn Cypher Alejo | Tester (Sprint 1) |

## 6. Sprint Review and Accomplishments

### Sprint 1: User Management and Project Foundation
**October 21 – November 4, 2026**

**Sprint Goal:** Establish the project foundation and implement authentication, user management and access control.

**Major accomplishments:**
- Established the React frontend and Node.js/Express backend.
- Configured the Supabase database connection.
- Implemented user registration, login, logout and password recovery.
- Developed user management and account approval features.
- Implemented roles and per-action permissions.
- Established the main application page and permission-based navigation.

**Result:** All 30 planned Sprint 1 task entries were completed and merged.

### Sprint 2: Customer and Product Management
**November 17 – December 1, 2026**

**Sprint Goal:** Implement customer and product management, including product price history.

**Major accomplishments:**
- Developed customer listing, search and record management.
- Implemented customer soft delete and restore.
- Developed product listing and product record management.
- Implemented product soft delete and restore.
- Added product price history with effective dates.
- Integrated current-price display and per-action permissions.

**Result:** All 30 planned Sprint 2 task entries were completed and merged.

### Sprint 3: Human Resources Management
**December 2 – December 6, 2026**

**Sprint Goal:** Implement employee, department, job and job history management.

**Major accomplishments:**
- Developed department and job management.
- Implemented employee management.
- Added employee job history for promotions and transfers.
- Integrated effective dates and salary information.
- Applied permission-based access to job history and salary visibility.
- Prepared corresponding wireframes, mockups, testing materials and documentation.

**Result:** All 30 planned Sprint 3 task entries were completed and merged.

### Sprint 4: Sales, Payments, Reports and Final Integration
**December 7 – December 10, 2026**

**Sprint Goal:** Complete sales transaction management, payments, customer balances, reports and audit monitoring.

**Major accomplishments:**
- Developed the Sales List and New Sale functionality.
- Implemented sale details and line item management.
- Integrated product price history based on the sales date.
- Implemented payment recording.
- Developed customer and transaction balance views.
- Completed seven reports:
  1. Product Master List
  2. Active Employees
  3. All Employees
  4. Employee Job History
  5. Top Customers
  6. Top Products
  7. Top Sales
- Implemented the Audit Log Viewer for Superadmin.
- Completed sales soft delete and restore.
- Prepared testing, UI/UX handoff and release documentation.

**Result:** All 30 planned Sprint 4 task entries are counted as completed, including S4-SM-05 as updated for this final report.

## 7. Project Completion Summary

The final task plan contains 120 planned task entries across four sprints.

| Sprint | Planned Tasks | Completed Tasks | Completion |
|---|---:|---:|---:|
| Sprint 1 | 30 | 30 | 100% |
| Sprint 2 | 30 | 30 | 100% |
| Sprint 3 | 30 | 30 | 100% |
| Sprint 4 | 30 | 30 | 100% |
| **Total** | **120** | **120** | **100%** |

**Project Pull Request Summary**

The corrected project-wide total is **143 merged pull requests**.

This figure includes task-related, carry-over and non-task pull requests, counted by merge date. It is separate from the 120 planned task entries in the Sprint Task Plan.

The earlier figure of 144 was corrected to 143 for this final report.

## 8. Final Sprint Review

The final review confirms that the project progressed through the four planned development sprints, covering the six main system modules.

The team delivered the planned database, backend, frontend, UI/UX, testing and Scrum documentation work.

The final Sprint 4 scope brought together the sales workflow, payment recording, customer balances, seven reports and administrative audit monitoring.

The project also includes supporting documentation and local development instructions to help team members set up and run the application.

## 9. Sprint Retrospective

### What Went Well

- The team followed a structured sprint task plan with assigned responsibilities and due days.
- Development work was divided across the Developer, DB Admin, Tester, UI/UX Designer and Scrum Master roles.
- The project progressed from its initial authentication and permission foundation to the business modules.
- UI/UX wireframes and mockups provided design references for development.
- Testing tasks were included in each sprint to support feature verification.
- Pull requests provided a structured way to submit, review and merge project work.
- Carry-over work was tracked and included in the sprint delivery records.

### What Did Not Go Well / Challenges

- Sprint 4 contained a large amount of work, including sales, payments, balances, seven reports and the Audit Log Viewer.
- The original task breakdown required adjustments to accommodate additional system requirements within the planned project duration.
- Some pull requests were carried over from earlier sprints and merged later.
- The project-wide pull request count required correction during final reporting.
- Final integration and release readiness required coordination across multiple roles and modules.

### Lessons Learned

- A clear task plan helps the team understand responsibilities and track progress.
- Changes in requirements should be recorded in the task plan and change log.
- UI/UX design, development, database preparation and testing need to remain coordinated.
- Carry-over work should be monitored early to avoid affecting later sprint goals.
- Pull request counts and task statuses should be updated consistently.
- Final release preparation should include enough time for integration, regression testing and demonstration rehearsal.

### Recommended Improvements

1. Maintain an updated task board and task spreadsheet throughout every sprint.
2. Reconcile pull request counts and task completion records regularly.
3. Assign testing work early enough to allow developers to address reported issues.
4. Identify high-risk and dependent tasks during sprint planning.
5. Reserve time for integration testing and final release preparation.
6. Continue using clear pull request descriptions and teammate reviews.

## 10. Final Project Outcome

Hope, Inc. ERP was developed as a centralized business management application covering Customer Management, Product Management, Human Resources Management, Sales Management, Reports and User Management.

The project brought together the frontend, backend and database components using React.js, Node.js, Express.js and Supabase (PostgreSQL).

The final task plan records 120 completed task entries across four sprints, while the corrected project-wide pull request count is 143 merged pull requests.

The completed work provides the team with a consolidated ERP application and supporting documentation for project presentation and handover.

## 11. Final Submission

This report serves as the final review, retrospective and project summary for the Hope, Inc. ERP development project.

It documents the project objectives, system modules, technology stack, team responsibilities, sprint accomplishments, completion figures, retrospective findings and recommended improvements.

**Project Status:** Completed, based on the final task-plan update for S4-SM-05.
