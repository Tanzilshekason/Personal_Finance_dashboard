import pytest
from django.contrib.auth import get_user_model
from apps.accounts.models import Account
from apps.transactions.models import Transaction
from django.utils import timezone

User = get_user_model()


@pytest.fixture
def test_user():
    """Create a test user for authentication."""
    return User.objects.create_user(
        email="testuser@example.com",
        password="TestPassword123!"
    )


@pytest.fixture
def test_account(test_user):
    """Create a test account belonging to test_user."""
    return Account.objects.create(
        user=test_user,
        account_name="Test Account",
        account_type="CASH"
    )


@pytest.fixture
def test_account_with_transactions(test_user):
    """Create a test account with transactions for balance testing."""
    account = Account.objects.create(
        user=test_user,
        account_name="Account with Transactions",
        account_type="BANK"
    )
    
    # Create income transaction
    Transaction.objects.create(
        user=test_user,
        account=account,
        amount=100.00,
        transaction_type="INCOME",
        category="Salary",
        description="Monthly salary",
        date=timezone.now().date()
    )
    
    # Create expense transaction
    Transaction.objects.create(
        user=test_user,
        account=account,
        amount=20.00,
        transaction_type="EXPENSE",
        category="Food",
        description="Lunch",
        date=timezone.now().date()
    )
    
    return account


@pytest.fixture
def test_transaction(test_user, test_account):
    """Create a test transaction."""
    return Transaction.objects.create(
        user=test_user,
        account=test_account,
        amount=50.00,
        transaction_type="EXPENSE",
        category="Groceries",
        description="Weekly groceries",
        date=timezone.now().date()
    )


@pytest.fixture
def bulk_transactions(test_user, test_account):
    """Create multiple transactions for listing tests."""
    transactions = []
    for i in range(5):
        transaction = Transaction.objects.create(
            user=test_user,
            account=test_account,
            amount=10.00 * (i + 1),
            transaction_type="EXPENSE" if i % 2 == 0 else "INCOME",
            category=f"Category {i}",
            description=f"Transaction {i}",
            date=timezone.now().date()
        )
        transactions.append(transaction)
    return transactions


@pytest.fixture
def account_a(test_user):
    """Create a source account for transfers."""
    return Account.objects.create(
        user=test_user,
        account_name="Account A",
        account_type="BANK"
    )


@pytest.fixture
def account_b(test_user):
    """Create a destination account for transfers."""
    return Account.objects.create(
        user=test_user,
        account_name="Account B",
        account_type="CASH"
    )


@pytest.fixture
def test_current_month_transactions(test_user, test_account):
    """Create transactions in the current month for dashboard tests."""
    from datetime import date
    today = date.today()
    
    # Create income this month
    Transaction.objects.create(
        user=test_user,
        account=test_account,
        amount=2000.00,
        transaction_type="INCOME",
        category="Salary",
        description="Monthly salary",
        date=today
    )
    
    # Create expenses this month
    Transaction.objects.create(
        user=test_user,
        account=test_account,
        amount=500.00,
        transaction_type="EXPENSE",
        category="Rent",
        description="Monthly rent",
        date=today
    )
    
    Transaction.objects.create(
        user=test_user,
        account=test_account,
        amount=300.00,
        transaction_type="EXPENSE",
        category="Food",
        description="Groceries",
        date=today
    )
    
    return test_account