# Project Structure Plan

## Overall Structure
```
finance-dashboard/
├── backend/
│   ├── finance_dashboard/
│   │   ├── __init__.py
│   │   ├── settings.py
│   │   ├── urls.py
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── apps/
│   │   ├── auth/
│   │   │   ├── __init__.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   └── tests/
│   │   │       ├── __init__.py
│   │   │       ├── test_models.py
│   │   │       ├── test_views.py
│   │   │       └── test_serializers.py
│   │   ├── accounts/
│   │   │   ├── __init__.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   └── tests/
│   │   ├── transactions/
│   │   │   ├── __init__.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   └── tests/
│   │   ├── dashboard/
│   │   │   ├── __init__.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   └── tests/
│   │   ├── reports/
│   │   │   ├── __init__.py
│   │   │   ├── models.py
│   │   │   ├── serializers.py
│   │   │   ├── views.py
│   │   │   ├── urls.py
│   │   │   └── tests/
│   │   └── budgets/
│   │       ├── __init__.py
│   │       ├── models.py
│   │       ├── serializers.py
│   │       ├── views.py
│   │       ├── urls.py
│   │       └── tests/
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── manage.py
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Button.tsx
│   │   │   │   ├── Input.tsx
│   │   │   │   ├── Card.tsx
│   │   │   │   └── LoadingSpinner.tsx
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.tsx
│   │   │   │   └── RegisterForm.tsx
│   │   │   ├── accounts/
│   │   │   │   ├── AccountForm.tsx
│   │   │   │   └── AccountList.tsx
│   │   │   ├── transactions/
│   │   │   │   ├── TransactionForm.tsx
│   │   │   │   ├── TransactionList.tsx
│   │   │   │   └── TransactionFilters.tsx
│   │   │   ├── dashboard/
│   │   │   │   ├── SummaryCards.tsx
│   │   │   │   ├── CategoryChart.tsx
│   │   │   │   └── TrendChart.tsx
│   │   │   ├── budgets/
│   │   │   │   ├── BudgetForm.tsx
│   │   │   │   └── BudgetList.tsx
│   │   │   └── reports/
│   │   │       ├── ReportFilters.tsx
│   │   │       └── ExportButton.tsx
│   │   ├── pages/
│   │   │   ├── Login.tsx
│   │   │   ├── Register.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Accounts.tsx
│   │   │   ├── Transactions.tsx
│   │   │   ├── Budgets.tsx
│   │   │   └── Reports.tsx
│   │   ├── services/
│   │   │   ├── api.ts
│   │   │   ├── auth.ts
│   │   │   ├── accounts.ts
│   │   │   ├── transactions.ts
│   │   │   ├── dashboard.ts
│   │   │   ├── budgets.ts
│   │   │   └── reports.ts
│   │   ├── types/
│   │   │   ├── index.ts
│   │   │   ├── auth.ts
│   │   │   ├── accounts.ts
│   │   │   ├── transactions.ts
│   │   │   └── dashboard.ts
│   │   ├── utils/
│   │   │   ├── validation.ts
│   │   │   ├── formatters.ts
│   │   │   └── constants.ts
│   │   ├── store/
│   │   │   ├── index.ts
│   │   │   ├── authStore.ts
│   │   │   └── uiStore.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   └── vite-env.d.ts
│   ├── public/
│   │   └── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   └── .env.example
├── tests/
│   ├── backend/
│   │   ├── unit/
│   │   └── integration/
│   └── frontend/
│       ├── unit/
│       └── integration/
├── Ai-agents/ (existing)
│   ├── prd.md
│   ├── project-scope.md
│   ├── features.md
│   ├── personas.md
│   ├── execution-plan.md
│   ├── tdd.md
│   ├── api-endpoints.md (to be created)
│   └── personas/
├── docker-compose.yml
├── .gitignore
├── README.md
└── .env.example
```

## Database Schema Design

