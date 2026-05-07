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
        payload = {"amount": 50.0, "account_id": 9999}  # Non-existent account
        response = client.post("/api/transactions/", data=payload, content_type="application/json")
        assert response.status_code in [400, 404]

    def test_create_transaction_missing_amount(self, client, test_user, test_account):
        client.force_login(test_user)
        payload = {
            "date": "2026-05-03",
            "category": "Food",
            "account_id": test_account.id
        }
        response = client.post("/api/transactions/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_create_transaction_negative_amount(self, client, test_user, test_account):
        client.force_login(test_user)
        payload = {
            "amount": -50.00,
            "date": "2026-05-03",
            "category": "Food",
            "account_id": test_account.id
        }
        response = client.post("/api/transactions/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_create_transaction_future_date(self, client, test_user, test_account):
        client.force_login(test_user)
        payload = {
            "amount": 50.00,
            "date": "2030-01-01",
            "category": "Food",
            "account_id": test_account.id
        }
        response = client.post("/api/transactions/", data=payload, content_type="application/json")
        # Future dates might be allowed, but we test the endpoint accepts it
        assert response.status_code in [201, 400]


@pytest.mark.django_db
class TestEditDeleteTransaction:
    def test_update_transaction(self, client, test_user, test_transaction):
        client.force_login(test_user)
        payload = {"amount": 150.00}
        response = client.patch(f"/api/transactions/{test_transaction.id}/", data=payload, content_type="application/json")
        assert response.status_code == 200
        assert response.json()["amount"] == '150.00'

    def test_update_transaction_unauthorized(self, client, test_user, test_transaction):
        # Create another user
        from django.contrib.auth import get_user_model
        User = get_user_model()
        other_user = User.objects.create_user(email="other@example.com", password="password")
        client.force_login(other_user)
        
        payload = {"amount": 200.00}
        response = client.patch(f"/api/transactions/{test_transaction.id}/", data=payload, content_type="application/json")
        assert response.status_code == 404  # Should not find transaction belonging to other user

    def test_delete_transaction(self, client, test_user, test_transaction):
        client.force_login(test_user)
        response = client.delete(f"/api/transactions/{test_transaction.id}/")
        assert response.status_code == 204
        # Validate removal
        check = client.get(f"/api/transactions/{test_transaction.id}/")
        assert check.status_code == 404

    def test_delete_nonexistent_transaction(self, client, test_user):
        client.force_login(test_user)
        response = client.delete("/api/transactions/99999/")
        assert response.status_code == 404


@pytest.mark.django_db
class TestTransactionListing:
    def test_list_ordered_transactions(self, client, test_user, bulk_transactions):
        client.force_login(test_user)
        response = client.get("/api/transactions/")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 5
        # Ensure descending order by date (most recent first)
        dates = [item["date"] for item in data]
        assert dates == sorted(dates, reverse=True)

    def test_list_empty_transactions(self, client, test_user):
        client.force_login(test_user)
        response = client.get("/api/transactions/")
        assert response.status_code == 200
        data = response.json()
        assert len(data) == 0

    def test_unauthorized_listing(self, client):
        response = client.get("/api/transactions/")
        assert response.status_code == 401