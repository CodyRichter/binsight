from typing import Any

import pytest
from fastapi.testclient import TestClient

from tests.conftest import add_account
from tests.mcp.conftest import Claude, mcp_request

ACCOUNTS = "/api/auth/accounts"
CREDENTIALS = "/api/auth/mcp-credentials"


@pytest.fixture
def as_alex(signed_in: TestClient) -> TestClient:
    """A client signed in as Alex, who may edit."""
    return add_account(signed_in, "alex", "editor", "alex horse")


@pytest.fixture
def alex(as_alex: TestClient) -> dict[str, Any]:
    account: dict[str, Any] = as_alex.get("/api/auth/status").json()["account"]
    return account


@pytest.fixture
def alexs_claude(signed_in: TestClient, as_alex: TestClient) -> Claude:
    created = as_alex.post(CREDENTIALS, json={"name": "Laptop"}).json()
    return Claude(signed_in, created["secret"])


def _credential(client: TestClient) -> dict[str, Any]:
    found: dict[str, Any] = client.get(CREDENTIALS).json()["items"][0]
    return found


def _answered(client: TestClient, claude: Claude) -> bool:
    return mcp_request(client, claude.secret, "tools/list").status_code == 200


def test_history_says_whose_claude_made_each_change(
    signed_in: TestClient, claude: Claude, alexs_claude: Claude
) -> None:
    item = claude.call("create_item", name="Drill")["id"]
    alexs_claude.call("update_item", item_id=item, changes={"name": "Cordless drill"})
    history = signed_in.get("/api/history", params={"item_id": item}).json()["items"]
    made_by = [(entry["actor"], entry["username"]) for entry in history]
    assert made_by == [("mcp", "alex"), ("mcp", "sam")]


def test_a_credential_works_only_while_its_account_is_enabled(
    signed_in: TestClient, alex: dict[str, Any], alexs_claude: Claude
) -> None:
    address = f"{ACCOUNTS}/{alex['id']}"
    assert _answered(signed_in, alexs_claude)
    signed_in.patch(address, json={"disabled": True})
    assert not _answered(signed_in, alexs_claude)
    assert _credential(signed_in)["works"] is False
    signed_in.patch(address, json={"disabled": False})
    assert _answered(signed_in, alexs_claude)
    assert _credential(signed_in)["works"] is True


def test_deleting_an_account_deletes_its_credentials(
    signed_in: TestClient, alex: dict[str, Any], alexs_claude: Claude
) -> None:
    assert signed_in.delete(f"{ACCOUNTS}/{alex['id']}").status_code == 204
    assert not _answered(signed_in, alexs_claude)
    assert signed_in.get(CREDENTIALS).json()["items"] == []


def test_using_a_credential_is_noted(signed_in: TestClient, alexs_claude: Claude) -> None:
    assert _credential(signed_in)["last_used_at"] is None
    assert _answered(signed_in, alexs_claude)
    assert _credential(signed_in)["last_used_at"] is not None


def test_claude_can_do_only_what_its_owner_s_role_allows(
    claude: Claude, alexs_claude: Claude
) -> None:
    admin_only = {"export_everything", "import_items", "list_backups", "back_up_now"}
    assert claude.tool_names() - alexs_claude.tool_names() == admin_only
    assert {alexs_claude.refusal(tool)["code"] for tool in admin_only} == {"not_allowed"}
    assert claude.call("list_backups")["backups"]


def test_a_new_role_reaches_claude_at_once(
    signed_in: TestClient, alex: dict[str, Any], alexs_claude: Claude
) -> None:
    signed_in.patch(f"{ACCOUNTS}/{alex['id']}", json={"role": "admin"})
    assert alexs_claude.call("list_backups")["backups"]


def test_a_view_account_s_claude_reads_but_changes_nothing(
    signed_in: TestClient, alex: dict[str, Any], alexs_claude: Claude
) -> None:
    signed_in.patch(f"{ACCOUNTS}/{alex['id']}", json={"role": "viewer"})
    assert "search_home" in alexs_claude.tool_names()
    assert "create_item" not in alexs_claude.tool_names()
    assert alexs_claude.refusal("create_item", name="Drill")["code"] == "not_allowed"
