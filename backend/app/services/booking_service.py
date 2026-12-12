"""Booking and cancellation rules."""
from sqlalchemy import select, update
from sqlalchemy.orm import Session, joinedload

from app import clock
from app.domain import BookingStatus
from app.errors import ConflictError, ForbiddenError, NotFoundError
from app.models import Booking, Event, User


class BookingService:
    def __init__(self, db: Session):
        self._db = db

    def book(self, user: User, event_id: int, tickets: int) -> Booking:
        event = self._db.get(Event, event_id)
        if event is None:
            raise NotFoundError("Event not found.", code="event_not_found")
        if event.starts_at <= clock.utcnow():
            raise ConflictError("This event has already started and can't be booked.", code="event_started")
        if event.seats_available == 0:
            raise ConflictError("This event is sold out.", code="sold_out")
        if tickets > event.seats_available:
            raise ConflictError(
                f"Only {event.seats_available} seat(s) left. Choose {event.seats_available} or fewer.",
                code="insufficient_seats",
            )

        # Conditional UPDATE: the seat check and decrement happen in one statement,
        # so two simultaneous requests can never oversell the last seats.
        reserved = self._db.execute(
            update(Event)
            .where(Event.id == event_id, Event.seats_available >= tickets)
            .values(seats_available=Event.seats_available - tickets)
        )
        if reserved.rowcount == 0:
            self._db.rollback()
            raise ConflictError("Those seats were just taken. Please try again.", code="insufficient_seats")

        booking = Booking(
            user_id=user.id,
            event_id=event_id,
            tickets=tickets,
            ticket_price=event.ticket_price,
            total_price=round(event.ticket_price * tickets, 2),
            booked_at=clock.utcnow(),
            status=BookingStatus.CONFIRMED.value,
        )
        self._db.add(booking)
        self._db.commit()
        return booking

    def cancel(self, user: User, booking_id: int) -> Booking:
        booking = self._db.get(Booking, booking_id)
        if booking is None:
            raise NotFoundError("Booking not found.", code="booking_not_found")
        if booking.user_id != user.id:
            raise ForbiddenError("You can only cancel your own bookings.", code="not_booking_owner")
        if booking.status == BookingStatus.CANCELLED.value:
            raise ConflictError("This booking is already cancelled.", code="already_cancelled")
        if booking.event.starts_at <= clock.utcnow():
            raise ConflictError("This event has started, so the booking can't be cancelled.", code="event_started")

        # Flip the status only if it is still confirmed, then return the seats.
        flipped = self._db.execute(
            update(Booking)
            .where(Booking.id == booking.id, Booking.status == BookingStatus.CONFIRMED.value)
            .values(status=BookingStatus.CANCELLED.value, cancelled_at=clock.utcnow())
        )
        if flipped.rowcount == 0:
            self._db.rollback()
            raise ConflictError("This booking is already cancelled.", code="already_cancelled")
        self._db.execute(
            update(Event)
            .where(Event.id == booking.event_id)
            .values(seats_available=Event.seats_available + booking.tickets)
        )
        self._db.commit()
        self._db.refresh(booking)
        return booking

    def list_for_user(self, user: User) -> list[Booking]:
        query = (
            select(Booking)
            .options(joinedload(Booking.event))
            .where(Booking.user_id == user.id)
            .order_by(Booking.booked_at.desc(), Booking.id.desc())
        )
        return list(self._db.scalars(query).unique())
