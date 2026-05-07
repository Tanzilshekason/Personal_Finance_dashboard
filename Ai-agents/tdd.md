# TDD Specification: Personal Finance Dashboard

This document serves as the single source of truth for the Test-Driven Development (TDD) approach for the Personal Finance Dashboard, based on the requirements defined in `features.md`.

---

## Feature: 1.1 User Registration

### Test Cases
- **Unit**: Model creation with valid email and password.
- **Integration**: Client POST to registration endpoint creates user and returns success.

### Edge Cases
- Duplicate email registration.
- Invalid email format strings.
- Very weak or empty password strings.
- Missing one or more fields.

### Expected Failures
- Registration fails if the user account already exists.
- Return 400 error when payload data is incomplete or invalid.

### Test Data
- **Valid**: `{"email": "test@example.com", "password": "SecurePassword1!"}`
- **Invalid**: `{"email": "not_an_email", "password": "12"}`
- **Boundary**: `email` string with 255 characters.

### Pytest Test Code
```python
import pytest
from django.contrib.auth import get_user_model

User = get_user_model()

@pytest.mark.django_db
class TestUserRegistration:
    def test_successful_registration(self, client):
        payload = {"email": "newuser@example.com", "password": "StrongPassword123!"}
        response = client.post("/api/auth/register/", data=payload, content_type="application/json")
        assert response.status_code == 201
        assert User.objects.filter(email="newuser@example.com").exists()

    def test_duplicate_email_fails(self, client):
        User.objects.create_user(email="exist@example.com", password="password")
        payload = {"email": "exist@example.com", "password": "StrongPassword123!"}
        response = client.post("/api/auth/register/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_invalid_email_format(self, client):
        payload = {"email": "invalidemail", "password": "password123"}
        response = client.post("/api/auth/register/", data=payload, content_type="application/json")
        assert response.status_code == 400
```

---

## Feature: 1.2 User Login & Session Management

### Test Cases
- **Unit**: Token generation / session creation logic on valid credentials.
- **Integration**: End-to-end login flow using API to receive auth token or session cookie.

### Edge Cases
- Login with incorrect password.
- Login with a non-existent email.
- Session persistence testing (browser restart mock).
- Expired or tampered session token requests.

### Expected Failures
- Login fails for invalid credentials returning 401 Unauthorized.

### Test Data
- **Valid**: Existing user DB state + matching payload.
- **Invalid**: Existing user DB state + wrong password.

### Pytest Test Code
```python
import pytest
from django.contrib.auth import get_user_model

User = get_user_model()

@pytest.mark.django_db
class TestUserLogin:
    @pytest.fixture
    def test_user(self):
        return User.objects.create_user(email="login@example.com", password="CorrectPassword123!")

    def test_successful_login(self, client, test_user):
        payload = {"email": "login@example.com", "password": "CorrectPassword123!"}
        response = client.post("/api/auth/login/", data=payload, content_type="application/json")
        assert response.status_code == 200
        assert "token" in response.json() or "sessionid" in response.cookies

    def test_invalid_credentials(self, client, test_user):
        payload = {"email": "login@example.com", "password": "WrongPassword!"}
        response = client.post("/api/auth/login/", data=payload, content_type="application/json")
        assert response.status_code == 401
```

---

## Feature: 1.3 User Logout

### Test Cases
- **Unit**: Session invalidation logic.
- **Integration**: Hitting logout endpoint clears token/cookie.

### Edge Cases
- Logout requests without an active session/token.
- Trying to access protected route with the old token after logout.

### Expected Failures
- Using an invalidated session token should yield 401.

### Test Data
- **Valid**: User logged in with active session.
- **Invalid**: No session attached.

### Pytest Test Code
```python
import pytest

@pytest.mark.django_db
class TestUserLogout:
    def test_successful_logout(self, client, django_user_model):
        user = django_user_model.objects.create_user(email="logout@foo.com", password="pw")
        client.force_login(user)
        
        response = client.post("/api/auth/logout/")
        assert response.status_code == 200
        # Verify subsequent requests are unauthorized
        protected_response = client.get("/api/user/profile/")
        assert protected_response.status_code == 401
```

---

## Feature: 1.4 Create Transaction

### Test Cases
- **Unit**: DB structure stores fields accurately and handles foreign keys correctly.
- **Integration**: Submitting valid transaction payload updates total account balance.

### Edge Cases
- Missing transaction amount.
- Negative or invalid numeric amount formats (e.g., strings).
- Non-existent `account_id` provided.
- Extreme dates (far future or deep past).

### Expected Failures
- Fails with 400 Bad Request on missing fields.
- Fails with 404 Not Found if `account_id` doesn't exist or isn't owned by user.

### Test Data
- **Valid**: `{"amount": 100.50, "date": "2026-05-03", "category": "Food", "description": "Lunch", "account_id": 1}`
- **Invalid**: `{"amount": "abc", "account_id": 999}`

