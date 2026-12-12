import pytest

from tests.conftest import in_hours


def book(client, headers, event_id, tickets):
    return client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)


def test_booking_decreases_seats_and_stores_full_record(client, user_headers, make_event, seats_of):
    event = make_event(ticket_price=25.5, seats_available=10)
    response = book(client, user_headers, event["id"], 3)
    assert response.status_code == 201
    booking = response.json()
    assert booking["tickets"] == 3
    assert booking["ticket_price"] == 25.5
    assert booking["total_price"] == 76.5
    assert booking["status"] == "confirmed"
    assert booking["booked_at"]
    assert booking["event"]["id"] == event["id"]
    assert seats_of(event["id"]) == 7


def test_booking_is_stored_against_the_user(client, user_headers, make_event):
    event = make_event()
    book(client, user_headers, event["id"], 2)
    mine = client.get("/api/bookings/me", headers=user_headers).json()
    assert len(mine) == 1 and mine[0]["tickets"] == 2


def test_total_price_uses_price_at_time_of_booking(client, admin_headers, user_headers, make_event):
    event = make_event(ticket_price=20)
    book(client, user_headers, event["id"], 2)
    client.put(f"/api/events/{event['id']}", json={"ticket_price": 99}, headers=admin_headers)
    booking = client.get("/api/bookings/me", headers=user_headers).json()[0]
    assert booking["ticket_price"] == 20 and booking["total_price"] == 40


def test_total_price_is_rounded_to_cents(client, user_headers, make_event):
    event = make_event(ticket_price=0.1)
    assert book(client, user_headers, event["id"], 3).json()["total_price"] == 0.3


@pytest.mark.parametrize("tickets", [0, -1, 1.5, "2", True, None])
def test_invalid_ticket_counts_are_rejected_and_seats_unchanged(client, user_headers, make_event, seats_of, tickets):
    event = make_event(seats_available=5)
    response = client.post(f"/api/events/{event['id']}/book", json={"tickets": tickets}, headers=user_headers)
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"
    assert seats_of(event["id"]) == 5


def test_missing_tickets_field_is_rejected(client, user_headers, make_event):
    event = make_event()
    assert client.post(f"/api/events/{event['id']}/book", json={}, headers=user_headers).status_code == 422


def test_cannot_book_more_than_available_and_seats_unchanged(client, user_headers, make_event, seats_of):
    event = make_event(seats_available=3)
    response = book(client, user_headers, event["id"], 4)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "insufficient_seats"
    assert "3" in response.json()["error"]["message"]
    assert seats_of(event["id"]) == 3


def test_can_book_exactly_the_remaining_seats_then_event_is_sold_out(client, user_headers, other_user_headers, make_event, seats_of):
    event = make_event(seats_available=4)
    assert book(client, user_headers, event["id"], 4).status_code == 201
    assert seats_of(event["id"]) == 0
    response = book(client, other_user_headers, event["id"], 1)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "sold_out"
    assert client.get(f"/api/events/{event['id']}", headers=user_headers).json()["is_sold_out"] is True


def test_cannot_book_an_event_that_already_started(client, user_headers, insert_event, seats_of):
    event_id = insert_event()
    response = book(client, user_headers, event_id, 1)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "event_started"
    assert seats_of(event_id) == 10


def test_booking_unknown_event_is_404(client, user_headers):
    assert book(client, user_headers, 999, 1).status_code == 404


def test_booking_requires_login(client, make_event):
    event = make_event()
    assert client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}).status_code == 401


def test_two_users_share_the_seats(client, user_headers, other_user_headers, make_event, seats_of):
    event = make_event(seats_available=5)
    book(client, user_headers, event["id"], 2)
    book(client, other_user_headers, event["id"], 3)
    assert seats_of(event["id"]) == 0


def test_my_bookings_lists_only_own_newest_first(client, user_headers, other_user_headers, make_event):
    event = make_event(seats_available=20)
    first = book(client, user_headers, event["id"], 1).json()
    book(client, other_user_headers, event["id"], 1)
    second = book(client, user_headers, event["id"], 2).json()
    mine = client.get("/api/bookings/me", headers=user_headers).json()
    assert [b["id"] for b in mine] == [second["id"], first["id"]]


def test_my_bookings_requires_login(client):
    assert client.get("/api/bookings/me").status_code == 401
