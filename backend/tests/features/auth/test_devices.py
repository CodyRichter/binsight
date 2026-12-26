from datetime import UTC, datetime, timedelta
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.core import clock
from app.features.auth import service
from tests.conftest import FIRST_ADMIN, add_account

DEVICES = "/api/auth/devices"
STATUS = "/api/auth/status"
WEBKIT = "AppleWebKit/605.1.15 (KHTML, like Gecko)"
IPHONE = f"Mozilla/5.0 (iPhone; CPU iPhone OS 20_1 like Mac OS X) {WEBKIT}"
CHROMIUM = "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0 Safari/537.36"


@pytest.mark.parametrize(
    ("user_agent", "name"),
    [
        (f"{IPHONE} Version/20.1 Mobile/15E148 Safari/604.1", "Safari on iPhone"),
        (f"{IPHONE} CriOS/144.0 Mobile/15E148 Safari/604.1", "Chrome on iPhone"),
        # The app on an iPhone's home screen names no browser.
        (f"{IPHONE} Mobile/15E148", "iPhone"),
        (f"Mozilla/5.0 (Linux; Android 10; K) {CHROMIUM}", "Chrome on Android"),
        (f"Mozilla/5.0 (Windows NT 10.0; Win64) {CHROMIUM} Edg/144.0", "Edge on Windows"),
        (f"Mozilla/5.0 (Macintosh; Mac OS X 10_15_7) {WEBKIT} Safari/605.1.15", "Safari on Mac"),
        (
            "Mozilla/5.0 (X11; Linux x86_64; rv:147.0) Gecko/20100101 Firefox/147.0",
            "Firefox on Linux",
        ),
        ("curl/8.7.1", None),
        ("", None),
    ],
)
def test_a_device_is_named_by_its_browser_and_system(user_agent: str, name: str | None) -> None:
    assert service.device_name(user_agent) == name


def _phone(client: TestClient) -> TestClient:
    """The admin signed in on a second device."""
    phone = TestClient(client.app, headers={"user-agent": f"{IPHONE} Safari/604.1"})
    phone.post("/api/auth/sign-in", json=FIRST_ADMIN)
    phone.get(STATUS)
    return phone


def _devices(client: TestClient) -> list[dict[str, Any]]:
    listed: list[dict[str, Any]] = client.get(DEVICES).json()["devices"]
    return listed


def test_this_device_is_listed_first_and_the_others_by_name(signed_in: TestClient) -> None:
    _phone(signed_in)
    this, phone = _devices(signed_in)
    assert (this["this_device"], phone["this_device"]) == (True, False)
    assert phone["name"] == "Safari on iPhone"
    assert phone["last_used_at"] is not None


def test_signing_a_device_out_ends_only_its_session(signed_in: TestClient) -> None:
    phone = _phone(signed_in)
    lost = _devices(signed_in)[1]["id"]
    assert signed_in.post(f"{DEVICES}/{lost}/sign-out").status_code == 204
    assert phone.get(STATUS).json()["account"] is None
    assert signed_in.get(STATUS).json()["account"]["username"] == "sam"
    assert signed_in.post(f"{DEVICES}/{lost}/sign-out").status_code == 404


def test_nobody_sees_or_signs_out_another_account_s_devices(signed_in: TestClient) -> None:
    alex = add_account(signed_in, "alex", "admin", "alex horse")
    sams = _devices(signed_in)[0]["id"]
    assert len(_devices(alex)) == 1
    assert alex.post(f"{DEVICES}/{sams}/sign-out").status_code == 404
    assert signed_in.get(STATUS).json()["account"]["username"] == "sam"


def test_use_is_noted_at_most_once_an_hour(
    signed_in: TestClient, monkeypatch: pytest.MonkeyPatch
) -> None:
    start = datetime.now(UTC)

    def used_after(minutes: int) -> datetime:
        monkeypatch.setattr(clock, "now", lambda: start + timedelta(minutes=minutes))
        signed_in.get(STATUS)
        return datetime.fromisoformat(_devices(signed_in)[0]["last_used_at"])

    first = used_after(0)
    assert used_after(50) == first
    assert used_after(70) == start + timedelta(minutes=70)
