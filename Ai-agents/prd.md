# 📄 PRD: Personal Finance Dashboard (Manual Entry)

---

## 1. 🧭 Product Overview

A self-contained web application that enables users to manually track personal finances across multiple accounts. The system provides transaction management, financial insights, budgeting, reporting, and secure data handling without integrating external financial services.

The application is designed for deterministic behavior and verifiable outputs aligned with strict test-driven development (TDD).

---

## 2. 🎯 Target Users

- Individuals managing personal finances manually
- Users needing simple budgeting and reporting tools
- Privacy-conscious users avoiding bank integrations
- Multi-account users (cash, bank, credit)

---

## 3. 🧱 Tech Stack (Latest Stable)

### Frontend
- React 18+
- TypeScript
- Vite
- Chart.js / Recharts (for visualizations)
- Axios (API communication)
- Tailwind CSS (responsive UI)

### Backend
- Django 5+
- Django REST Framework (DRF)
- SimpleJWT (authentication)

### Database
- MySQL 8+

### DevOps / Infra
- Docker
- Docker Compose

### Testing
- Backend: Pytest + Django Test Framework
- Frontend: Jest + React Testing Library

---

## 4. 🔄 Core User Flows

### 4.1 User Authentication Flow
1. User registers with email and password
2. Password is hashed before storage
3. User logs in → receives authenticated session/token
4. Session persists across browser restarts
5. User logs out → session invalidated

---

### 4.2 Transaction Management Flow
1. User navigates to transaction form
2. Inputs:
   - amount (required)
   - date
   - category
   - description
   - account
3. Submits form → transaction saved
4. Transactions displayed in descending date order
5. User edits or deletes an existing transaction

---

### 4.3 Account Management Flow
1. User creates financial accounts (cash, bank, credit)
2. Assigns transactions to accounts
3. System calculates account balance dynamically
4. User initiates transfer → system creates debit + credit entries

---

### 4.4 Dashboard & Insights Flow
1. User opens dashboard
2. System calculates:
   - total balance
   - monthly income vs expenses
3. Displays:
   - category-wise spending (pie chart)
   - time-series trends (line chart)
4. User sets category budgets
5. System flags overspending visually
6. User inputs assets & liabilities → net worth computed

---

### 4.5 Reporting Flow
1. User selects report type
2. Applies filters (date, category, account)
3. System generates report (CSV/PDF)
4. User exports:
   - filtered reports
   - full transaction dataset
   - tax summary

---

### 4.6 Backup & Data Safety Flow
1. User triggers data export
2. System generates downloadable dataset
3. No external API interaction occurs

---

## 5. ⚙️ Functional Requirements

### 5.1 Authentication
- Email/password registration and login
- Credential validation with error handling
- Secure password hashing (bcrypt/argon2)
- Persistent session handling
- Logout invalidates session

---

### 5.2 Transactions
- Create, update, delete financial entries
- Mandatory amount validation
- Support categorization
- Reverse chronological listing
- Optional CSV import

---

### 5.3 Accounts
- Create multiple account types
- Link transactions to accounts
- Compute balances from transaction aggregation
- Support internal transfers via dual entries

---

### 5.4 Dashboard
- Aggregate financial data for current month
- Visualize:
  - category distribution
  - time-based trends
- Budget configuration per category
- Threshold-based alerts
- Net worth calculation from assets/liabilities

---

### 5.5 Reporting
- Generate monthly summaries
- Filter by:
  - date range
  - category
  - account
- Export:
  - CSV (transactions)
  - PDF/CSV (reports)
- Tax summary computation

---

### 5.6 Security & Data Handling
- Encrypt sensitive financial data at rest
- No third-party API integrations
- Provide full data export for backup

---

### 5.7 Responsive UI
- Adaptive layout for mobile screens
- Touch-compatible interactions
- Optimized form usability on small screens

---

### 5.8 Deployment
- Containerized application via Docker
- Single command startup (`docker-compose up`)
- Persistent database storage via volumes
- Fully functional in containerized environment

---

### 5.9 Testing & Documentation
- Unit tests for:
  - balance calculations
  - validation logic
  - budget alerts
- All tests must pass consistently
- README includes:
  - setup instructions
  - execution steps
- API documentation available with request/response examples

---

## 6. 🧩 Implementation Details

### Backend (Django)
- Modular apps:
  - `auth`
  - `transactions`
  - `accounts`
  - `reports`
- Use DRF serializers for validation
- Business logic isolated in service layer
- Signals/hooks avoided unless necessary

### Database Design (High-Level)
- Users
- Accounts
- Transactions
- Categories
- Budgets
- Assets / Liabilities

### Frontend (React)
- Feature-based folder structure
- Centralized API service layer
- State management via React Context / Zustand
- Reusable chart components

### API Design
- RESTful endpoints
- Token-based authentication
- Pagination for transaction lists

---

## 7. 🚀 Non-Functional Requirements

### Performance
- API response time < 300ms for standard operations
- Efficient aggregation queries using indexed fields
- Lazy loading for large transaction lists

### Scalability
- Stateless backend services
- Horizontal scaling via containers
- Database indexing on:
  - user_id
  - date
  - account_id

### Reliability
- Persistent storage via Docker volumes
- Graceful error handling for all endpoints
- Input validation at all entry points

### Security
- Hashed passwords (no plaintext storage)
- Encrypted sensitive data fields
- Authenticated API access only

### Maintainability
- Test-driven codebase
- Clear module boundaries
- Documented APIs

---

## 8. ✅ Definition of Done

The system is complete when:
- All functional modules are implemented
- All unit tests pass
- Docker setup runs without errors
- All user flows execute successfully end-to-end
- Documentation enables reproducible setup

---