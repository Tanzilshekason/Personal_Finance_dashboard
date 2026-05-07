-- Initialize MySQL database for Finance Dashboard
-- This script runs when the MySQL container starts for the first time

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS finance_dashboard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create application user with privileges
CREATE USER IF NOT EXISTS 'finance_user'@'%' IDENTIFIED BY 'finance_password';
GRANT ALL PRIVILEGES ON finance_dashboard.* TO 'finance_user'@'%';
GRANT PROCESS ON *.* TO 'finance_user'@'%';

-- Create test database for running tests
CREATE DATABASE IF NOT EXISTS test_finance_dashboard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON test_finance_dashboard.* TO 'finance_user'@'%';

-- Flush privileges to apply changes
FLUSH PRIVILEGES;

-- Set global SQL mode (adjust based on your needs)
SET GLOBAL sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';