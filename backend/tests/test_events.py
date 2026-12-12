from tests.conftest import event_payload, in_hours


def test_admin_creates_event(client, admin_headers):
    response = client.post("/api/events", json=event_payload(code="jazz-1"), headers=admin_headers)
    assert response.status_code == 201
    body = response.json()
    assert body["code"] == "JAZZ-1"  # normalised to upper case
    assert body["seats_available"] == body["total_seats"] == 10
    assert body["has_started"] is False and body["is_sold_out"] is False


def test_regular_user_cannot_create_event(client, user_headers):
    response = client.post("/api/events", json=event_payload(), headers=user_headers)
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "admin_only"


def test_duplicate_event_code_is_rejected_on_create(client, admin_headers, make_event):
    make_event(code="DUP-1")
    response = client.post("/api/events", json=event_payload(code="dup-1", name="Other"), headers=admin_headers)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "duplicate_event_code"
    assert "DUP-1" in response.json()["error"]["message"]


def test_duplicate_event_code_is_rejected_on_update(client, admin_headers, make_event):
    make_event(code="A-1")
    second = make_event(code="B-1")
    response = client.put(f"/api/events/{second['id']}", json={"code": "A-1"}, headers=admin_headers)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "duplicate_event_code"


def test_update_keeping_own_code_is_allowed(client, admin_headers, make_event):
    event = make_event(code="KEEP-1")
    response = client.put(
        f"/api/events/{event['id']}", json={"code": "KEEP-1", "name": "Renamed"}, headers=admin_headers
    )
    assert response.status_code == 200
    assert response.json()["name"] == "Renamed"


import pytest


@pytest.mark.parametrize(
    "overrides",
    [
        {"ticket_price": -1},
        {"category": "karaoke"},
        {"seats_available": 0},
        {"seats_available": 2.5},
        {"name": "   "},
        {"code": "bad code!"},
        {"starts_at": "not-a-date"},
    ],
)
def test_create_validates_input(client, admin_headers, overrides):
    response = client.post("/api/events", json=event_payload(**overrides), headers=admin_headers)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_create_rejects_past_date(client, admin_headers):
    response = client.post(
        "/api/events", json=event_payload(starts_at=in_hours(-1).isoformat()), headers=admin_headers
    )
    assert response.status_code == 422
    assert "future" in response.json()["error"]["message"]


def test_create_requires_all_fields(client, admin_headers):
    response = client.post("/api/events", json={"name": "Only a name"}, headers=admin_headers)
    assert response.status_code == 422


def test_list_shows_only_upcoming_events_soonest_first(client, user_headers, make_event, insert_event):
    later = make_event(code="LATER", starts_at=in_hours(100).isoformat())
    sooner = make_event(code="SOONER", starts_at=in_hours(10).isoformat())
    insert_event(code="GONE")
    response = client.get("/api/events", headers=user_headers)
    assert [e["id"] for e in response.json()] == [sooner["id"], later["id"]]


def test_get_event_by_id_and_404(client, user_headers, make_event):
    event = make_event()
    assert client.get(f"/api/events/{event['id']}", headers=user_headers).json()["code"] == "EVT-001"
    missing = client.get("/api/events/999", headers=user_headers)
    assert missing.status_code == 404
    assert missing.json()["error"]["code"] == "event_not_found"


def test_admin_partial_update(client, admin_headers, make_event):
    event = make_event()
    response = client.put(
        f"/api/events/{event['id']}",
        json={"ticket_price": 40, "category": "comedy"},
        headers=admin_headers,
    )
    body = response.json()
    assert response.status_code == 200
    assert (body["ticket_price"], body["category"], body["venue"]) == (40, "comedy", "Blue Room")


def test_update_requires_admin(client, user_headers, make_event):
    event = make_event()
    response = client.put(f"/api/events/{event['id']}", json={"name": "Hack"}, headers=user_headers)
    assert response.status_code == 403


def test_update_cannot_change_seats_directly(client, admin_headers, make_event):
    event = make_event()
    response = client.put(f"/api/events/{event['id']}", json={"seats_available": 999}, headers=admin_headers)
    assert response.status_code == 422


@pytest.mark.parametrize("body", [{}, {"name": None}])
def test_update_rejects_empty_or_null(client, admin_headers, make_event, body):
    event = make_event()
    assert client.put(f"/api/events/{event['id']}", json=body, headers=admin_headers).status_code == 422


def test_update_rejects_moving_event_into_the_past(client, admin_headers, make_event):
    event = make_event()
    response = client.put(
        f"/api/events/{event['id']}", json={"starts_at": in_hours(-2).isoformat()}, headers=admin_headers
    )
    assert response.status_code == 422


def test_update_404(client, admin_headers):
    assert client.put("/api/events/999", json={"name": "x"}, headers=admin_headers).status_code == 404


def test_admin_deletes_event(client, admin_headers, user_headers, make_event):
    event = make_event()
    assert client.delete(f"/api/events/{event['id']}", headers=admin_headers).status_code == 204
    assert client.get(f"/api/events/{event['id']}", headers=user_headers).status_code == 404


def test_delete_requires_admin(client, user_headers, make_event):
    event = make_event()
    assert client.delete(f"/api/events/{event['id']}", headers=user_headers).status_code == 403


def test_cannot_delete_event_with_confirmed_bookings(client, admin_headers, user_headers, make_event):
    event = make_event()
    client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user_headers)
    response = client.delete(f"/api/events/{event['id']}", headers=admin_headers)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "event_has_bookings"


def test_can_delete_event_whose_bookings_are_all_cancelled(client, admin_headers, user_headers, make_event):
    event = make_event()
    booking = client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user_headers).json()
    client.post(f"/api/bookings/{booking['id']}/cancel", headers=user_headers)
    assert client.delete(f"/api/events/{event['id']}", headers=admin_headers).status_code == 204


def test_delete_404(client, admin_headers):
    assert client.delete("/api/events/999", headers=admin_headers).status_code == 404
