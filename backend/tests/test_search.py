import pytest

from tests.conftest import in_hours


@pytest.fixture
def catalogue(make_event):
    make_event(code="J1", name="Sunset Jazz Night", venue="Blue Room", category="concert",
               ticket_price=20, starts_at=in_hours(24).isoformat())
    make_event(code="C1", name="React Summit", venue="Grand Hall", category="conference",
               ticket_price=150, starts_at=in_hours(24 * 10).isoformat())
    make_event(code="S1", name="City Derby", venue="Grand Stadium", category="sports",
               ticket_price=60, starts_at=in_hours(24 * 20).isoformat())


def search(client, headers, **params):
    response = client.get("/api/events/search", params=params, headers=headers)
    assert response.status_code == 200, response.text
    return [e["code"] for e in response.json()]


def test_search_by_name_is_partial_and_case_insensitive(client, user_headers, catalogue):
    assert search(client, user_headers, name="jazz") == ["J1"]


def test_search_by_venue(client, user_headers, catalogue):
    assert search(client, user_headers, venue="grand") == ["C1", "S1"]


def test_search_by_category(client, user_headers, catalogue):
    assert search(client, user_headers, category="sports") == ["S1"]


def test_search_by_price_range(client, user_headers, catalogue):
    assert search(client, user_headers, min_price=50, max_price=100) == ["S1"]
    assert search(client, user_headers, max_price=20) == ["J1"]
    assert search(client, user_headers, min_price=150) == ["C1"]


def test_search_by_date_range(client, user_headers, catalogue):
    result = search(client, user_headers, date_from=in_hours(24 * 5).isoformat(), date_to=in_hours(24 * 15).isoformat())
    assert result == ["C1"]


def test_search_filters_combine(client, user_headers, catalogue):
    assert search(client, user_headers, venue="grand", max_price=100) == ["S1"]


def test_search_with_no_match_returns_empty_list(client, user_headers, catalogue):
    assert search(client, user_headers, name="opera") == []


def test_search_without_filters_matches_list(client, user_headers, catalogue):
    assert search(client, user_headers) == ["J1", "C1", "S1"]


def test_search_hides_past_events_unless_asked(client, user_headers, catalogue, insert_event):
    insert_event(code="OLD", name="Old Jazz")
    assert "OLD" not in search(client, user_headers, name="jazz")
    assert "OLD" in search(client, user_headers, name="jazz", include_past="true")


@pytest.mark.parametrize(
    "params",
    [
        {"min_price": 10, "max_price": 5},
        {"min_price": -1},
        {"category": "karaoke"},
    ],
)
def test_search_rejects_invalid_filters(client, user_headers, params):
    assert client.get("/api/events/search", params=params, headers=user_headers).status_code == 422


def test_search_rejects_reversed_date_range(client, user_headers):
    response = client.get(
        "/api/events/search",
        params={"date_from": in_hours(48).isoformat(), "date_to": in_hours(24).isoformat()},
        headers=user_headers,
    )
    assert response.status_code == 422


def test_search_requires_login(client):
    assert client.get("/api/events/search").status_code == 401
