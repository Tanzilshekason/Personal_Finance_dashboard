# 📄 API Endpoints: Personal Finance Dashboard

This document lists all available API endpoints for the Personal Finance Dashboard application.

## Base URL
All endpoints are prefixed with `/api/`

## Authentication
All endpoints (except registration and login) require JWT authentication via Bearer token.

### 1. Authentication Endpoints (`/api/auth/`)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/api/auth/register/` | User registration | `{ "email": "user@example.com", "password": "password123", "first_name": "John", "last_name": "Doe" }` | `{ "user": { ... }, "access": "jwt_token", "refresh": "refresh_token" }` |
| POST | `/api/auth/login/` | User login | `{ "email": "user@example.com", "password": "password123" }` | `{ "user": { ... }, "access": "jwt_token", "refresh": "refresh_token" }` |
| POST | `/api/auth/logout/` | User logout (blacklist refresh token) | `{ "refresh": "refresh_token" }` | `{ "message": "Successfully logged out" }` |
| POST | `/api/auth/refresh/` | Refresh access token | `{ "refresh": "refresh_token" }` | `{ "access": "new_jwt_token" }` |
| GET | `/api/auth/profile/` | Get user profile | - | `{ "id": 1, "email": "...", "first_name": "...", "last_name": "...", "date_joined": "..." }` |
| PATCH | `/api/auth/profile/` | Update user profile | `{ "first_name": "New", "last_name": "Name" }` | Updated user object |

### 2. Accounts Management (`/api/accounts/`)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/accounts/` | List all accounts | - | `[ { "id": 1, "name": "Savings", "account_type": "BANK", "balance": 5000.00, "currency": "USD", ... } ]` |
| POST | `/api/accounts/` | Create new account | `{ "name": "Savings", "account_type": "BANK", "initial_balance": 1000, "currency": "USD" }` | Created account object |
| GET | `/api/accounts/{id}/` | Get account details | - | Account object |
| PATCH | `/api/accounts/{id}/` | Update account | `{ "name": "Updated Name" }` | Updated account object |
| DELETE | `/api/accounts/{id}/` | Delete account | - | 204 No Content |
| GET | `/api/accounts/{id}/balance/` | Get account balance | - | `{ "balance": 5000.00 }` |

### 3. Transactions Management (`/api/transactions/`)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/transactions/` | List transactions (with filters) | Query params: `?account=1&category=Food&transaction_type=EXPENSE&start_date=2024-01-01&end_date=2024-12-31&page=1&page_size=20` | Paginated response with transactions |
| POST | `/api/transactions/` | Create transaction | `{ "amount": 100.00, "category": "Food", "description": "Groceries", "transaction_type": "EXPENSE", "date": "2024-01-15", "account_id": 1 }` | Created transaction object |
| GET | `/api/transactions/{id}/` | Get transaction details | - | Transaction object |
| PATCH | `/api/transactions/{id}/` | Update transaction | `{ "amount": 120.00, "description": "Updated" }` | Updated transaction object |
| DELETE | `/api/transactions/{id}/` | Delete transaction | - | 204 No Content |
| POST | `/api/transactions/transfer/` | Transfer between accounts | `{ "from_account": 1, "to_account": 2, "amount": 500.00, "description": "Transfer", "date": "2024-01-15" }` | `{ "message": "Transfer successful" }` |
| GET | `/api/transactions/export/` | Export transactions as CSV | Query params: `?account=1&start_date=2024-01-01&end_date=2024-12-31` | CSV file download |
| POST | `/api/transactions/import/` | Import transactions from CSV | Form data with `file` field | `{ "imported": 50, "failed": 2 }` |

### 4. Dashboard (`/api/dashboard/`)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/dashboard/summary/` | Get dashboard summary | - | `{ "total_balance": 15000.00, "monthly_income": 5000.00, "monthly_expenses": 3000.00, "recent_transactions_count": 10, "accounts_count": 3 }` |
| GET | `/api/dashboard/category-spending/` | Get category-wise spending | Query params: `?month=1&year=2024&limit=10` | `[ { "category": "Food", "amount": 500.00, "transaction_count": 15 }, ... ]` |
| GET | `/api/dashboard/income-expense-trend/` | Get income/expense trend | Query params: `?months=6` | `[ { "month": "Jan 2024", "income": 5000.00, "expense": 3000.00, "transaction_count": 25 }, ... ]` |

