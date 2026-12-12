from datetime import datetime, timezone

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.deps import get_current_user, get_db, require_admin
from app.domain import Category
from app.models import User
from app.schemas import AddSeatsRequest, BookingOut, BookRequest, EventCreate, EventOut, EventUpdate
from app.services.booking_service import BookingService
from app.services.event_service import EventFilters, EventService

# Every route here requires a valid token; admin-only routes add require_admin.
router = APIRouter(prefix="/api/events", tags=["events"], dependencies=[Depends(get_current_user)])


@router.post("", response_model=EventOut, status_code=status.HTTP_201_CREATED, dependencies=[Depends(require_admin)])
def create_event(body: EventCreate, db: Session = Depends(get_db)):
    return EventService(db).create(body)


@router.get("", response_model=list[EventOut])
def list_events(db: Session = Depends(get_db)):
    """All upcoming events, soonest first."""
    return EventService(db).list_upcoming()


# NOTE: declared before "/{event_id}" so "search" is not parsed as an id.
@router.get("/search", response_model=list[EventOut])
def search_events(
    name: str | None = None,
    venue: str | None = None,
    category: Category | None = None,
    date_from: datetime | None = None,
    date_to: datetime | None = None,
    min_price: float | None = Query(default=None, ge=0),
    max_price: float | None = Query(default=None, ge=0),
    include_past: bool = False,
    db: Session = Depends(get_db),
):
    filters = EventFilters(
        name=name,
        venue=venue,
        category=category.value if category else None,
        date_from=_utc(date_from),
        date_to=_utc(date_to),
        min_price=min_price,
        max_price=max_price,
        include_past=include_past,
    )
    return EventService(db).search(filters)


@router.get("/{event_id}", response_model=EventOut)
def get_event(event_id: int, db: Session = Depends(get_db)):
    return EventService(db).get(event_id)


@router.put("/{event_id}", response_model=EventOut, dependencies=[Depends(require_admin)])
def update_event(event_id: int, body: EventUpdate, db: Session = Depends(get_db)):
    return EventService(db).update(event_id, body)


@router.delete("/{event_id}", status_code=status.HTTP_204_NO_CONTENT, dependencies=[Depends(require_admin)])
def delete_event(event_id: int, db: Session = Depends(get_db)):
    EventService(db).delete(event_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{event_id}/book", response_model=BookingOut, status_code=status.HTTP_201_CREATED)
def book_event(
    event_id: int,
    body: BookRequest,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return BookingService(db).book(user, event_id, body.tickets)


@router.post("/{event_id}/add-seats", response_model=EventOut, dependencies=[Depends(require_admin)])
def add_seats(event_id: int, body: AddSeatsRequest, db: Session = Depends(get_db)):
    return EventService(db).add_seats(event_id, body.seats)


def _utc(value: datetime | None) -> datetime | None:
    """Treat naive query datetimes as UTC."""
    if value is None:
        return None
    return value.replace(tzinfo=timezone.utc) if value.tzinfo is None else value.astimezone(timezone.utc)
