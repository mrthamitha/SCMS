-- Clean reset script for SCMS local MySQL database
-- Run order:
--   1. 00_reset_db.sql
--   2. 01_users.sql
--   3. 02_departments.sql
--   4. 03_complaints.sql
--   5. 04_status_history.sql  (once implemented by Tracking module)
--   6. 05_seed.sql

DROP DATABASE IF EXISTS complaint_management;
CREATE DATABASE complaint_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE complaint_management;
