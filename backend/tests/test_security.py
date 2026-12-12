from app import security
from app.config import Settings
from app.errors import UnauthorizedError
import pytest


def test_password_hash_verifies_and_is_salted():
    first = security.hash_password("secret-pass", 1000)
    second = security.hash_password("secret-pass", 1000)
    assert first != second
    assert security.verify_password("secret-pass", first)
    assert not security.verify_password("wrong", first)


def test_verify_rejects_malformed_hash():
    assert not security.verify_password("x", "not-a-hash")
    assert not security.verify_password("x", "md5$1$a$b")


def test_token_round_trip():
    settings = Settings(jwt_secret="s" * 40)
    token = security.create_access_token(42, settings)
    assert security.decode_access_token(token, settings) == 42


def test_token_signed_with_other_secret_is_rejected():
    token = security.create_access_token(1, Settings(jwt_secret="a" * 40))
    with pytest.raises(UnauthorizedError):
        security.decode_access_token(token, Settings(jwt_secret="b" * 40))
