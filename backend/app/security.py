"""Password hashing (PBKDF2-SHA256, stdlib) and JWT helpers."""
import hashlib
import hmac
import secrets
from datetime import timedelta

import jwt

from app import clock
from app.config import Settings
from app.errors import UnauthorizedError

_ALGORITHM = "pbkdf2_sha256"


def hash_password(password: str, iterations: int) -> str:
    salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), iterations).hex()
    return f"{_ALGORITHM}${iterations}${salt}${digest}"


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        algorithm, iterations, salt, expected = stored_hash.split("$")
        if algorithm != _ALGORITHM:
            return False
        digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), int(iterations)).hex()
    except ValueError:
        return False
    return hmac.compare_digest(digest, expected)


def create_access_token(user_id: int, settings: Settings) -> str:
    now = clock.utcnow()
    payload = {
        "sub": str(user_id),
        "iat": now,
        "exp": now + timedelta(minutes=settings.token_ttl_minutes),
    }
    return jwt.encode(payload, settings.jwt_secret, algorithm=settings.jwt_algorithm)


def decode_access_token(token: str, settings: Settings) -> int:
    """Return the user id inside a valid token or raise UnauthorizedError."""
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=[settings.jwt_algorithm])
        return int(payload["sub"])
    except jwt.ExpiredSignatureError:
        raise UnauthorizedError("Your session has expired. Please log in again.", code="token_expired")
    except (jwt.PyJWTError, KeyError, ValueError):
        raise UnauthorizedError("Invalid authentication token.", code="invalid_token")
