"""Registration, login and token issuing."""
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app import security
from app.config import Settings
from app.domain import Role
from app.errors import ConflictError, UnauthorizedError
from app.models import User


class AuthService:
    def __init__(self, db: Session, settings: Settings):
        self._db = db
        self._settings = settings

    def register(self, name: str, email: str, password: str) -> User:
        email = email.strip().lower()
        if self._find_by_email(email):
            raise ConflictError("An account with this email already exists.", code="email_taken")
        role = Role.ADMIN if email in self._settings.admin_emails else Role.USER
        user = User(
            name=name,
            email=email,
            role=role.value,
            password_hash=security.hash_password(password, self._settings.password_hash_iterations),
        )
        self._db.add(user)
        try:
            self._db.commit()
        except IntegrityError:  # lost a race with a concurrent registration
            self._db.rollback()
            raise ConflictError("An account with this email already exists.", code="email_taken")
        return user

    def authenticate(self, email: str, password: str) -> User:
        user = self._find_by_email(email.strip().lower())
        # Same message for unknown email and wrong password: don't reveal which exists.
        if user is None or not security.verify_password(password, user.password_hash):
            raise UnauthorizedError("Incorrect email or password.", code="invalid_credentials")
        return user

    def issue_token(self, user: User) -> str:
        return security.create_access_token(user.id, self._settings)

    def _find_by_email(self, email: str) -> User | None:
        return self._db.scalar(select(User).where(User.email == email))
