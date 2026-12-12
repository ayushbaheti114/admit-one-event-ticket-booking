import pytest


def test_admin_adds_seats(client, admin_headers, make_event):
    event = make_event(seats_available=10)
    response = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 50}, headers=admin_headers)
    assert response.status_code == 200
    assert response.json()["seats_available"] == 60
    assert response.json()["total_seats"] == 60


def test_adding_seats_reopens_a_sold_out_event(client, admin_headers, user_headers, make_event):
    event = make_event(seats_available=1)
    client.post(f"/api/events/{event['id']}/book", json={"tickets": 1}, headers=user_headers)
    response = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 5}, headers=admin_headers)
    assert response.json()["seats_available"] == 5
    assert response.json()["is_sold_out"] is False


def test_regular_user_cannot_add_seats(client, user_headers, make_event):
    event = make_event()
    response = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": 5}, headers=user_headers)
    assert response.status_code == 403


@pytest.mark.parametrize("seats", [0, -5, 1.5, "10", None])
def test_add_seats_validates_amount(client, admin_headers, make_event, seats):
    event = make_event(seats_available=10)
    response = client.post(f"/api/events/{event['id']}/add-seats", json={"seats": seats}, headers=admin_headers)
    assert response.status_code == 422


def test_add_seats_unknown_event(client, admin_headers):
    assert client.post("/api/events/999/add-seats", json={"seats": 5}, headers=admin_headers).status_code == 404
