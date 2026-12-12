"""Event catalogue rules: unique codes, search, seats."""
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import func, select, update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import clock
from app.domain import BookingStatus
from app.errors import ConflictError, NotFoundError, ValidationAppError
from app.models import Booking, Event
from app.schemas import EventCreate, EventUpdate


@dataclass
class EventFilters:
    name: str | None = None
    venue: str | None = None
    category: str | None = None
    date_from: datetime | None = None
    date_to: datetime | None = None
    min_price: float | None = None
    max_price: float | None = None
    include_past: bool = False

    def validate(self) -> None:
        if self.date_from and self.date_to and self.date_from > self.date_to:
            raise ValidationAppError("date_from must not be after date_to.")
        if self.min_price is not None and self.max_price is not None and self.min_price > self.max_price:
            raise ValidationAppError("min_price must not be greater than max_price.")


class EventService:
    def __init__(self, db: Session):
        self._db = db

    # ----- queries -----
    def get(self, event_id: int) -> Event:
        event = self._db.get(Event, event_id)
        if event is None:
            raise NotFoundError("Event not found.", code="event_not_found")
        return event

    def list_upcoming(self) -> list[Event]:
        return self.search(EventFilters())

    def search(self, filters: EventFilters) -> list[Event]:
        filters.validate()
        query = select(Event)
        if not filters.include_past:
            query = query.where(Event.starts_at > clock.utcnow())
        if filters.name:
            query = query.where(func.lower(Event.name).contains(filters.name.strip().lower()))
        if filters.venue:
            query = query.where(func.lower(Event.venue).contains(filters.venue.strip().lower()))
        if filters.category:
            query = query.where(Event.category == filters.category)
        if filters.date_from:
            query = query.where(Event.starts_at >= filters.date_from)
        if filters.date_to:
            query = query.where(Event.starts_at <= filters.date_to)
        if filters.min_price is not None:
            query = query.where(Event.ticket_price >= filters.min_price)
        if filters.max_price is not None:
            query = query.where(Event.ticket_price <= filters.max_price)
        return list(self._db.scalars(query.order_by(Event.starts_at, Event.id)))

    # ----- commands -----
    def create(self, data: EventCreate) -> Event:
        self._ensure_code_free(data.code)
        event = Event(
            code=data.code,
            name=data.name,
            venue=data.venue,
            category=data.category.value,
            starts_at=data.starts_at,
            ticket_price=data.ticket_price,
            total_seats=data.seats_available,
            seats_available=data.seats_available,
        )
        self._db.add(event)
        self._commit_unique()
        return event

    def update(self, event_id: int, data: EventUpdate) -> Event:
        event = self.get(event_id)
        changes = data.model_dump(exclude_unset=True)
        if not changes:
            raise ValidationAppError("Provide at least one field to update.")
        if any(value is None for value in changes.values()):
            raise ValidationAppError("Fields cannot be set to null.")
        if "code" in changes and changes["code"] != event.code:
            self._ensure_code_free(changes["code"])
        if "starts_at" in changes and changes["starts_at"] != event.starts_at:
            if changes["starts_at"] <= clock.utcnow():
                raise ValidationAppError("Event date and time must be in the future.")
        if "category" in changes:
            changes["category"] = changes["category"].value
        for field, value in changes.items():
            setattr(event, field, value)
        self._commit_unique()
        return event

    def delete(self, event_id: int) -> None:
        event = self.get(event_id)
        has_active_bookings = self._db.scalar(
            select(func.count(Booking.id)).where(
                Booking.event_id == event.id, Booking.status == BookingStatus.CONFIRMED.value
            )
        )
        if has_active_bookings:
            raise ConflictError(
                "This event has confirmed bookings and can't be deleted.", code="event_has_bookings"
            )
        self._db.delete(event)
        self._db.commit()

    def add_seats(self, event_id: int, seats: int) -> Event:
        self.get(event_id)
        # Atomic increment: safe against concurrent bookings.
        self._db.execute(
            update(Event)
            .where(Event.id == event_id)
            .values(
                seats_available=Event.seats_available + seats,
                total_seats=Event.total_seats + seats,
            )
        )
        self._db.commit()
        return self.get(event_id)

    # ----- helpers -----
    def _ensure_code_free(self, code: str) -> None:
        if self._db.scalar(select(Event.id).where(Event.code == code)) is not None:
            raise ConflictError(f"An event with code '{code}' already exists.", code="duplicate_event_code")

    def _commit_unique(self) -> None:
        try:
            self._db.commit()
        except IntegrityError:  # the DB unique index is the final safety net
            self._db.rollback()
            raise ConflictError("An event with this code already exists.", code="duplicate_event_code")
