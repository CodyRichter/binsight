from collections.abc import Callable
from dataclasses import replace
from http.cookies import SimpleCookie

import pytest
from fastapi.testclient import TestClient
from httpx2 import Response

from app.core.settings import Settings
from app.main import build_app
from app.models import Role
from tests.conftest import FIRST_ADMIN, add_account, secret_in
from tests.mcp.conftest import mcp_request

STATUS = "/api/auth/status"
ACCOUNTS = "/api/auth/accounts"


def _set_cookie(response_headers: str) -> SimpleCookie:
    cookie = SimpleCookie()
    cookie.load(response_headers)
    return cookie


def _code(response: Response) -> tuple[int, str]:
    return response.status_code, response.json()["error"]["code"]


def test_a_new_install_needs_its_first_admin(client: TestClient) -> None:
    assert client.get(STATUS).json() == {"setup_needed": True, "account": None}


def test_creating_the_first_admin_signs_this_device_in(client: TestClient) -> None:
    response = client.post("/api/auth/first-admin", json=FIRST_ADMIN)
    assert response.status_code == 201
    account = response.json()["account"]
    assert (response.json()["setup_needed"], account["username"], account["role"]) == (
        False,
        "sam",
        "admin",
    )
    assert client.get(STATUS).json()["account"] == account


def test_the_cookie_is_kept_from_scripts_and_other_sites(client: TestClient) -> None:
    response = client.post("/api/auth/first-admin", json=FIRST_ADMIN)
    cookie = _set_cookie(response.headers["set-cookie"])["binsight_session"]
    assert cookie["httponly"]
    assert cookie["samesite"] == "lax"
    assert cookie["path"] == "/"
    assert cookie["max-age"] == str(400 * 24 * 60 * 60)
    assert not cookie["secure"]


def test_the_cookie_is_secure_when_the_app_address_is_https(settings: Settings) -> None:
    https_settings = replace(settings, app_address="https://binsight.example.com")
    with TestClient(build_app(https_settings)) as https_client:
        response = https_client.post("/api/auth/first-admin", json=FIRST_ADMIN)
    assert _set_cookie(response.headers["set-cookie"])["binsight_session"]["secure"]


def test_a_second_first_admin_is_refused(signed_in: TestClient) -> None:
    response = signed_in.post("/api/auth/first-admin", json={**FIRST_ADMIN, "username": "alex"})
    assert _code(response) == (409, "accounts_exist")


def test_a_short_password_is_refused_in_the_error_shape(client: TestClient) -> None:
    response = client.post("/api/auth/first-admin", json={"username": "sam", "password": "short"})
    assert response.status_code == 422
    assert response.json() == {
        "error": {
            "code": "validation_failed",
            "message": "Use at least 8 characters.",
            "details": {"fields": {"password": "Use at least 8 characters."}},
        }
    }


def test_a_username_with_spaces_inside_is_refused(client: TestClient) -> None:
    response = client.post("/api/auth/first-admin", json={**FIRST_ADMIN, "username": "sam smith"})
    assert response.status_code == 422
    assert list(response.json()["error"]["details"]["fields"]) == ["username"]


def test_signing_in_needs_the_right_username_and_password(signed_in: TestClient) -> None:
    signed_in.cookies.clear()
    wrong = signed_in.post("/api/auth/sign-in", json={**FIRST_ADMIN, "password": "wrong horse"})
    assert _code(wrong) == (401, "wrong_sign_in")
    right = signed_in.post("/api/auth/sign-in", json={**FIRST_ADMIN, "username": "SAM"})
    assert right.status_code == 200
    assert signed_in.get(STATUS).json()["account"]["username"] == "sam"


def test_signing_out_ends_the_session_and_clears_the_cookie(signed_in: TestClient) -> None:
    secret = signed_in.cookies["binsight_session"]
    response = signed_in.post("/api/auth/sign-out")
    assert response.status_code == 204
    assert 'binsight_session=""' in response.headers["set-cookie"]
    signed_in.cookies.set("binsight_session", secret)
    assert signed_in.get(STATUS).json()["account"] is None


def test_signing_out_with_no_session_succeeds(client: TestClient) -> None:
    assert client.post("/api/auth/sign-out").status_code == 204


