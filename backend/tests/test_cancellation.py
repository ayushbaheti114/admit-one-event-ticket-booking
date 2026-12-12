from tests.conftest import in_hours


def book(client, headers, event_id, tickets=2):
    response = client.post(f"/api/events/{event_id}/book", json={"tickets": tickets}, headers=headers)
    assert response.status_code == 201, response.text
    return response.json()


def cancel(client, headers, booking_id):
    return client.post(f"/api/bookings/{booking_id}/cancel", headers=headers)


def test_owner_cancels_and_seats_are_returned(client, user_headers, make_event, seats_of):
    event = make_event(seats_available=10)
    booking = book(client, user_headers, event["id"], 4)
    assert seats_of(event["id"]) == 6
    response = cancel(client, user_headers, booking["id"])
    assert response.status_code == 200
    assert response.json()["status"] == "cancelled"
    assert response.json()["cancelled_at"]
    assert response.json()["can_cancel"] is False
    assert seats_of(event["id"]) == 10


def test_only_the_booking_owner_can_cancel(client, user_headers, other_user_headers, admin_headers, make_event, seats_of):
    event = make_event(seats_available=10)
    booking = book(client, user_headers, event["id"], 2)
    for intruder in (other_user_headers, admin_headers):
        response = cancel(client, intruder, booking["id"])
        assert response.status_code == 403
        assert response.json()["error"]["code"] == "not_booking_owner"
    assert seats_of(event["id"]) == 8
    assert client.get("/api/bookings/me", headers=user_headers).json()[0]["status"] == "confirmed"


def test_booking_cannot_be_cancelled_twice_and_seats_are_not_double_returned(client, user_headers, make_event, seats_of):
    event = make_event(seats_available=10)
    booking = book(client, user_headers, event["id"], 3)
    cancel(client, user_headers, booking["id"])
    again = cancel(client, user_headers, booking["id"])
    assert again.status_code == 409
    assert again.json()["error"]["code"] == "already_cancelled"
    assert seats_of(event["id"]) == 10


def test_cannot_cancel_after_event_has_started(client, user_headers, make_event, set_event_start, seats_of):
    event = make_event(seats_available=10)
    booking = book(client, user_headers, event["id"], 2)
    set_event_start(event["id"], in_hours(-1))
    response = cancel(client, user_headers, booking["id"])
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "event_started"
    assert seats_of(event["id"]) == 8
    assert client.get("/api/bookings/me", headers=user_headers).json()[0]["can_cancel"] is False


def test_cancel_unknown_booking_is_404(client, user_headers):
    assert cancel(client, user_headers, 999).status_code == 404


def test_cancel_requires_login(client, user_headers, make_event):
    event = make_event()
    booking = book(client, user_headers, event["id"])
    assert client.post(f"/api/bookings/{booking['id']}/cancel").status_code == 401


def test_cancelled_booking_stays_in_history(client, user_headers, make_event):
    event = make_event()
    booking = book(client, user_headers, event["id"])
    cancel(client, user_headers, booking["id"])
    mine = client.get("/api/bookings/me", headers=user_headers).json()
    assert [b["status"] for b in mine] == ["cancelled"]


def test_can_cancel_flag_is_true_for_upcoming_confirmed_booking(client, user_headers, make_event):
    event = make_event()
    book(client, user_headers, event["id"])
    assert client.get("/api/bookings/me", headers=user_headers).json()[0]["can_cancel"] is True
