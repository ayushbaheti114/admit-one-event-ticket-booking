"""Request / response models (Pydantic)."""
import re
from datetime import datetime, timezone
from typing import Annotated

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
    computed_field,
    field_validator,
)

from app import clock
from app.domain import BookingStatus, Category

_CODE_RE = re.compile(r"^[A-Z0-9][A-Z0-9_-]{1,19}$")


def _as_utc(value: datetime) -> datetime:
    """Naive datetimes are interpreted as UTC; aware ones are converted to UTC."""
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


UTCDatetime = Annotated[datetime, AfterValidator(_as_utc)]
Name = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=150)]
PositiveInt = Annotated[int, Field(strict=True, ge=1, description="A whole number of at least 1")]


class _Strict(BaseModel):
    model_config = ConfigDict(extra="forbid")


# ---------- auth ----------
class RegisterRequest(_Strict):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(_Strict):
    email: str
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    email: str
    role: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- events ----------
class _EventFields(_Strict):
    @field_validator("code", check_fields=False)
    @classmethod
    def _normalise_code(cls, value: str | None) -> str | None:
        if value is None:
            return value
        value = value.strip().upper()
        if not _CODE_RE.match(value):
            raise ValueError(
                "Event code must be 2-20 characters: letters, numbers, '-' or '_'."
            )
        return value


class EventCreate(_EventFields):
    code: str
    name: Name
    venue: Name
    category: Category
    starts_at: UTCDatetime
    ticket_price: float = Field(ge=0, le=1_000_000)
    seats_available: int = Field(strict=True, ge=1, le=1_000_000)

    @field_validator("starts_at")
    @classmethod
    def _must_be_future(cls, value: datetime) -> datetime:
        if value <= clock.utcnow():
            raise ValueError("Event date and time must be in the future.")
        return value


class EventUpdate(_EventFields):
    """Partial update. Seat counts are changed through the add-seats endpoint."""

    code: str | None = None
    name: Name | None = None
    venue: Name | None = None
    category: Category | None = None
    starts_at: UTCDatetime | None = None
    ticket_price: float | None = Field(default=None, ge=0, le=1_000_000)


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name: str
    venue: str
    category: str
    starts_at: datetime
    ticket_price: float
    seats_available: int
    total_seats: int

    @computed_field
    @property
    def has_started(self) -> bool:
        return self.starts_at <= clock.utcnow()

    @computed_field
    @property
    def is_sold_out(self) -> bool:
        return self.seats_available == 0


class BookRequest(_Strict):
    tickets: PositiveInt


class AddSeatsRequest(_Strict):
    seats: PositiveInt


# ---------- bookings ----------
class BookingOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    event_id: int
    tickets: int
    ticket_price: float
    total_price: float
    booked_at: datetime
    status: BookingStatus
    cancelled_at: datetime | None
    event: EventOut

    @computed_field
    @property
    def can_cancel(self) -> bool:
        return self.status == BookingStatus.CONFIRMED and not self.event.has_started