def test_an_admin_adds_an_account_who_can_then_sign_in(signed_in: TestClient) -> None:
    created = signed_in.post(ACCOUNTS, json={"username": "Alex", "role": "editor"})
    assert created.status_code == 201
    invited = created.json()
    assert (invited["username"], invited["role"], invited["state"]) == ("alex", "editor", "invited")
    assert [each["username"] for each in signed_in.get(ACCOUNTS).json()["items"]] == [
        "sam",
        "alex",
    ]
    assert invited["password_link"]["address"].startswith("http://binsight.test/password#")
    secret = {"secret": secret_in(invited["password_link"])}
    other = TestClient(signed_in.app)
    opened = other.post("/api/auth/password-link/open", json=secret)
    assert opened.json() == {"username": "alex", "name": None, "invited": True}
    used = other.post("/api/auth/password-link/use", json={**secret, "password": "alex horse"})
    assert used.json()["account"]["username"] == "alex"
    assert other.get(STATUS).json()["account"]["role"] == "editor"
    alex = {"username": "alex", "password": "alex horse"}
    assert TestClient(signed_in.app).post("/api/auth/sign-in", json=alex).status_code == 200


def test_a_used_or_made_up_password_link_is_refused(signed_in: TestClient) -> None:
    invited = signed_in.post(ACCOUNTS, json={"username": "alex", "role": "editor"}).json()
    chosen = {"secret": secret_in(invited["password_link"]), "password": "alex horse"}
    other = TestClient(signed_in.app)
    assert other.post("/api/auth/password-link/use", json=chosen).status_code == 200
    for secret in (chosen["secret"], "made-up"):
        again = {**chosen, "secret": secret}
        for action in ("open", "use"):
            refused = other.post(f"/api/auth/password-link/{action}", json=again)
            assert _code(refused) == (404, "password_link_not_found")


def test_an_admin_resets_a_password_with_a_link(signed_in: TestClient) -> None:
    alex = add_account(signed_in, "alex", "editor", "alex horse")
    account = signed_in.get(ACCOUNTS).json()["items"][1]
    link = signed_in.post(f"{ACCOUNTS}/{account['id']}/password-link")
    assert link.status_code == 201
    assert alex.get(STATUS).json()["account"]["username"] == "alex"
    chosen = {"secret": secret_in(link.json()), "password": "new horse"}
    TestClient(signed_in.app).post("/api/auth/password-link/use", json=chosen)
    assert alex.get(STATUS).json()["account"] is None


def test_a_disabled_account_is_told_so_only_with_its_password(signed_in: TestClient) -> None:
    alex = add_account(signed_in, "alex", "editor", "alex horse")
    account = signed_in.get(ACCOUNTS).json()["items"][1]
    disabled = signed_in.patch(f"{ACCOUNTS}/{account['id']}", json={"disabled": True})
    assert disabled.json()["state"] == "disabled"
    assert alex.get(STATUS).json()["account"] is None
    sign_in = {"username": "alex", "password": "alex horse"}
    assert _code(alex.post("/api/auth/sign-in", json=sign_in)) == (403, "account_disabled")
    wrong = {**sign_in, "password": "wrong horse"}
    assert _code(alex.post("/api/auth/sign-in", json=wrong)) == (401, "wrong_sign_in")
    link = signed_in.post(f"{ACCOUNTS}/{account['id']}/password-link")
    assert _code(link) == (409, "account_disabled")


def test_the_last_admin_is_kept(signed_in: TestClient) -> None:
    sam = signed_in.get(ACCOUNTS).json()["items"][0]["id"]
    assert _code(signed_in.delete(f"{ACCOUNTS}/{sam}")) == (409, "last_admin")
    for change in ({"role": "viewer"}, {"disabled": True}):
        refused = signed_in.patch(f"{ACCOUNTS}/{sam}", json=change)
        assert _code(refused) == (409, "last_admin")


def test_an_unknown_account_is_not_found(signed_in: TestClient) -> None:
    assert _code(signed_in.delete(f"{ACCOUNTS}/made-up")) == (404, "account_not_found")


def test_anyone_signed_in_changes_their_own_password(
    sign_in_as: Callable[[Role], TestClient],
) -> None:
    viewer = sign_in_as(Role.viewer)
    change = {"current_password": "correct horse", "new_password": "another horse"}
    assert viewer.post("/api/auth/password", json=change).status_code == 204
    wrong = {"current_password": "correct horse", "new_password": "third horse"}
    assert _code(viewer.post("/api/auth/password", json=wrong)) == (401, "wrong_password")


