from sqlalchemy import select

from app.config import load_settings
from app.models import Event, User


def test_load_settings_reads_environment(monkeypatch):
    monkeypatch.setenv("ADMIN_EMAILS", "Boss@Example.com, two@example.com")
    monkeypatch.setenv("CORS_ORIGINS", "http://a.test,http://b.test")
    monkeypatch.setenv("JWT_SECRET", "abc")
    settings = load_settings()
    assert settings.admin_emails == frozenset({"boss@example.com", "two@example.com"})
    assert settings.cors_origins == ("http://a.test", "http://b.test")
    assert settings.jwt_secret == "abc"


def test_seed_is_idempotent(tmp_path, monkeypatch):
    from app import seed
    from app.database import build_engine, build_session_factory

    url = f"sqlite:///{tmp_path / 'seed.db'}"
    monkeypatch.setenv("DATABASE_URL", url)
    seed.seed()
    seed.seed()
    engine = build_engine(url)
    with build_session_factory(engine)() as db:
        assert len(db.scalars(select(Event)).all()) == len(seed.EVENTS)
        assert len(db.scalars(select(User)).all()) == 2
        assert db.scalar(select(User).where(User.email == "admin@admitone.dev")).is_admin
    engine.dispose()
