"""Single source of "now" so business rules (past events, cancellation window)
are easy to reason about and easy to patch in tests."""
from datetime import datetime, timezone


def utcnow() -> datetime:
    """Current time as a timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)
