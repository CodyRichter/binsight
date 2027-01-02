import json
import re
from collections.abc import Callable
from typing import Any

import pytest
from fastapi.testclient import TestClient

from app.features.auth.service import allows
from app.models import Role
from tests.builders import AcceptanceHome
from tests.core.test_access import NEEDS
from tests.mcp.conftest import Claude, mcp_request
from tests.mcp.test_parity import NO_TOOL

SERIAL_NUMBER = "SERIAL-77"
ORDER_LINK = "https://shop.test/order"
PRICE_CENTS = 987654
RECEIPT = "receipt.pdf"
WEB_LINK = "https://maker.test/manual"
PRIVATE = [SERIAL_NUMBER, ORDER_LINK, str(PRICE_CENTS), RECEIPT, WEB_LINK]

type Member = tuple[TestClient, Claude]


@pytest.fixture
def member(sign_in_as: Callable[[Role], TestClient]) -> Callable[[Role], Member]:
    """Someone with a role, signed in to the app, and their AI agent."""

    def with_role(role: Role) -> Member:
        person = sign_in_as(role)
        made = person.post("/api/auth/mcp-credentials", json={"name": "Agent"}).json()
        return person, Claude(person, made["secret"])

    return with_role


@pytest.fixture
def private_item(signed_in: TestClient, claude: Claude, home: AcceptanceHome) -> str:
    """An item with every private detail, moved so that every kind of answer can list it."""
    item = home.hdmi_cable
    details = {
        "serial_number": SERIAL_NUMBER,
        "order_link": ORDER_LINK,
        "price_cents": PRICE_CENTS,
    }
    claude.call("update_item", item_id=item, changes=details)
    claude.call("attach_web_link", item_id=item, url=WEB_LINK)
    file = (RECEIPT, b"%PDF-1.4\n%%EOF")
    assert signed_in.post(f"/api/items/{item}/files", files={"file": file}).status_code == 201
    claude.call("move_item", item_id=item, location_id=home.tools)
    return item


def _told(claude: Claude) -> tuple[str, list[dict[str, Any]]]:
    """What an agent is told when it connects, and the tools it is given."""
    hello = {
        "protocolVersion": "2025-06-18",
        "capabilities": {},
        "clientInfo": {"name": "test", "version": "1"},
    }
    connected = mcp_request(claude.client, claude.secret, "initialize", hello).json()["result"]
    listed = mcp_request(claude.client, claude.secret, "tools/list").json()["result"]["tools"]
    return connected["instructions"], listed


def _reads(item: str, home: AcceptanceHome) -> list[tuple[str, str, dict[str, object]]]:
    """Each way to read an item: the route's address, and the tool with what it is given."""
    inside = {"location_id": home.home, "everything_inside": True}
    return [
        (f"/api/items/{item}", "get_item", {"item_ids": [item]}),
        (f"/api/items?location_id={home.home}&everything_inside=true", "list_items", inside),
        ("/api/search?query=HDMI", "search_home", {"query": "HDMI"}),
        ("/api/views/recently-moved", "list_view_rows", {"view": "recently-moved"}),
        (f"/api/items/{item}/attachments", "list_item_attachments", {"item_id": item}),
        (f"/api/contents-sheet/{home.home}", "get_contents_sheet", {"location_id": home.home}),
    ]


@pytest.mark.parametrize("role", list(Role))
def test_an_agent_is_given_exactly_the_tools_its_owner_s_role_allows(
    member: Callable[[Role], Member], role: Role
) -> None:
    _person, agent = member(role)
    allowed = {operation for operation, needed in NEEDS.items() if allows(role, needed)}
    assert agent.tool_names() == (allowed - NO_TOOL) | {"get_label_image"}


@pytest.mark.parametrize("role", list(Role))
def test_an_agent_is_told_only_of_tools_it_has(
    member: Callable[[Role], Member], role: Role
) -> None:
    _person, agent = member(role)
    instructions, tools = _told(agent)
    texts = [instructions, *(tool["description"] for tool in tools)]
    named = {word for text in texts for word in re.findall(r"\b[a-z]+(?:_[a-z]+)+\b", text)}
    missing = (named & NEEDS.keys()) - {tool["name"] for tool in tools}
    assert missing == set()
    assert ("can only view" in instructions) == (role == Role.viewer)


def test_a_view_account_and_its_agent_are_told_no_private_details(
    member: Callable[[Role], Member], private_item: str, home: AcceptanceHome
) -> None:
    person, agent = member(Role.viewer)
    for address, tool, given in _reads(private_item, home):
        shown, told = person.get(address).text, json.dumps(agent.call(tool, **given))
        assert private_item in told or tool in {"list_item_attachments", "get_contents_sheet"}
        assert [detail for detail in PRIVATE if detail in shown + told] == [], tool


def test_an_edit_account_s_agent_is_told_the_private_details_its_owner_sees(
    member: Callable[[Role], Member], private_item: str
) -> None:
    _person, agent = member(Role.editor)
    item = agent.item(private_item)
    attached = json.dumps(agent.call("list_item_attachments", item_id=private_item))
    assert (item["serial_number"], item["price_cents"]) == (SERIAL_NUMBER, PRICE_CENTS)
    assert item["order_link"] == ORDER_LINK
    assert RECEIPT in attached
    assert WEB_LINK in attached
