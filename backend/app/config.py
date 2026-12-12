"""Application settings, read from environment variables."""
import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    database_url: str = "sqlite:///./tickets.db"
    jwt_secret: str = "dev-only-secret-change-me"
    jwt_algorithm: str = "HS256"
    token_ttl_minutes: int = 12 * 60
    # Emails that become admins when they register (admins are never self-assigned).
    admin_emails: frozenset = frozenset({"admin@admitone.dev"})
    cors_origins: tuple = ("http://localhost:5173",)
    password_hash_iterations: int = 260_000


def _split(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


def load_settings() -> Settings:
    """Build Settings from the environment, falling back to safe dev defaults."""
    defaults = Settings()
    return Settings(
        database_url=os.getenv("DATABASE_URL", defaults.database_url),
        jwt_secret=os.getenv("JWT_SECRET", defaults.jwt_secret),
        admin_emails=frozenset(
            e.lower() for e in _split(os.getenv("ADMIN_EMAILS", ",".join(defaults.admin_emails)))
        ),
        cors_origins=tuple(_split(os.getenv("CORS_ORIGINS", ",".join(defaults.cors_origins)))),
    )
