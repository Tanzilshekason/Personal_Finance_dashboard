# 📄 Execution Plan: Personal Finance Dashboard (TDD-Driven)

---

## 🔁 Development Strategy

- **Approach**: API-first + Backend-first
- **Workflow**: Strict TDD  
- **Goal**: Each step is independently testable and deployable
- **Rule**: No feature without tests, no UI without API

---

## 📊 Feature Dependency Graph


---

# 1. ⚙️ Phase 1: Setup

## 1.1 Repository Setup
- Initialize Git repository
- Create structure:


---

## 1.2 Backend Setup (Django)
- Create Django project
- Create apps:
- auth
- accounts
- transactions
- reports
- Configure:
- MySQL connection
- Django REST Framework
- JWT authentication

---

## 1.3 Frontend Setup (React)
- Initialize React (Vite + TypeScript)
- Setup folders:
- Configure routing
- Setup Axios instance

---

## 1.4 Docker Setup
- Create:
- backend Dockerfile
- frontend Dockerfile
- docker-compose.yml
- Add MySQL service with volume
- Validate:
→ Application runs successfully

---

# 2. 🧱 Phase 2: Core Features (Backend-First)

---

## 2.1 Authentication

### Steps (TDD)
1. Write test: register user (valid)
2. Implement model + serializer → pass

3. Write test: duplicate email → fail
4. Implement validation → pass

5. Write test: login success
6. Implement JWT login → pass

7. Write test: invalid login
8. Implement error handling → pass

9. Write test: session persistence
10. Configure token/session → pass

11. Write test: logout
12. Implement token invalidation → pass

---

## 2.2 Account Management

**Dependency:** Authentication

### Steps
1. Test: create account
2. Implement model + API

3. Test: list accounts
4. Implement endpoint

5. Test: invalid input handling
6. Add validation

---

## 2.3 Transaction Management

**Dependency:** Accounts

### Steps
1. Test: create transaction (valid)
2. Implement model + serializer

3. Test: missing amount
4. Add validation

5. Test: update transaction
6. Implement update API

7. Test: delete transaction
8. Implement delete API

9. Test: ordering (latest first)
10. Implement ordering logic

---

## 2.4 Transfer Between Accounts

**Dependency:** Transactions

### Steps
1. Test: transfer creates two entries
2. Implement service layer logic

3. Test: atomicity (both succeed or fail)
4. Add DB transaction handling

---

## 2.5 Calculations Engine

**Dependency:** Transactions

### Features:
- Account balance
- Monthly income/expense
- Budget tracking
- Net worth

### Steps
1. Test: balance calculation
2. Implement aggregation logic

3. Test: monthly summary
4. Add date filtering

5. Test: budget exceeded
6. Implement comparison logic

7. Test: net worth calculation
8. Implement assets/liabilities

---

## 2.6 Reports & Export

**Dependency:** Calculations

### Steps
1. Test: filtering (date/category/account)
2. Implement filtering queries

3. Test: CSV export
4. Implement export utility

5. Test: tax summary
6. Implement aggregation logic

---

# 3. 🔗 Phase 3: Integration (API → Frontend)

---

## 3.1 API-First Contract

- Define endpoints:
- Define request/response schema
- Lock API before UI work

---

## 3.2 Frontend Build Order

---

### Step 1: Authentication UI
- Register form
- Login form
- Token storage
- Route protection

---

### Step 2: Accounts UI
- Create account form
- Account listing

---

### Step 3: Transactions UI
- Add/edit/delete form
- Transaction list (sorted)

---

### Step 4: Dashboard UI
- Summary cards
- Pie chart (categories)
- Line chart (trends)

---

### Step 5: Budget UI
- Set budget per category
- Show alerts

---

### Step 6: Reports UI
- Filter form
- Export buttons

---

### Step 7: Backup Export UI
- Full data export trigger

---

## 3.3 Responsive Design
- Apply mobile-first styling
- Validate:
- charts render correctly
- forms usable
- touch interactions work

---

# 4. 🧪 Phase 4: Testing & Validation

---

## 4.1 Backend Testing
- Run:
- Validate:
- balance logic
- validation rules
- budget alerts

---

## 4.2 Frontend Testing
- Component tests:
- rendering
- interaction
- Mock API integration tests

---

## 4.3 End-to-End Testing (Manual)
- Register → Login
- Create account
- Add transaction
- View dashboard
- Generate report

---

## 4.4 Docker Validation
- Run:
- Verify:
- app runs on localhost:3000
- data persists after restart
- all features functional

---

# 🔄 Backend vs Frontend Decision

| Area | Approach |
|------|--------|
| Business Logic | Backend-first |
| API Contracts | Defined first |
| UI | After API stable |
| Charts | Frontend (backend data) |
| Validation | Backend primary |

---

# 📌 API-First Design Rules

- No frontend without API contract
- All endpoints must define:
- request schema
- response schema
- Standard response:
```json
{
  "data": {},
  "error": null
}