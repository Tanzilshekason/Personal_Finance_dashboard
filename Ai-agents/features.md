# 📄 Features: Personal Finance Dashboard (Manual Entry)

---

## 1. 🚀 MVP Features (Must-Have)

---

### 1.1 User Registration

**Description**  
Allows a new user to create an account using email and password.

**Inputs**
- email
- password

**Outputs**
- Success response with user created
- Error response for invalid/duplicate email

**Edge Cases**
- Duplicate email registration
- Invalid email format
- Weak/empty password
- Missing fields

---

### 1.2 User Login & Session Management

**Description**  
Authenticates users and maintains session across browser restarts.

**Inputs**
- email
- password

**Outputs**
- Auth token/session on success
- Error on invalid credentials

**Edge Cases**
- Incorrect password
- Non-existent user
- Expired/invalid session
- Session persistence after browser restart

---

### 1.3 User Logout

**Description**  
Terminates active user session.

**Inputs**
- Auth token/session

**Outputs**
- Session invalidated
- Redirect to login

**Edge Cases**
- Logout without active session
- Token reuse after logout

---

### 1.4 Create Transaction

**Description**  
Allows user to add income or expense entries.

**Inputs**
- amount (required)
- date
- category
- description
- account_id

**Outputs**
- Transaction stored
- Updated account balance

**Edge Cases**
- Missing amount
- Invalid amount format
- Invalid account reference
- Future/past date inconsistencies

---

### 1.5 Edit/Delete Transaction

**Description**  
Modify or remove existing transactions.

**Inputs**
- transaction_id
- updated fields (for edit)

**Outputs**
- Updated or deleted record
- Recalculated account balance

**Edge Cases**
- Non-existent transaction
- Unauthorized access
- Partial updates
- Deleting already deleted record

---

### 1.6 Transaction Listing

**Description**  
Displays all transactions in reverse chronological order.

**Inputs**
- user_id (implicit via auth)

**Outputs**
- Ordered list of transactions

**Edge Cases**
- No transactions
- Same timestamp ordering
- Large dataset handling

---

### 1.7 Account Creation & Management

**Description**  
Allows users to create and manage financial accounts.

**Inputs**
- account_name
- account_type

**Outputs**
- Account created and listed

**Edge Cases**
- Duplicate account names
- Invalid account type
- Empty name

---

### 1.8 Account Balance Calculation

**Description**  
Calculates account balance from associated transactions.

**Inputs**
- account_id

**Outputs**
- Computed balance

**Edge Cases**
- No transactions (balance = 0)
- Mixed income/expense entries
- High volume of transactions

---

### 1.9 Transfer Between Accounts

**Description**  
Transfers funds by creating paired debit and credit transactions.

**Inputs**
- source_account_id
- destination_account_id
- amount
- date

**Outputs**
- Two transactions created (debit + credit)
- Updated balances for both accounts

**Edge Cases**
- Same account transfer
- Insufficient balance (if enforced)
- Partial failure (one transaction created)
- Negative/zero transfer amount

---

### 1.10 Dashboard Summary

**Description**  
Displays aggregated financial metrics.

**Inputs**
- user transactions
- current date

**Outputs**
- total balance
- monthly income
- monthly expenses

**Edge Cases**
- No transactions
- Only income or only expenses
- Month boundary conditions

---

### 1.11 Category-wise Spending Chart

**Description**  
Visualizes expense distribution across categories.

**Inputs**
- categorized transactions

**Outputs**
- category-wise aggregated values

**Edge Cases**
- No categories
- Single category dominance
- Zero-value categories

---

### 1.12 Income/Expense Trend Chart

**Description**  
Displays financial trends over time.

**Inputs**
- transactions grouped by date

**Outputs**
- time-series dataset

**Edge Cases**
- Missing dates (gaps)
- Sparse data
- Large time range

---

### 1.13 Budget Management & Alerts

**Description**  
Allows setting category budgets and detects overspending.

**Inputs**
- category
- budget amount

**Outputs**
- stored budget
- alert flag when exceeded

**Edge Cases**
- Zero/negative budget
- No transactions in category
- Exact boundary match (equal to budget)

---

### 1.14 Net Worth Calculation

**Description**  
Computes net worth from assets and liabilities.

**Inputs**
- assets
- liabilities

**Outputs**
- net worth value

**Edge Cases**
- Missing values
- Negative liabilities/assets
- Large values

---

### 1.15 Report Generation

**Description**  
Generates financial reports with filtering.

**Inputs**
- date range
- category (optional)
- account (optional)

**Outputs**
- filtered dataset
- downloadable report (CSV/PDF)

**Edge Cases**
- No data in range
- Invalid date range
- Partial filters applied

---

### 1.16 Export Transactions (CSV)

**Description**  
Exports all transactions in CSV format.

**Inputs**
- user transactions

**Outputs**
- downloadable CSV file

**Edge Cases**
- No transactions
- Special characters in fields
- Large dataset export

---

### 1.17 Tax Summary Report

**Description**  
Calculates income vs deductible expenses.

**Inputs**
- categorized transactions

**Outputs**
- tax summary values

**Edge Cases**
- No deductible categories
- Only income or expenses
- Incorrect categorization

---

### 1.18 Data Backup Export

**Description**  
Exports complete user dataset for backup.

**Inputs**
- all user data

**Outputs**
- downloadable backup file

**Edge Cases**
- Large data size
- Partial export failure

---

### 1.19 Dockerized Deployment

**Description**  
Runs full application stack using Docker.

**Inputs**
- docker-compose configuration

**Outputs**
- running application at localhost
- persistent database

**Edge Cases**
- container restart
- volume misconfiguration
- service dependency failures

---

### 1.20 Unit Testing Coverage

**Description**  
Validates core business logic via automated tests.

**Inputs**
- test cases

**Outputs**
- pass/fail results

**Edge Cases**
- incorrect logic
- missing test coverage
- failing assertions

---

## 2. ⚙️ Secondary Features

---

### 2.1 CSV Import

**Description**  
Bulk upload transactions via CSV file.

**Inputs**
- CSV file (predefined format)

**Outputs**
- multiple transactions created

**Edge Cases**
- malformed CSV
- missing required columns
- duplicate entries

---

### 2.2 Responsive UI

**Description**  
Ensures usability across mobile devices.

**Inputs**
- screen size / device type

**Outputs**
- adaptive layout

**Edge Cases**
- very small screens
- touch interaction issues
- chart rendering on mobile

---

## 3. 🔮 Future Enhancements (Explicitly Deferred)

---

### 3.1 External Financial Integrations
- Bank APIs, auto-sync (excluded)

---

### 3.2 Advanced Analytics
- Forecasting, predictions, AI insights

---

### 3.3 Multi-User Collaboration
- Shared accounts, role-based access

---

### 3.4 Notifications System
- Email, SMS, push alerts

---

### 3.5 Cloud Deployment
- Hosting on AWS/GCP/Azure
- CI/CD pipelines

---

## 🚫 Feature Control Rule

Only implement features listed in MVP and Secondary sections.  
All Future Enhancements are strictly excluded from current development.

---