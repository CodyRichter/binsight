from fastapi.testclient import TestClient

LOCATIONS = "/api/locations"


def _create(client: TestClient, name: str, kind: str, parent_id: str | None = None) -> str:
    response = client.post(LOCATIONS, json={"name": name, "type": kind, "parent_id": parent_id})
    assert response.status_code == 201
    location_id: str = response.json()["id"]
    return location_id


def test_creating_a_location_answers_with_it_and_its_history_entry(signed_in: TestClient) -> None:
    response = signed_in.post(LOCATIONS, json={"name": " Home ", "type": "site"})
    assert response.status_code == 201
    body = response.json()
    assert body["history_entry_id"]
    assert body == {
        "id": body["id"],
        "name": "Home",
        "type": "site",
        "parent_id": None,
        "summary": None,
        "icon": None,
        "own_item_id": None,
        "path": [{"id": body["id"], "name": "Home", "type": "site"}],
        "direct_item_count": 0,
        "item_count": 0,
        "photo": None,
        "picture": None,
        "tile_photos": [],
        "direct_photos": [],
        "deleted_at": None,
        "history_entry_id": body["history_entry_id"],
    }


def test_undoing_an_added_location_removes_it_unless_something_is_in_it(
    signed_in: TestClient,
) -> None:
    home = signed_in.get(LOCATIONS).json()["locations"][0]["id"]
    room = {"type": "room", "parent_id": home}
    garage = signed_in.post(LOCATIONS, json={**room, "name": "Garage"}).json()
    attic = signed_in.post(LOCATIONS, json={**room, "name": "Attic"}).json()
    _create(signed_in, "Shelf 2", "shelf", attic["id"])
    undone = signed_in.post(f"/api/history/{garage['history_entry_id']}/undo")
    assert undone.status_code == 200
    refused = signed_in.post(f"/api/history/{attic['history_entry_id']}/undo")
    assert refused.json()["error"]["code"] == "changed_since"
    left = {location["name"] for location in signed_in.get(LOCATIONS).json()["locations"]}
    assert left == {"Home", "Attic", "Shelf 2"}


def test_the_tree_is_listed_whole(signed_in: TestClient) -> None:
    home = signed_in.get(LOCATIONS).json()["locations"][0]["id"]
    garage = _create(signed_in, "Garage", "room", home)
    response = signed_in.get(LOCATIONS)
    assert response.status_code == 200
    assert [location["id"] for location in response.json()["locations"]] == [home, garage]


def test_one_location_is_read_by_its_identifier(signed_in: TestClient) -> None:
    home = _create(signed_in, "Home", "site")
    garage = _create(signed_in, "Garage", "room", home)
    response = signed_in.get(f"{LOCATIONS}/{garage}")
    assert response.status_code == 200
    assert [step["name"] for step in response.json()["path"]] == ["Home", "Garage"]


def test_an_unknown_location_is_not_found(signed_in: TestClient) -> None:
    response = signed_in.get(f"{LOCATIONS}/made-up")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "location_not_found"


def test_a_blank_name_is_refused_in_the_error_shape(signed_in: TestClient) -> None:
    response = signed_in.post(LOCATIONS, json={"name": "  ", "type": "site"})
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_failed"
    assert list(error["details"]["fields"]) == ["name"]


def test_a_room_without_a_parent_is_refused(signed_in: TestClient) -> None:
    response = signed_in.post(LOCATIONS, json={"name": "Garage", "type": "room"})
    assert response.status_code == 422
    assert response.json()["error"]["message"] == (
        "A site has no parent, and every other location has one."
    )


def test_locations_are_not_read_or_added_signed_out(signed_out: TestClient) -> None:
    read = signed_out.get(LOCATIONS)
    added = signed_out.post(LOCATIONS, json={"name": "Home", "type": "site"})
    codes = [response.json()["error"]["code"] for response in (read, added)]
    assert codes == ["not_signed_in", "not_signed_in"]