### Pytest Test Code
```python
import pytest

@pytest.mark.django_db
class TestCreateTransaction:
    def test_create_valid_transaction(self, client, test_user, test_account):
        client.force_login(test_user)
        payload = {
            "amount": 50.00,
            "date": "2026-05-03",
            "category": "Groceries",
            "description": "Walmart",
            "account_id": test_account.id
        }
        response = client.post("/api/transactions/", data=payload, content_type="application/json")
        assert response.status_code == 201
        assert response.json()["amount"] == '50.00'

    def test_create_transaction_invalid_account(self, client, test_user):
        client.force_login(test_user)
        payload = {"amount": 50.0, "account_id": 9999} # Non-existent account
        response = client.post("/api/transactions/", data=payload, content_type="application/json")
        assert response.status_code in [400, 404]
```

---

## Feature: 1.5 Edit/Delete Transaction

### Test Cases
- **Integration**: Updating transaction amount reflects on the account balance recalculation.
- **Integration**: `DELETE` request completely removes the record.

### Edge Cases
- Attempting to update or delete a transaction belonging to another user.
- Deleting an already deleted record (idempotency test).
- Partial updates (e.g., only updating amount).

### Expected Failures
- Accessing a transaction ID that does not exist returns 404.
- Cross-user modifications should return 403 Forbidden.

### Test Data
- **Valid**: Existing `transaction_id`. Payload: `{"amount": 200}`.
- **Invalid**: Foreign user's `transaction_id`.

### Pytest Test Code
```python
import pytest

@pytest.mark.django_db
class TestEditDeleteTransaction:
    def test_update_transaction(self, client, test_user, test_transaction):
        client.force_login(test_user)
        payload = {"amount": 150.00}
        response = client.patch(f"/api/transactions/{test_transaction.id}/", data=payload, content_type="application/json")
        assert response.status_code == 200
        assert response.json()["amount"] == '150.00'

    def test_delete_transaction(self, client, test_user, test_transaction):
        client.force_login(test_user)
        response = client.delete(f"/api/transactions/{test_transaction.id}/")
        assert response.status_code == 204
        # Validate removal
        check = client.get(f"/api/transactions/{test_transaction.id}/")
        assert check.status_code == 404
```

---

## Feature: 1.6 Transaction Listing

### Test Cases
- **Integration**: Retrieve user's transaction list in descending chronological order.

### Edge Cases
- Result set has 0 transactions (returns empty list).
- Multiple transactions with the exact same timestamp (ordering fallback like ID).
- Pagination handling for large datasets (>100 items).

### Expected Failures
- Request without authentication token should yield 401.

### Test Data
- **Valid**: User with 3 predefined transactions at varying dates.

### Pytest Test Code
```python
import pytest

@pytest.mark.django_db
class TestTransactionListing:
    def test_list_ordered_transactions(self, client, test_user, bulk_transactions):
        client.force_login(test_user)
        response = client.get("/api/transactions/")
        assert response.status_code == 200
        data = response.json()
        assert len(data) > 0
        # Ensure descending order setup is honored
        dates = [item["date"] for item in data]
        assert dates == sorted(dates, reverse=True)

    def test_unauthorized_listing(self, client):
        response = client.get("/api/transactions/")
        assert response.status_code == 401
```

---

## Feature: 1.7 & 1.8 Account Creation and Balance Calculation

### Test Cases
- **Unit**: Compute balance method aggregates `transactions` accurately.
- **Integration**: Create account successful. Checking account retrieves its real-time computed balance.

### Edge Cases
- Account created with whitespace in names.
- Zero transactions yield a balance of 0.
- Massive count of transactions.

### Expected Failures
- Duplicate account name per user returns bad request.

### Test Data
- **Valid**: `{"account_name": "Checking", "account_type": "Bank"}`
- **Edge**: `account_type` not within predefined enum choices.

### Pytest Test Code
```python
import pytest

@pytest.mark.django_db
class TestAccountManagement:
    def test_create_account(self, client, test_user):
        client.force_login(test_user)
        payload = {"account_name": "Main Checking", "account_type": "BANK"}
        response = client.post("/api/accounts/", data=payload, content_type="application/json")
        assert response.status_code == 201
        assert response.json()["account_name"] == "Main Checking"

    def test_balance_calculation(self, client, test_user, test_account_with_transactions):
        client.force_login(test_user)
        response = client.get(f"/api/accounts/{test_account_with_transactions.id}/")
        assert response.status_code == 200
        # Assuming test_account_with_transactions has +100 and -20 attached
        assert response.json()["balance"] == '80.00'
```

---

## Feature: 1.9 Transfer Between Accounts

### Test Cases
- **Unit**: Transfer logic encapsulates standard DB Transaction atomicity (all-or-none rollback).
- **Integration**: Endpoint generates a credit record in destination and debit in source.

