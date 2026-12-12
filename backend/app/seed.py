"""Demo data: `python -m app.seed` creates an admin, a demo user and sample events.

Safe to run repeatedly (existing rows are skipped)."""
from datetime import timedelta

from sqlalchemy import select

from app import clock, security
from app.config import load_settings
from app.database import Base, build_engine, build_session_factory
from app.domain import Role
from app.models import Event, User

ADMIN = ("Admin", "admin@admitone.dev", "Admin@12345")
DEMO_USER = ("Demo User", "demo@admitone.dev", "Demo@12345")

# (code, name, venue, category, days_from_now, hour, price, seats)
EVENTS = [
    ("JAZZ-01", "Sunset Jazz Night", "Blue Room, Mumbai", "concert", 3, 19, 799, 120),
    ("REACT-26", "React India Summit", "Grand Hall, Bengaluru", "conference", 12, 9, 3499, 400),
    ("DERBY-01", "City Derby: Delhi vs Mumbai", "Capital Stadium, Delhi", "sports", 8, 18, 1200, 900),
    ("HAMLET-1", "Hamlet, Reimagined", "Prithvi Theatre, Mumbai", "theatre", 5, 20, 650, 80),
    ("LAUGH-07", "Standup Saturday", "The Comedy Loft, Pune", "comedy", 6, 21, 499, 60),
    ("FEST-26", "Monsoon Music Festival", "Riverfront Grounds, Ahmedabad", "festival", 30, 16, 2499, 2000),
    ("WORK-AI", "Hands-on AI Workshop", "Innovation Lab, Hyderabad", "workshop", 15, 10, 1499, 40),
    ("SOLD-01", "Acoustic Evening (almost gone)", "Cafe Lyric, Jalandhar", "concert", 4, 20, 350, 3),
    ("DEVOPS-9", "DevOps Days Chandigarh", "Tech Park, Chandigarh", "conference", 22, 9, 1999, 250),
    ("CRICK-T20", "Punjab T20 League Final", "PCA Stadium, Mohali", "sports", 18, 19, 1800, 1500),
]


def seed() -> None:
    settings = load_settings()
    engine = build_engine(settings.database_url)
    Base.metadata.create_all(engine)
    with build_session_factory(engine)() as db:
        for name, email, password in (ADMIN, DEMO_USER):
            if not db.scalar(select(User).where(User.email == email)):
                role = Role.ADMIN if (name, email, password) == ADMIN else Role.USER
                db.add(User(name=name, email=email, role=role.value,
                            password_hash=security.hash_password(password, settings.password_hash_iterations)))
        now = clock.utcnow()
        for code, name, venue, category, days, hour, price, seats in EVENTS:
            if db.scalar(select(Event.id).where(Event.code == code)):
                continue
            starts = (now + timedelta(days=days)).replace(hour=hour, minute=0, second=0, microsecond=0)
            db.add(Event(code=code, name=name, venue=venue, category=category, starts_at=starts,
                         ticket_price=price, total_seats=seats, seats_available=seats))
        db.commit()
    print(f"Seeded. Admin: {ADMIN[1]} / {ADMIN[2]}   Demo user: {DEMO_USER[1]} / {DEMO_USER[2]}")


if __name__ == "__main__":
    seed()
