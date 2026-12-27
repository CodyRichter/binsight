from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.core import clock
from app.features.auth.password_tries import FREE_TRIES
from tests.conftest import FIRST_ADMIN, add_account

SIGN_IN = "/api/auth/sign-in"
START = datetime.now(UTC)


def _at(monkeypatch: pytest.MonkeyPatch, seconds: int) -> None:
    monkeypatch.setattr(clock, "now", lambda: START + timedelta(seconds=seconds))


def _try(client: TestClient, password: str, username: str = "sam") -> int:
    words = {"username": username, "password": password}
    return client.post(SIGN_IN, json=words).status_code


def _use_up_tries(client: TestClient, username: str = "sam") -> None:
    for _ in range(FREE_TRIES):
        assert _try(client, "wrong horse", username) == 401


def test_after_several_wrong_passwords_even_the_right_one_waits_a_minute(
    signed_out: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    _at(monkeypatch, 0)
    _use_up_tries(signed_out)
    refused = signed_out.post(SIGN_IN, json=FIRST_ADMIN)
    assert (refused.status_code, refused.json()["error"]["code"]) == (429, "too_many_tries")
    _at(monkeypatch, 61)
    assert _try(signed_out, "wrong horse") == 401
    assert _try(signed_out, FIRST_ADMIN["password"]) == 429
    _at(monkeypatch, 122)
    assert _try(signed_out, FIRST_ADMIN["password"]) == 200


def test_the_right_password_starts_the_count_again(signed_out: TestClient) -> None:
    for _ in range(FREE_TRIES - 1):
        _try(signed_out, "wrong horse")
    assert _try(signed_out, FIRST_ADMIN["password"]) == 200
    _use_up_tries(signed_out)


def test_wrong_passwords_are_forgotten_after_a_while(
    signed_out: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    _at(monkeypatch, 0)
    _use_up_tries(signed_out)
    _at(monkeypatch, 16 * 60)
    _use_up_tries(signed_out)


def test_one_username_s_tries_leave_others_and_signed_in_devices_alone(
    signed_in: TestClient, signed_out: TestClient
) -> None:
    add_account(signed_in, "alex", "viewer", "alex horse")
    _use_up_tries(signed_out)
    assert _try(signed_out, "alex horse", "alex") == 200
    assert signed_in.get("/api/locations").status_code == 200


def test_a_username_with_no_account_is_answered_the_same(signed_out: TestClient) -> None:
    _use_up_tries(signed_out, "nobody")
    assert _try(signed_out, "wrong horse", "nobody") == 429


def test_guessing_the_current_password_counts_too(signed_in: TestClient) -> None:
    change = {"current_password": "wrong horse", "new_password": "another horse"}
    codes = [
        signed_in.post("/api/auth/password", json=change).status_code for _ in range(FREE_TRIES + 1)
    ]
    assert codes == [401] * FREE_TRIES + [429]
