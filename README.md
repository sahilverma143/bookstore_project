Online Bookstore Management System - ZIP-ready Project
=====================================================

What is included
----------------
1. sql/setup.sql
   - Oracle-compatible DDL (tables, indexes, sample data) and PL/SQL packages overview.
   - Use this to create the schema and objects in Oracle (SQL Developer / SQL*Plus).

2. frontend/
   - index.html         (single-page browsing + cart UI)
   - css/style.css      (basic styling)
   - js/app.js          (frontend logic; uses fetch to backend APIs)

3. backend/
   - package.json       (Node dependencies)
   - server.js          (Express mock API for local testing)
   - data/seed.json     (sample data used by mock API)

4. README contains quick-start instructions to run a local mock server (no Oracle required).
   To use the Oracle SQL, run sql/setup.sql inside your Oracle schema (bookstore).

Quick start (mock server)
-------------------------
1. Ensure Node.js (>=14) is installed.
2. Open terminal and run:
   cd backend
   npm install
   node server.js
3. Open browser at http://localhost:3000 to use the frontend (it will call the mock API).

Notes
-----
- The backend provided is a mock in-memory API for development/testing. It does not connect
  to Oracle. The sql/setup.sql file contains the full Oracle DDL and sample data for production.
- If you want full Oracle integration, install Oracle DB, run sql/setup.sql, and expose PL/SQL
  via ORDS or build a Node.js backend using oracledb to call stored procedures.

If you want, I can:
- Replace the mock Node backend with an ORDS mapping file for Oracle REST Data Services.
- Create a full React frontend instead of the simple static page.
- Provide a single SQL file that also creates PL/SQL packages (complete).
