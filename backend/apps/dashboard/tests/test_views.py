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
        # Based on test_current_month_transactions: income=2000, expenses=800
        assert data["monthly_income"] == '2000.00'
        assert data["monthly_expenses"] == '800.00'
        # total_balance should be income - expenses = 1200
        assert data["total_balance"] == '1200.00'

    def test_dashboard_no_transactions(self, client, test_user):
        client.force_login(test_user)
        response = client.get("/api/dashboard/summary/")
        assert response.status_code == 200
        
        data = response.json()
        assert data["total_balance"] == '0.00'
        assert data["monthly_income"] == '0.00'
        assert data["monthly_expenses"] == '0.00'

    def test_dashboard_unauthorized(self, client):
        response = client.get("/api/dashboard/summary/")
        assert response.status_code == 401


@pytest.mark.django_db
class TestCategorySpendingChart:
    def test_category_spending(self, client, test_user, test_current_month_transactions):
        client.force_login(test_user)
        response = client.get("/api/dashboard/category-spending/")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        # Should have categories: Rent, Food
        categories = [item["category"] for item in data]
        assert "Rent" in categories
        assert "Food" in categories

    def test_category_spending_empty(self, client, test_user):
        client.force_login(test_user)
        response = client.get("/api/dashboard/category-spending/")
        assert response.status_code == 200
        assert response.json() == []


@pytest.mark.django_db
class TestIncomeExpenseTrend:
    def test_income_expense_trend(self, client, test_user, test_current_month_transactions):
        client.force_login(test_user)
        response = client.get("/api/dashboard/income-expense-trend/")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list)
        # Should have at least one entry for current month
        assert len(data) >= 1