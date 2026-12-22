from tests.builders import AcceptanceHome
from tests.mcp.conftest import Claude


def test_claude_runs_a_view(claude: Claude, home: AcceptanceHome) -> None:
    claude.call("change_items_status", item_ids=[home.hdmi_cable], status="out", out_with="Sam")
    views = {each["view"]: each["count"] for each in claude.call("list_views")["items"]}
    assert views["out"] == 1
    rows = claude.call("list_view_rows", view="out")["items"]
    assert [row["out_with"] for row in rows] == ["Sam"]


def test_claude_filters_a_search_by_a_typed_location_code(
    claude: Claude, home: AcceptanceHome
) -> None:
    typed = home.cables.lower().replace("-", "")
    found = claude.call("search_home", filters={"location_id": typed})["results"]
    assert [each["item"]["name"] for each in found if each["kind"] == "item"] == [
        "HDMI cable",
        "USB-C charger",
    ]
