"""FastAPI dependencies: DB session, settings, current user, admin guard."""
from collections.abc import Iterator

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app import security
from app.config import Settings
from app.errors import ForbiddenError, UnauthorizedError
from app.models import User

_bearer = HTTPBearer(auto_error=False)


def get_settings(request: Request) -> Settings:
    return request.app.state.settings


def get_db(request: Request) -> Iterator[Session]:
    session = request.app.state.session_factory()
    try:
        yield session
    finally:
        session.close()


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> User:
    if credentials is None:
        raise UnauthorizedError("Log in to continue.", code="not_authenticated")
    user_id = security.decode_access_token(credentials.credentials, settings)
    user = db.get(User, user_id)
    if user is None:
        raise UnauthorizedError("Invalid authentication token.", code="invalid_token")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    if not user.is_admin:
        raise ForbiddenError("Only admins can do this.", code="admin_only")
    return user
