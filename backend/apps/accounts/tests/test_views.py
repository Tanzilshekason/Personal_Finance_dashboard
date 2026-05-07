import pytest


@pytest.mark.django_db
class TestAccountManagement:
    def test_create_account(self, client, test_user):
        client.force_login(test_user)
        payload = {"account_name": "Main Checking", "account_type": "BANK"}
        response = client.post("/api/accounts/", data=payload, content_type="application/json")
        assert response.status_code == 201
        assert response.json()["account_name"] == "Main Checking"

    def test_create_account_duplicate_name(self, client, test_user):
        client.force_login(test_user)
        payload = {"account_name": "Checking", "account_type": "BANK"}
        response = client.post("/api/accounts/", data=payload, content_type="application/json")
        assert response.status_code == 201
        
        # Try to create another account with same name
        response2 = client.post("/api/accounts/", data=payload, content_type="application/json")
        assert response2.status_code == 400

    def test_create_account_invalid_type(self, client, test_user):
        client.force_login(test_user)
        payload = {"account_name": "Test", "account_type": "INVALID"}
        response = client.post("/api/accounts/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_list_accounts(self, client, test_user, test_account):
        client.force_login(test_user)
        response = client.get("/api/accounts/")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1
        assert any(acc["account_name"] == test_account.account_name for acc in data)

    def test_get_account_detail(self, client, test_user, test_account):
        client.force_login(test_user)
        response = client.get(f"/api/accounts/{test_account.id}/")
        assert response.status_code == 200
        assert response.json()["account_name"] == test_account.account_name

    def test_update_account(self, client, test_user, test_account):
        client.force_login(test_user)
        payload = {"account_name": "Updated Name"}
        response = client.patch(f"/api/accounts/{test_account.id}/", data=payload, content_type="application/json")
        assert response.status_code == 200
        assert response.json()["account_name"] == "Updated Name"

    def test_delete_account(self, client, test_user, test_account):
        client.force_login(test_user)
        response = client.delete(f"/api/accounts/{test_account.id}/")
        assert response.status_code == 204
        # Verify account is deleted
        response2 = client.get(f"/api/accounts/{test_account.id}/")
        assert response2.status_code == 404


@pytest.mark.django_db
class TestAccountBalanceCalculation:
    def test_balance_calculation(self, client, test_user, test_account_with_transactions):
        client.force_login(test_user)
        response = client.get(f"/api/accounts/{test_account_with_transactions.id}/")
        assert response.status_code == 200
        # Assuming test_account_with_transactions has +100 and -20 attached
        assert response.json()["balance"] == '80.00'

    def test_balance_zero_no_transactions(self, client, test_user, test_account):
        client.force_login(test_user)
        response = client.get(f"/api/accounts/{test_account.id}/")
        assert response.status_code == 200
        assert response.json()["balance"] == '0.00'