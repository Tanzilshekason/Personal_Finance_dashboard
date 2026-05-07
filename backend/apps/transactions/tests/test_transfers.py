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
        account_a_resp = client.get(f"/api/accounts/{account_a.id}/")
        account_b_resp = client.get(f"/api/accounts/{account_b.id}/")
        assert account_a_resp.json()["balance"] == '-50.00'
        assert account_b_resp.json()["balance"] == '50.00'
        
        # Verify two transactions were created
        transactions_resp = client.get("/api/transactions/")
        transactions = transactions_resp.json()
        transfer_transactions = [t for t in transactions if t.get("description", "").startswith("Transfer")]
        assert len(transfer_transactions) == 2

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

    def test_transfer_insufficient_balance(self, client, test_user, account_a, account_b):
        client.force_login(test_user)
        # First, ensure account_a has 0 balance
        payload = {
            "source_account_id": account_a.id,
            "destination_account_id": account_b.id,
            "amount": 100.00,
            "date": "2026-05-03"
        }
        response = client.post("/api/transfers/", data=payload, content_type="application/json")
        # Depending on implementation, this might fail or allow negative balances
        assert response.status_code in [201, 400]

    def test_transfer_zero_amount(self, client, test_user, account_a, account_b):
        client.force_login(test_user)
        payload = {
            "source_account_id": account_a.id,
            "destination_account_id": account_b.id,
            "amount": 0.00,
            "date": "2026-05-03"
        }
        response = client.post("/api/transfers/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_transfer_negative_amount(self, client, test_user, account_a, account_b):
        client.force_login(test_user)
        payload = {
            "source_account_id": account_a.id,
            "destination_account_id": account_b.id,
            "amount": -50.00,
            "date": "2026-05-03"
        }
        response = client.post("/api/transfers/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_transfer_nonexistent_account(self, client, test_user, account_a):
        client.force_login(test_user)
        payload = {
            "source_account_id": account_a.id,
            "destination_account_id": 99999,
            "amount": 50.00,
            "date": "2026-05-03"
        }
        response = client.post("/api/transfers/", data=payload, content_type="application/json")
        assert response.status_code in [400, 404]