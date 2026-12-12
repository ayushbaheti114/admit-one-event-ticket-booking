"""Shared enums."""
from enum import Enum


class Role(str, Enum):
    USER = "user"
    ADMIN = "admin"


class Category(str, Enum):
    CONCERT = "concert"
    CONFERENCE = "conference"
    SPORTS = "sports"
    THEATRE = "theatre"
    COMEDY = "comedy"
    FESTIVAL = "festival"
    WORKSHOP = "workshop"
    OTHER = "other"


class BookingStatus(str, Enum):
    CONFIRMED = "confirmed"
    CANCELLED = "cancelled"
