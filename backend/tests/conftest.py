"""Shared fixtures. Each test gets a brand-new SQLite *file* database."""
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.models import Event

ADMIN_EMAIL = "admin@example.com"


@pytest.fixture
def settings(tmp_path):
    return Settings(
        database_url=f"sqlite:///{tmp_path / 'test.db'}",
        jwt_secret="test-secret-key-that-is-long-enough-for-hs256",
        admin_emails=frozenset({ADMIN_EMAIL}),
        password_hash_iterations=1_000,  # fast hashing in tests only
    )


@pytest.fixture
def app(settings):
    application = create_app(settings)
    yield application
    application.state.engine.dispose()


@pytest.fixture
def client(app):
    with TestClient(app) as test_client:
        yield test_client


def in_hours(hours: float) -> datetime:
    return datetime.now(timezone.utc) + timedelta(hours=hours)


def register(client, email="user@example.com", name="Test User", password="password123"):
    response = client.post("/api/auth/register", json={"name": name, "email": email, "password": password})
    assert response.status_code == 201, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


@pytest.fixture
def admin_headers(client):
    return register(client, email=ADMIN_EMAIL, name="Admin")


@pytest.fixture
def user_headers(client):
    return register(client)


@pytest.fixture
def other_user_headers(client):
    return register(client, email="other@example.com", name="Other User")


def event_payload(**overrides):
    payload = {
        "code": "EVT-001",
        "name": "Sunset Jazz Night",
        "venue": "Blue Room",
        "category": "concert",
        "starts_at": in_hours(48).isoformat(),
        "ticket_price": 25.5,
        "seats_available": 10,
    }
    payload.update(overrides)
    return payload


@pytest.fixture
def make_event(client, admin_headers):
    """Create an event through the API (always in the future)."""

    def _make(**overrides):
        response = client.post("/api/events", json=event_payload(**overrides), headers=admin_headers)
        assert response.status_code == 201, response.text
        return response.json()

    return _make


@pytest.fixture
def insert_event(app):
    """Insert an event straight into the DB: lets tests create events in the past."""

    def _insert(**overrides):
        values = dict(
            code="PAST-001",
            name="Old Show",
            venue="Old Hall",
            category="theatre",
            starts_at=in_hours(-5),
            ticket_price=10.0,
            total_seats=10,
            seats_available=10,
        )
        values.update(overrides)
        with app.state.session_factory() as session:
            event = Event(**values)
            session.add(event)
            session.commit()
            return event.id

    return _insert


@pytest.fixture
def set_event_start(app):
    def _set(event_id: int, starts_at: datetime):
        with app.state.session_factory() as session:
            session.get(Event, event_id).starts_at = starts_at
            session.commit()

    return _set


@pytest.fixture
def seats_of(client, user_headers):
    def _seats(event_id: int) -> int:
        return client.get(f"/api/events/{event_id}", headers=user_headers).json()["seats_available"]

    return _seats
