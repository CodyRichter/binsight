import re
from collections.abc import Callable

from fastapi.testclient import TestClient

from app.core.settings import Settings
from app.main import build_app
from app.models import Role

# What each route needs (decision 0022); every route must be named in exactly one set.
# An upload's address and a password link are secrets, and so their own permission
# (decisions 0025 and 0022). A label's image shows only what is printed on the label.
ANYONE = {
    "get_health",
    "get_auth_status",
    "create_first_admin",
    "sign_in",
    "sign_out",
    "open_password_link",
    "use_password_link",
    "send_upload",
    "get_label_image",
}
VIEWER = {
    "count_inbox",
    "get_attachment_file",
    "get_contents_sheet",
    "get_item",
    "get_location",
    "list_categories",
    "list_inbox",
    "list_item_attachments",
    "list_items",
    "list_locations",
    "list_tags",
    "list_view_rows",
    "list_views",
    "search_home",
    "get_account_photo",
    "list_own_devices",
    "sign_out_device",
    "remove_own_photo",
    "set_own_photo",
    "update_own_account",
    "change_own_password",
}
EDITOR = {
    "get_insurance_list",
    "get_print_address",
    "list_history",
    "create_upload",
    "add_item_photo",
    "add_item_by_photo",
    "add_items",
    "make_own_item",
    "attach_file",
    "attach_web_link",
    "change_items_category",
    "change_items_status",
    "check_printer",
    "create_item",
    "create_location",
    "delete_item",
    "delete_items",
    "delete_location",
    "duplicate_item",
    "merge_item",
    "merge_location",
    "move_item",
    "move_items",
    "move_location",
    "print_label",
    "remove_item_attachment",
    "replace_item_photo",
    "set_item_main_photo",
    "remove_location_photo",
    "reorder_location",
    "restore_item",
    "restore_location",
    "set_location_photo",
    "tag_items",
    "undo_history_entry",
    "update_item",
    "update_items",
    "update_location",
}
ADMIN = {
    "back_up_now",
    "create_account",
    "create_mcp_credential",
    "create_password_link",
    "delete_account",
    "export_everything",
    "import_items",
    "list_accounts",
    "list_backups",
    "list_mcp_credentials",
    "remove_account_photo",
    "set_account_photo",
    "revoke_mcp_credential",
    "set_print_address",
    "update_account",
}
NEEDS = {
    **dict.fromkeys(VIEWER, Role.viewer),
    **dict.fromkeys(EDITOR, Role.editor),
    **dict.fromkeys(ADMIN, Role.admin),
}
BELOW = {Role.editor: Role.viewer, Role.admin: Role.editor}


def _api_operations(settings: Settings) -> list[tuple[str, str, str]]:
    paths = build_app(settings).openapi()["paths"]
    return [
        (method.upper(), path, operation["operationId"])
        for path, operations in paths.items()
        for method, operation in operations.items()
    ]


def _send(client: TestClient, method: str, path: str) -> int:
    return client.request(method, re.sub(r"\{[^}]+\}", "x", path)).status_code


def test_every_route_is_named_as_needing_a_role_or_open_to_anyone(settings: Settings) -> None:
    operations = sorted(operation for _method, _path, operation in _api_operations(settings))
    assert operations == sorted([*ANYONE, *VIEWER, *EDITOR, *ADMIN])


def test_every_route_needing_a_role_is_refused_signed_out(
    settings: Settings, signed_out: TestClient
) -> None:
    for method, path, operation in _api_operations(settings):
        if operation in NEEDS:
            assert _send(signed_out, method, path) == 401, f"{method} {path} answered signed out"


def test_every_route_is_refused_to_the_role_below_the_one_it_needs(
    settings: Settings, sign_in_as: Callable[[Role], TestClient]
) -> None:
    clients = {role: sign_in_as(role) for role in BELOW.values()}
    for method, path, operation in _api_operations(settings):
        needed = NEEDS.get(operation)
        if needed in BELOW:
            below = clients[BELOW[needed]]
            assert _send(below, method, path) == 403, f"{method} {path} answered a lower role"