def test_changing_one_s_own_password_signs_out_only_the_other_devices(
    signed_in: TestClient,
) -> None:
    phone = TestClient(signed_in.app)
    phone.post("/api/auth/sign-in", json=FIRST_ADMIN)
    change = {"current_password": FIRST_ADMIN["password"], "new_password": "another horse"}
    assert signed_in.post("/api/auth/password", json=change).status_code == 204
    assert phone.get(STATUS).json()["account"] is None
    assert signed_in.get(STATUS).json()["account"]["username"] == "sam"


CREDENTIALS = "/api/auth/mcp-credentials"


def test_creating_an_mcp_credential_answers_with_its_secret_once(signed_in: TestClient) -> None:
    response = signed_in.post(CREDENTIALS, json={"name": "  Claude Desktop  "})
    assert response.status_code == 201
    created = response.json()
    assert created["name"] == "Claude Desktop"
    assert created["secret"]
    assert created["created_at"].endswith("Z")
    listed = signed_in.get(CREDENTIALS).json()
    assert listed == {
        "items": [{key: value for key, value in created.items() if key != "secret"}],
        "next_cursor": None,
    }


def test_an_mcp_credential_needs_a_name(signed_in: TestClient) -> None:
    response = signed_in.post(CREDENTIALS, json={"name": " "})
    assert response.status_code == 422
    assert list(response.json()["error"]["details"]["fields"]) == ["name"]


def test_revoking_an_mcp_credential_removes_it_from_the_list(signed_in: TestClient) -> None:
    created = signed_in.post(CREDENTIALS, json={"name": "Claude Code"}).json()
    response = signed_in.post(f"{CREDENTIALS}/{created['id']}/revoke")
    assert response.status_code == 204
    assert signed_in.get(CREDENTIALS).json()["items"] == []


def test_revoking_an_unknown_mcp_credential_is_not_found(signed_in: TestClient) -> None:
    response = signed_in.post(f"{CREDENTIALS}/made-up/revoke")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "mcp_credential_not_found"


def _add_credential(client: TestClient, name: str) -> str:
    created: dict[str, str] = client.post(CREDENTIALS, json={"name": name}).json()
    return created["id"]


def _credentials(client: TestClient) -> list[str]:
    return [each["name"] for each in client.get(CREDENTIALS).json()["items"]]


@pytest.mark.parametrize("role", [Role.viewer, Role.editor])
def test_anyone_but_an_admin_sees_and_revokes_only_their_own_credentials(
    signed_in: TestClient, sign_in_as: Callable[[Role], TestClient], role: Role
) -> None:
    other = sign_in_as(role)
    admins = _add_credential(signed_in, "Admin's")
    own = _add_credential(other, "Own")
    assert _credentials(other) == ["Own"]
    refused = other.post(f"{CREDENTIALS}/{admins}/revoke")
    assert refused.json()["error"]["code"] == "mcp_credential_not_found"
    assert other.post(f"{CREDENTIALS}/{own}/revoke").status_code == 204
    assert _credentials(signed_in) == ["Admin's"]


def test_an_admin_sees_and_revokes_anyone_s_credentials(
    signed_in: TestClient, sign_in_as: Callable[[Role], TestClient]
) -> None:
    editor = sign_in_as(Role.editor)
    theirs = _add_credential(editor, "Theirs")
    _add_credential(signed_in, "Own")
    assert _credentials(signed_in) == ["Own", "Theirs"]
    assert signed_in.post(f"{CREDENTIALS}/{theirs}/revoke").status_code == 204
    assert _credentials(editor) == []


def test_an_admin_s_new_credential_is_their_own_whoever_they_name(
    signed_in: TestClient, sign_in_as: Callable[[Role], TestClient]
) -> None:
    sign_in_as(Role.editor)
    sam, editor = signed_in.get("/api/auth/accounts").json()["items"]
    new = {"name": "Laptop", "account_id": editor["id"]}
    assert signed_in.post(CREDENTIALS, json=new).json()["account_id"] == sam["id"]


def test_the_credential_last_used_is_listed_first(signed_in: TestClient) -> None:
    created = [signed_in.post(CREDENTIALS, json={"name": name}).json() for name in ("Old", "New")]
    mcp_request(signed_in, created[0]["secret"], "tools/list")
    assert _credentials(signed_in) == ["Old", "New"]
