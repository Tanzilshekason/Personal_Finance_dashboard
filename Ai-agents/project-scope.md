# 📄 Project Scope: Personal Finance Dashboard (Manual Entry)

---

## 0. 🧱 Tech Stack

### Frontend
- React 18+
- TypeScript
- Vite
- Tailwind CSS
- Recharts / Chart.js
- Axios

### Backend
- Django 5+
- Django REST Framework (DRF)
- SimpleJWT (authentication)

### Database
- MySQL 8+

### DevOps
- Docker
- Docker Compose

### Testing
- Pytest (Backend)
- Django Test Framework
- Jest + React Testing Library (Frontend)

---

## 1. ✅ In-Scope Features

### 1.1 User Authentication & Session Management
- User registration using email and password
- Secure login with credential validation
- Error handling for invalid authentication attempts
- Persistent authenticated sessions across browser restarts
- Logout functionality with session invalidation
- Secure password storage using hashing algorithms

---

### 1.2 Transaction Management
- Create transactions with:
  - amount (mandatory)
  - date
  - category
  - description
  - associated account
- Support both income and expense entries
- Edit and delete existing transactions
- Display transactions in descending chronological order
- Categorization of transactions
- Optional CSV-based bulk import

---

### 1.3 Account Management
- Create and manage multiple account types (cash, bank, credit)
- Associate transactions with accounts
- Dynamic balance calculation per account based on transactions
- Internal transfers represented as dual transactions (debit + credit)

---

### 1.4 Dashboard & Financial Insights
- Display aggregated financial data:
  - total balance
  - monthly income vs expenses
- Visualization:
  - category-wise spending distribution (pie chart)
  - income/expense trends over time (line chart)
- Budget configuration per category
- Visual alerts for budget overruns
- Net worth calculation using assets and liabilities

---

### 1.5 Reporting & Export
- Generate monthly financial reports
- Filter reports by:
  - date range
  - category
  - account
- Export capabilities:
  - CSV export of transactions
  - PDF/CSV reports
- Tax summary generation (income vs deductible expenses)

---

### 1.6 Security & Data Handling
- Encryption of sensitive financial data at rest
- No integration with external financial APIs
- Full data export for backup purposes

---

### 1.7 Responsive User Interface
- Mobile-responsive dashboard and charts
- Touch-friendly navigation
- Usable transaction forms on smaller screens

---

### 1.8 Deployment & Environment
- Dockerized application setup
- `docker-compose up` for full system startup
- Application accessible at `http://localhost:3000`
- Persistent database storage using Docker volumes
- All features operational within containerized setup

---

### 1.9 Testing & Documentation
- Unit tests covering:
  - financial calculations (balance)
  - validation logic
  - budget alert conditions
- All tests must pass
- README with setup and execution steps
- API documentation with endpoints and payload examples

---

## 2. ❌ Out-of-Scope Features (Strict Exclusions)

### 2.1 Financial Integrations
- No bank API integrations
- No automatic transaction syncing
- No third-party financial data providers

### 2.2 Advanced Financial Features
- No investment tracking (stocks, crypto, mutual funds)
- No forecasting or predictive analytics
- No AI-based recommendations
- No loan amortization systems

### 2.3 Multi-User & Access Control
- No shared accounts
- No role-based access control (RBAC)
- No admin panel

### 2.4 Notifications
- No email notifications
- No push notifications
- No SMS alerts

### 2.5 Real-Time Features
- No WebSocket or live updates
- No real-time sync across devices

### 2.6 UI Enhancements Beyond Requirement
- No advanced animations
- No drag-and-drop features
- No theme system (e.g., dark mode unless trivial)

### 2.7 External Storage & Integrations
- No cloud storage (S3, Google Drive, etc.)
- No third-party analytics tools

### 2.8 DevOps Extensions
- No CI/CD pipelines
- No cloud deployment (AWS/GCP/Azure)
- No Kubernetes setup

---

## 3. ⚠️ Assumptions

- All financial data is manually entered by the user
- Each user has isolated data (no sharing)
- Data size remains within personal usage limits
- CSV import follows a predefined structure
- Budget alerts are visual only within the UI
- Authentication is email/password based only
- Charts rely on backend-aggregated data

---

## 4. ⛔ Constraints

### 4.1 Technical Constraints
- Must use:
  - React (latest)
  - Django (latest)
  - MySQL
- Must follow strict TDD workflow
- Must run entirely in Docker

---

### 4.2 Security Constraints
- Passwords must be hashed (no plaintext)
- Sensitive financial data must be encrypted at rest
- No external API calls allowed

---

### 4.3 Functional Constraints
- Every implemented feature must map directly to a KPI
- No additional features beyond defined scope
- Outputs must be deterministic and testable

---

### 4.4 Deployment Constraints
- Application must start with a single command
- Data must persist across container restarts
- System must run locally without external dependencies

---

### 4.5 Testing Constraints
- Unit tests required for core logic
- All tests must pass before completion
- Features without tests are incomplete

---

## 🚫 Scope Control Rule (Strict)

If a feature is not required to satisfy a KPI:
→ DO NOT IMPLEMENT

---