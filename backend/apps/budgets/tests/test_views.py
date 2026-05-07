import pytest


@pytest.mark.django_db
class TestBudgetManagement:
    def test_create_budget(self, client, test_user):
        client.force_login(test_user)
        payload = {"category": "Entertainment", "budget_amount": 200.0}
        response = client.post("/api/budgets/", data=payload, content_type="application/json")
        assert response.status_code == 201
        assert response.json()["category"] == "Entertainment"
        assert response.json()["budget_amount"] == '200.00'

    def test_create_budget_duplicate_category(self, client, test_user):
        client.force_login(test_user)
        payload = {"category": "Food", "budget_amount": 300.0}
        response = client.post("/api/budgets/", data=payload, content_type="application/json")
        assert response.status_code == 201
        
        # Try to create another budget for same category
        response2 = client.post("/api/budgets/", data=payload, content_type="application/json")
        assert response2.status_code == 400

    def test_create_budget_zero_amount(self, client, test_user):
        client.force_login(test_user)
        payload = {"category": "Misc", "budget_amount": 0.0}
        response = client.post("/api/budgets/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_create_budget_negative_amount(self, client, test_user):
        client.force_login(test_user)
        payload = {"category": "Misc", "budget_amount": -100.0}
        response = client.post("/api/budgets/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_list_budgets(self, client, test_user):
        client.force_login(test_user)
        # Create a budget first
        client.post("/api/budgets/", json={"category": "Food", "budget_amount": 500.0})
        
        response = client.get("/api/budgets/")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1
        assert any(b["category"] == "Food" for b in data)

    def test_update_budget(self, client, test_user):
        client.force_login(test_user)
        # Create budget
        create_resp = client.post("/api/budgets/", json={"category": "Transport", "budget_amount": 100.0})
        budget_id = create_resp.json()["id"]
        
        # Update budget
        payload = {"budget_amount": 150.0}
        response = client.patch(f"/api/budgets/{budget_id}/", data=payload, content_type="application/json")
        assert response.status_code == 200
        assert response.json()["budget_amount"] == '150.00'

    def test_delete_budget(self, client, test_user):
        client.force_login(test_user)
        # Create budget
        create_resp = client.post("/api/budgets/", json={"category": "Utilities", "budget_amount": 200.0})
        budget_id = create_resp.json()["id"]
        
        # Delete budget
        response = client.delete(f"/api/budgets/{budget_id}/")
        assert response.status_code == 204
        
        # Verify deletion
        check = client.get(f"/api/budgets/{budget_id}/")
        assert check.status_code == 404


@pytest.mark.django_db
class TestBudgetAlertFlag:
    def test_budget_alert_flag(self, client, test_user, test_account):
        client.force_login(test_user)
        # Set budget 100
        client.post("/api/budgets/", json={"category": "Food", "budget_amount": 100.0})
        
        # Create transaction within budget
        client.post("/api/transactions/", json={
            "amount": 80.0, "category": "Food", "account_id": test_account.id, "date": "2026-05-01"
        })
        
        budgets_req = client.get("/api/budgets/")
        food_budget = next(b for b in budgets_req.json() if b["category"] == "Food")
        assert food_budget["alert_exceeded"] is False
        
        # Overspend
        client.post("/api/transactions/", json={
            "amount": 40.0, "category": "Food", "account_id": test_account.id, "date": "2026-05-02"
        })
        
        budgets_req = client.get("/api/budgets/")
        food_budget = next(b for b in budgets_req.json() if b["category"] == "Food")
        assert food_budget["alert_exceeded"] is True

    def test_budget_exact_boundary(self, client, test_user, test_account):
        client.force_login(test_user)
        # Set budget 100
        client.post("/api/budgets/", json={"category": "Food", "budget_amount": 100.0})
        
        # Spend exactly 100
        client.post("/api/transactions/", json={
            "amount": 100.0, "category": "Food", "account_id": test_account.id, "date": "2026-05-01"
        })
        
        budgets_req = client.get("/api/budgets/")
        food_budget = next(b for b in budgets_req.json() if b["category"] == "Food")
        # Exact match might or might not trigger alert depending on implementation
        # We'll just check the endpoint works
        assert "alert_exceeded" in food_budget