### Edge Cases
- Same account used for `source` and `destination`.
- Insufficient balance (if overdraft logic is configured).
- Amount is zero or negative.

### Expected Failures
- If one insert fails, both should be rolled back.
- Status code 400 when transferring to non-owned or non-existent account.

### Pytest Test Code
```python
import pytest

@pytest.mark.django_db
class TestAccountTransfers:
    def test_successful_transfer(self, client, test_user, account_a, account_b):
        client.force_login(test_user)
        payload = {
            "source_account_id": account_a.id,
            "destination_account_id": account_b.id,
            "amount": 50.00,
            "date": "2026-05-03"
        }
        response = client.post("/api/transfers/", data=payload, content_type="application/json")
        assert response.status_code == 201
        
        # Verify changes
        assert client.get(f"/api/accounts/{account_a.id}/").json()["balance"] == '-50.00'
        assert client.get(f"/api/accounts/{account_b.id}/").json()["balance"] == '50.00'

    def test_same_account_transfer_fails(self, client, test_user, account_a):
        client.force_login(test_user)
        payload = {
            "source_account_id": account_a.id,
            "destination_account_id": account_a.id,
            "amount": 50.00,
            "date": "2026-05-03"
        }
        response = client.post("/api/transfers/", data=payload, content_type="application/json")
        assert response.status_code == 400
```

---

## Feature: 1.10 Dashboard Summary

### Test Cases
- **Integration**: Provides total balance, monthly income, and monthly expenses values.

### Edge Cases
- No transactions in the current month (fallback defaults to 0).
- Boundary conditions (timezone overlap, leap year end-of-month).

### Expected Failures
- Unauthenticated query fails.

### Pytest Test Code
```python
import pytest

@pytest.mark.django_db
class TestDashboardSummary:
    def test_dashboard_aggregation(self, client, test_user, test_current_month_transactions):
        client.force_login(test_user)
        response = client.get("/api/dashboard/summary/")
        assert response.status_code == 200
        
        data = response.json()
        assert "total_balance" in data
        assert "monthly_income" in data
        assert "monthly_expenses" in data
```

---

## Feature: 1.13 Budget Management & Alerts

### Test Cases
- **Integration**: Create budget map for a given category.
- **Unit**: Verify a flag is triggered when transaction insertions cross budget limits.

### Edge Cases
- Exact budget boundary match.
- Zero or negative budgets.
- Transactions exist before the budget rule was created.

### Expected Failures
- Overwriting budget with invalid numbers.

### Pytest Test Code
```python
import pytest

@pytest.mark.django_db
class TestBudgetManagement:
    def test_create_budget(self, client, test_user):
        client.force_login(test_user)
        payload = {"category": "Entertainment", "budget_amount": 200.0}
        response = client.post("/api/budgets/", data=payload, content_type="application/json")
        assert response.status_code == 201

    def test_budget_alert_flag(self, client, test_user, test_account):
        client.force_login(test_user)
        # Set budget 100
        client.post("/api/budgets/", json={"category": "Food", "budget_amount": 100.0})
        # Overspend
        client.post("/api/transactions/", json={
            "amount": 150.0, "category": "Food", "account_id": test_account.id, "date": "2026-05-01"
        })
        
        budgets_req = client.get("/api/budgets/")
        food_budget = next(b for b in budgets_req.json() if b["category"] == "Food")
        assert food_budget["alert_exceeded"] is True
```

---

## Feature: 1.16 & 2.1 CSV Import/Export

### Test Cases
- **Integration**: Export endpoint returns valid CSV file response (`text/csv`).
- **Integration**: Import endpoint ingests valid CSV resulting in new `Transaction` objects.

### Edge Cases
- Import with malformed CSV headers.
- Import containing special characters/HTML tags.
- Export when the user has 0 transactions.

### Expected Failures
- Payload rejecting CSV format errors or non-CSV mime-types.

### Pytest Test Code
```python
import pytest
from django.core.files.uploadedfile import SimpleUploadedFile

@pytest.mark.django_db
class TestCSVFeatures:
    def test_export_csv(self, client, test_user, bulk_transactions):
        client.force_login(test_user)
        response = client.get("/api/transactions/export/")
        assert response.status_code == 200
        assert response["Content-Type"] == "text/csv"
        assert b"amount" in response.content

    def test_import_csv(self, client, test_user, test_account):
        client.force_login(test_user)
        csv_content = b"date,amount,category,description\n2026-05-01,100.00,Salary,Paycheck\n"
        csv_file = SimpleUploadedFile("data.csv", csv_content, content_type="text/csv")
        
        response = client.post(f"/api/transactions/import/?account_id={test_account.id}", {"file": csv_file})
        assert response.status_code == 201
        
        # Verify transaction loaded
        assert client.get("/api/transactions/").json()[0]["amount"] == '100.00'
```
