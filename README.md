# Hope, Inc. ERP
 
## Project Overview
 
Hope, Inc. ERP is a database-driven Enterprise Resource Planning (ERP) system designed to centralize and manage the business operations of Hope, Inc.
 
The system provides a centralized platform for managing customer information, product records, product pricing, employee information, sales transactions, reports, and user accounts.
 
It aims to improve the organization of business records, simplify administrative processes, maintain accurate information, and provide controlled access to different system functions through user roles and permissions.
 
The application follows a client-server architecture, where the frontend communicates with the backend, which handles application requests and database operations.
 
## Project Objectives
 
The main objectives of the Hope, Inc. ERP System are:
 
- To centralize business information in one database-driven application.
- To simplify the management of customer and product records.
- To maintain product prices and historical pricing information.
- To organize employee, job, and department records.
- To manage sales transactions and their corresponding details.
- To provide reports for monitoring and reviewing business information.
- To implement user authentication and role-based access control.
- To improve data organization, accuracy, and accessibility.
 
## Main System Modules
 
The system is designed around six main modules:
 
1. **Customer Management** – Manages customer records, including customer information, updating records, searching, and maintaining customer data.
 
2. **Product Management** – Manages the product catalogue, product information, and product price history using effective dates.
 
3. **Human Resources Management** – Organizes employee records, job positions, departments, and employee job history.
 
4. **Sales Management** – Handles sales transactions, customer and employee associations, sales details, and transaction totals.
 
5. **Reports** – Provides summarized business information, including top customers, product lists, top products, employee records, job history, and top sales.
 
6. **User Management** – Manages user accounts, account status, roles, and permissions to control access to system modules and operations.
 
## User Roles and Permissions
 
The system uses three main user roles:
 
| User Role | Description |
|---|---|
| Superadmin | Has full system access, including system settings, user administration, and role assignment. |
| Admin | Manages business modules and user permissions but cannot view or modify Superadmin accounts. |
| User | Can access only the modules and operations permitted by the rights assigned by an administrator. |
 
Access to system functions depends on the user's assigned role and permissions.
 
## System Architecture
 
The Hope, Inc. ERP System uses three main components:
 
- **Frontend:** Provides the user interface where users interact with the system.
- **Backend:** Handles application requests, authentication, permission checking, and business operations.
- **Database:** Stores and manages the information used by the system.
 
The application uses React.js for the frontend, Node.js and Express.js for the backend, and Supabase (PostgreSQL) for database management.
 
The components work together to process user requests and manage business information through a centralized database.
 
## Team
 
| Member | Name | Role |
| :---: | :--- | :--- |
| **M1** | **Eraño A. Lomibao** | Scrum Master, UI/UX Designer |
| **M2** | **Jian Dominic M. Delos Reyes** | Tester (Sprint 2, 3 & 4 |
| **M3** | **Brean Shein I. Ibañez** | Developer |
| **M4** | **Mark Angel D. Tugade** | DB Admin |
| **M5** | **Jhadenn Cypher Alejo** | Tester (Sprint 1) |
 
## Merged Pull Requests per Member per Sprint
 
Counted by merge date, including carry-over and non-task pull requests. Carry-over means a task pull request from an earlier sprint that was merged in a later sprint. Eraño A. Lomibao holds two roles, so the pull requests are shown separately for each role.
 
| Member | Role | Sprint 1 (Oct 21 to Nov 4) | Sprint 2 (Nov 17 to Dec 1) | Sprint 3 (Dec 2 to Dec 6) | Sprint 4 (Dec 7 to Dec 10) | Total |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| Eraño A. Lomibao (Seryo-07) | Scrum Master | 7 | 6 | 4 + 5 carry over from Sprint 2 | 7 + 1 carry over from Sprint 3 | 30 |
| Eraño A. Lomibao (Seryo-07) | UI/UX Designer | 0 | 2 + 4 carry over from Sprint 1 | 4 + 1 carry over from Sprint 1 + 1 carry over from Sprint 2 | 5 + 1 carry over from Sprint 2 + 1 carry over from Sprint 3 | 19 |
| Brean Shein I. Ibañez (brnshl) | Developer | 9 | 6 | 13 + 4 carry over from Sprint 2 | 17 | 49 |
| Mark Angel D. Tugade (markdtugade-cloud) | DB Admin | 7 | 0 | 4 + 6 carry over from Sprint 2 | 6 + 1 carry over from Sprint 3 | 24 |
| Jian Dominic M. Delos Reyes (Jdominic-commits) | Tester | 0 | 0 | 0 | 6 + 6 carry over from Sprint 2 + 6 carry over from Sprint 3 | 18 |
| Jhadenn Cypher Alejo | Tester (Sprint 1) | 5 | 0 | 0 | 0 | 5 |
| **Total** | | **28** | **18** | **42** | **57** | **145** |
 
---
 
## Tech Stack
 
- **Frontend:** React.js
- **Backend:** Node.js (Express)
- **Database:** Supabase (PostgreSQL)
 
---
 
## Local Development Setup
 
Follow these steps to get the project running on your local machine.
 
### 1. Prerequisites
- Node.js (v18 or higher)
- Git
- Access to shared Supabase project
 
### 2. Clone & Install
 
1. Clone the repo:
   ```
   git clone https://github.com/Seryo-07/hope-erp.git
   cd hope-erp
   ```
2. Install the server packages:
   ```
   cd server
   npm install
   ```
3. Install the client packages:
   ```
   cd ../client
   npm install
   ```
 
### 3. Environment Variables
 
Create a file named `.env` inside the `server` folder (copy `server/.env.example`) and fill in the values:
 
```
PORT=5000
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
```
 
Ask the team for the values. Never commit the `.env` file. The service role key is used on the server only and must never be placed in the `client` folder.
 
### 4. Database
 
The database schema and seed data are in `supabase/migrations` and `supabase/seed.sql`. They are already applied to the shared Supabase project, so no extra database setup is needed to run the app.
 
### 5. Run the App
 
Open two terminals.
 
1. Start the server (runs on `http://localhost:5000`):
   ```
   cd server
   npm start
   ```
2. Start the client (runs on `http://localhost:5173`):
   ```
   cd client
   npm run dev
   ```
 
Then open `http://localhost:5173` in your browser.
 
