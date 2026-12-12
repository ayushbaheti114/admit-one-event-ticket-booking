from datetime import timedelta

import jwt

from app import clock
from tests.conftest import ADMIN_EMAIL


def test_register_returns_token_and_user_without_password(client):
    response = client.post(
        "/api/auth/register", json={"name": "Asha", "email": "Asha@Example.com", "password": "password123"}
    )
    assert response.status_code == 201
    body = response.json()
    assert body["access_token"]
    assert body["user"] == {"id": 1, "name": "Asha", "email": "asha@example.com", "role": "user"}
    assert "password" not in response.text


def test_register_duplicate_email_is_rejected_case_insensitively(client):
    payload = {"name": "A", "email": "dup@example.com", "password": "password123"}
    client.post("/api/auth/register", json=payload)
    response = client.post("/api/auth/register", json={**payload, "email": "DUP@example.com"})
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "email_taken"


def test_register_rejects_short_password(client):
    response = client.post("/api/auth/register", json={"name": "A", "email": "a@example.com", "password": "short"})
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_register_rejects_invalid_email(client):
    response = client.post("/api/auth/register", json={"name": "A", "email": "nope", "password": "password123"})
    assert response.status_code == 422


def test_register_cannot_choose_a_role(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "A", "email": "a@example.com", "password": "password123", "role": "admin"},
    )
    assert response.status_code == 422


def test_configured_admin_email_registers_as_admin(client):
    response = client.post(
        "/api/auth/register", json={"name": "Boss", "email": ADMIN_EMAIL, "password": "password123"}
    )
    assert response.json()["user"]["role"] == "admin"


def test_login_success(client):
    client.post("/api/auth/register", json={"name": "A", "email": "a@example.com", "password": "password123"})
    response = client.post("/api/auth/login", json={"email": "A@example.com", "password": "password123"})
    assert response.status_code == 200
    assert response.json()["access_token"]


def test_login_wrong_password_and_unknown_email_look_identical(client):
    client.post("/api/auth/register", json={"name": "A", "email": "a@example.com", "password": "password123"})
    wrong = client.post("/api/auth/login", json={"email": "a@example.com", "password": "wrong-password"})
    unknown = client.post("/api/auth/login", json={"email": "who@example.com", "password": "password123"})
    assert wrong.status_code == unknown.status_code == 401
    assert wrong.json() == unknown.json()


def test_protected_route_requires_token(client):
    response = client.get("/api/events")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "not_authenticated"


def test_garbage_token_is_rejected(client):
    response = client.get("/api/events", headers={"Authorization": "Bearer nonsense"})
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "invalid_token"


def test_expired_token_is_rejected(client, settings):
    expired = jwt.encode(
        {"sub": "1", "exp": clock.utcnow() - timedelta(minutes=1)}, settings.jwt_secret, algorithm="HS256"
    )
    response = client.get("/api/events", headers={"Authorization": f"Bearer {expired}"})
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "token_expired"


def test_me_returns_current_user(client, user_headers):
    response = client.get("/api/auth/me", headers=user_headers)
    assert response.status_code == 200
    assert response.json()["email"] == "user@example.com"