### Users (Custom User Model)
- id (PK)
- email (unique)
- password_hash
- created_at
- updated_at

### Accounts
- id (PK)
- user_id (FK to User)
- account_name
- account_type (CASH, BANK, CREDIT)
- created_at
- updated_at

### Transactions
- id (PK)
- user_id (FK to User)
- account_id (FK to Account)
- amount (Decimal)
- date (Date)
- category (string)
- description (text)
- transaction_type (INCOME, EXPENSE)
- created_at
- updated_at

### Budgets
- id (PK)
- user_id (FK to User)
- category (string)
- budget_amount (Decimal)
- period (MONTHLY)
- created_at
- updated_at

### AssetsLiabilities (for net worth)
- id (PK)
- user_id (FK to User)
- name (string)
- type (ASSET, LIABILITY)
- value (Decimal)
- created_at
- updated_at

## API Endpoints Structure

### Authentication
- POST /api/auth/register/
- POST /api/auth/login/
- POST /api/auth/logout/

### Accounts
- GET /api/accounts/
- POST /api/accounts/
- GET /api/accounts/{id}/
- PUT /api/accounts/{id}/
- DELETE /api/accounts/{id}/
- GET /api/accounts/{id}/balance/

### Transactions
- GET /api/transactions/
- POST /api/transactions/
- GET /api/transactions/{id}/
- PUT /api/transactions/{id}/
- DELETE /api/transactions/{id}/
- POST /api/transactions/import/
- GET /api/transactions/export/

### Transfers
- POST /api/transfers/

### Dashboard
- GET /api/dashboard/summary/
- GET /api/dashboard/category-spending/
- GET /api/dashboard/income-expense-trend/

### Budgets
- GET /api/budgets/
- POST /api/budgets/
- GET /api/budgets/{id}/
- PUT /api/budgets/{id}/
- DELETE /api/budgets/{id}/

### Reports
- GET /api/reports/monthly/
- GET /api/reports/tax-summary/
- GET /api/reports/export/

### Assets & Liabilities
- GET /api/net-worth/
- POST /api/net-worth/
- PUT /api/net-worth/{id}/
- DELETE /api/net-worth/{id}/

## TDD Implementation Order

1. **Backend Setup** - Django project, apps, Docker
2. **Authentication Tests & Implementation** (Feature 1.1-1.3)
3. **Accounts Tests & Implementation** (Feature 1.7-1.8)
4. **Transactions Tests & Implementation** (Feature 1.4-1.6)
5. **Transfers Tests & Implementation** (Feature 1.9)
6. **Dashboard Tests & Implementation** (Feature 1.10-1.12)
7. **Budgets Tests & Implementation** (Feature 1.13)
8. **Reports Tests & Implementation** (Feature 1.15-1.17)
9. **Net Worth Tests & Implementation** (Feature 1.14)
10. **CSV Import/Export** (Feature 1.16, 2.1)
11. **Frontend Setup** - React, TypeScript, Vite
12. **Frontend Authentication Components**
13. **Frontend Accounts Components**
14. **Frontend Transactions Components**
15. **Frontend Dashboard Components**
16. **Frontend Budgets Components**
17. **Frontend Reports Components**
18. **Integration & Testing**
19. **Docker Deployment**

## Technology Stack Versions
- Django 5.0+
- Django REST Framework 3.15+
- SimpleJWT 5.3+
- MySQL 8.0+
- React 18+
- TypeScript 5.0+
- Vite 5.0+
- Tailwind CSS 3.4+
- Recharts 2.10+
- Axios 1.6+
- Pytest 8.0+
- Jest 29.0+
- React Testing Library 14.0+

## Next Steps
1. Create the folder structure
2. Write initial backend test files following TDD.md
3. Implement backend models and serializers
4. Create API endpoints
5. Write frontend tests
6. Implement frontend components
7. Create API documentation
8. Write comprehensive README
9. Set up Docker configuration
10. Run full test suite