### 5. Budgets Management (`/api/budgets/`)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/budgets/` | List budgets | Query params: `?month=1&year=2024` | `[ { "id": 1, "category": "Food", "budget_amount": 500.00, "spent_amount": 450.00, "remaining_amount": 50.00, "alert_exceeded": false, ... } ]` |
| POST | `/api/budgets/` | Create budget | `{ "category": "Food", "budget_amount": 500.00 }` | Created budget object |
| GET | `/api/budgets/{id}/` | Get budget details | - | Budget object |
| PATCH | `/api/budgets/{id}/` | Update budget | `{ "budget_amount": 600.00 }` | Updated budget object |
| DELETE | `/api/budgets/{id}/` | Delete budget | - | 204 No Content |
| GET | `/api/budgets/alerts/` | Get budget alerts (exceeded budgets) | - | List of budgets with `alert_exceeded: true` |

### 6. Reports (`/api/reports/`)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/api/reports/net-worth/` | Get net worth calculation | - | `{ "total_assets": 20000.00, "total_liabilities": 5000.00, "net_worth": 15000.00, "cash_balance": 5000.00, "total_assets_count": 5, "total_liabilities_count": 2 }` |
| GET | `/api/reports/assets-liabilities/` | List assets and liabilities | - | `[ { "id": 1, "name": "Car", "amount": 15000.00, "type": "ASSET", "description": "Personal vehicle", ... } ]` |
| POST | `/api/reports/assets-liabilities/` | Create asset/liability | `{ "name": "Car Loan", "amount": 10000.00, "type": "LIABILITY", "description": "Auto loan" }` | Created asset/liability object |
| GET | `/api/reports/assets-liabilities/{id}/` | Get asset/liability details | - | Asset/liability object |
| PATCH | `/api/reports/assets-liabilities/{id}/` | Update asset/liability | `{ "amount": 9500.00 }` | Updated object |
| DELETE | `/api/reports/assets-liabilities/{id}/` | Delete asset/liability | - | 204 No Content |
| GET | `/api/reports/financial-report/` | Generate financial report | Query params: `?start_date=2024-01-01&end_date=2024-12-31&format=pdf` | PDF/CSV file download |
| GET | `/api/reports/tax-summary/` | Get tax summary | Query params: `?year=2024` | `{ "total_income": 60000.00, "total_expenses": 35000.00, "taxable_income": 25000.00, "tax_deductions": 5000.00, "estimated_tax": 3000.00 }` |

## Error Responses

All endpoints may return the following error responses:

- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Missing or invalid authentication token
- `403 Forbidden`: User does not have permission
- `404 Not Found`: Resource not found
- `500 Internal Server Error`: Server error

Example error response:
```json
{
  "error": "Invalid credentials",
  "detail": "The provided email or password is incorrect."
}
```

## Pagination

Endpoints that return lists support pagination via query parameters:
- `page`: Page number (default: 1)
- `page_size`: Items per page (default: 20, max: 100)

Paginated response format:
```json
{
  "count": 125,
  "next": "http://localhost:8000/api/transactions/?page=2",
  "previous": null,
  "results": [...]
}
```

## Filtering

Many list endpoints support filtering via query parameters. See individual endpoint documentation for available filters.

## Authentication Header

For authenticated requests, include the JWT token in the Authorization header:
```
Authorization: Bearer <access_token>
```

## Rate Limiting

API is rate-limited to 100 requests per minute per user.

## Versioning

Current API version: v1 (implicit)

## Data Formats

- Dates: ISO 8601 format (`YYYY-MM-DD`)
- Currency amounts: Decimal numbers with 2 decimal places
- Boolean values: `true`/`false`
