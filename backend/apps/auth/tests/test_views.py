import pytest
from django.contrib.auth import get_user_model

User = get_user_model()


@pytest.mark.django_db
class TestUserRegistration:
    def test_successful_registration(self, client):
        payload = {"email": "newuser@example.com", "password": "StrongPassword123!"}
        response = client.post("/api/auth/register/", data=payload, content_type="application/json")
        print(response.json())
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

    def test_weak_password_fails(self, client):
        payload = {"email": "test@example.com", "password": "123"}
        response = client.post("/api/auth/register/", data=payload, content_type="application/json")
        assert response.status_code == 400

    def test_missing_fields(self, client):
        payload = {"email": "test@example.com"}
        response = client.post("/api/auth/register/", data=payload, content_type="application/json")
        assert response.status_code == 400


@pytest.mark.django_db
class TestUserLogin:
    @pytest.fixture
    def test_user(self):
        return User.objects.create_user(email="login@example.com", password="CorrectPassword123!")

    def test_successful_login(self, client, test_user):
        payload = {"email": "login@example.com", "password": "CorrectPassword123!"}
        response = client.post("/api/auth/login/", data=payload, content_type="application/json")
        assert response.status_code == 200
        assert "access" in response.json()
        assert "refresh" in response.json()

    def test_invalid_credentials(self, client, test_user):
        payload = {"email": "login@example.com", "password": "WrongPassword!"}
        response = client.post("/api/auth/login/", data=payload, content_type="application/json")
        assert response.status_code == 401

    def test_nonexistent_user(self, client):
        payload = {"email": "nonexistent@example.com", "password": "password123"}
        response = client.post("/api/auth/login/", data=payload, content_type="application/json")
        assert response.status_code == 401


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

    def test_logout_without_auth(self, client):
        response = client.post("/api/auth/logout/")
        assert response.status_code == 401