import json
import re
from typing import Any

import sqlalchemy as sa
from alembic import command
from alembic.autogenerate import compare_metadata
from alembic.config import Config
from alembic.runtime.migration import MigrationContext
from sqlalchemy import Engine, text

from app.core.database import create_database_engine, open_write_session
from app.core.migrate import migrate_database
from app.core.settings import BACKEND_DIRECTORY, Settings
from app.features.history import service as history
from app.features.items import service as items
from app.models import Model
from tests.builders import APP_ACTOR, NOW
from tests.photos import photo


def _current_revision(engine: Engine) -> str | None:
    with engine.connect() as connection:
        return MigrationContext.configure(connection).get_current_revision()


def test_migrations_build_the_tables_the_models_describe(settings: Settings) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    migrate_database(engine, settings)
    with engine.connect() as connection:
        differences = compare_metadata(MigrationContext.configure(connection), Model.metadata)
    assert differences == []


def test_a_fresh_install_is_migrated_without_taking_a_copy(settings: Settings) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    migrate_database(engine, settings)
    assert _current_revision(engine) is not None
    assert not settings.backups_directory.exists()


def test_a_database_already_at_the_newest_schema_is_left_alone(settings: Settings) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    migrate_database(engine, settings)
    migrate_database(engine, settings)
    assert not settings.backups_directory.exists()


def test_items_from_before_checks_are_in_place_after_migrating(settings: Settings) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0007")
        connection.execute(
            text(
                "INSERT INTO item (id, name, quantity, created_at, updated_at)"
                " VALUES ('drill', 'Drill', 1, '2026-11-16 12:00:00', '2026-11-16 12:00:00')"
            )
        )
    migrate_database(engine, settings)
    with engine.connect() as connection:
        status = connection.execute(text("SELECT status FROM item WHERE id = 'drill'")).scalar()
    assert status == "in_place"


def test_items_from_before_details_keep_their_fields_and_have_none_yet(
    settings: Settings,
) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0008")
        connection.execute(
            text(
                "INSERT INTO item (id, name, quantity, status, created_at, updated_at)"
                " VALUES ('drill', 'Drill', 2, 'missing', '2026-11-16 12:00:00',"
                " '2026-11-16 12:00:00')"
            )
        )
    migrate_database(engine, settings)
    with engine.connect() as connection:
        row = connection.execute(
            text("SELECT name, quantity, status, category_id, notes FROM item WHERE id = 'drill'")
        ).one()
    assert tuple(row) == ("Drill", 2, "missing", None, None)


def test_items_from_before_lending_keep_their_status_and_are_with_nobody(
    settings: Settings,
) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0009")
        connection.execute(
            text(
                "INSERT INTO item (id, name, quantity, status, brand, created_at, updated_at)"
                " VALUES ('drill', 'Drill', 1, 'missing', 'Makita', '2026-11-16 12:00:00',"
                " '2026-11-16 12:00:00')"
            )
        )
        connection.execute(text("INSERT INTO item_tag (item_id, tag) VALUES ('drill', '18v')"))
    migrate_database(engine, settings)
    with engine.connect() as connection:
        row = connection.execute(
            text("SELECT status, brand, out_with, retired_at FROM item WHERE id = 'drill'")
        ).one()
        tags = connection.execute(text("SELECT tag FROM item_tag WHERE item_id = 'drill'")).all()
    assert tuple(row) == ("missing", "Makita", None, None)
    assert [tuple(tag) for tag in tags] == [("18v",)]


def test_items_with_photos_survive_upgrades_that_rebuild_the_item_table(
    settings: Settings,
) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0008")
        connection.execute(
            text(
                "INSERT INTO item (id, name, quantity, status, created_at, updated_at)"
                " VALUES ('drill', 'Drill', 1, 'in_place', '2026-11-16 12:00:00',"
                " '2026-11-16 12:00:00')"
            )
        )
        connection.execute(
            text(
                "INSERT INTO attachment"
                " (id, item_id, kind, path, filename, position, created_at, updated_at)"
                " VALUES ('photo', 'drill', 'photo', 'attachments/photo.jpg', NULL, 0,"
                " '2026-11-16 12:00:00', '2026-11-16 12:00:00')"
            )
        )
    migrate_database(engine, settings)
    with engine.connect() as connection:
        owner = connection.execute(text("SELECT item_id FROM attachment")).scalar()
    assert owner == "drill"


def test_items_lent_before_out_existed_are_out_with_the_same_person(settings: Settings) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0010")
        connection.execute(
            text(
                "INSERT INTO item (id, name, quantity, status, lent_to, lent_at, created_at,"
                " updated_at) VALUES ('drill', 'Drill', 1, 'lent_out', 'Sam',"
                " '2026-11-16 12:00:00', '2026-11-16 12:00:00', '2026-11-16 12:00:00')"
            )
        )
    migrate_database(engine, settings)
    with engine.connect() as connection:
        row = connection.execute(text("SELECT status, out_with, out_at FROM item")).one()
    assert tuple(row) == ("out", "Sam", "2026-11-16 12:00:00")


def test_photos_from_before_files_stay_their_item_s_jpeg_photos(settings: Settings) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0011")
        connection.execute(
            text(
                "INSERT INTO item (id, name, quantity, status, created_at, updated_at)"
                " VALUES ('drill', NULL, 1, 'in_place', '2026-11-16 12:00:00',"
                " '2026-11-16 12:00:00')"
            )
        )
        connection.execute(
            text(
                "INSERT INTO attachment"
                " (id, item_id, kind, path, filename, position, created_at, updated_at)"
                " VALUES ('photo', 'drill', 'photo', 'attachments/photo.jpg', NULL, 0,"
                " '2026-11-16 12:00:00', '2026-11-16 12:00:00')"
            )
        )
    migrate_database(engine, settings)
    with engine.connect() as connection:
        row = connection.execute(
            text("SELECT item_id, location_id, kind, path, content_type FROM attachment")
        ).one()
    assert tuple(row) == ("drill", None, "photo", "attachments/photo.jpg", "image/jpeg")


def test_locations_from_before_ordering_keep_their_order_among_siblings(
    settings: Settings,
) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0012")
        connection.execute(
            text(
                "INSERT INTO location (id, name, type, parent_id, created_at, updated_at) VALUES"
                " ('home', 'Home', 'site', NULL, '2026-11-16 12:00:00', '2026-11-16 12:00:00'),"
                " ('shed', 'Shed', 'room', 'home', '2026-11-16 12:02:00', '2026-11-16 12:02:00'),"
                " ('attic', 'Attic', 'room', 'home', '2026-11-16 12:01:00',"
                " '2026-11-16 12:01:00')"
            )
        )
    migrate_database(engine, settings)
    with engine.connect() as connection:
        rows = connection.execute(
            text("SELECT name, position, deleted_at FROM location ORDER BY name")
        ).all()
    assert [tuple(row) for row in rows] == [
        ("Attic", 0, None),
        ("Home", 0, None),
        ("Shed", 1, None),
    ]


CHECKED_HOME = (
    "INSERT INTO location (id, name, type, position, created_at, updated_at)"
    " VALUES ('shed', 'Shed', 'site', 0, :at, :at)",
    'INSERT INTO "check" (id, location_id, checked_at, actor, created_at, updated_at)'
    " VALUES ('looked', 'shed', :at, 'app', :at, :at)",
    "INSERT INTO history_entry (id, at, actor, action)"
    " VALUES ('entry', :at, 'app', 'location.checked')",
    "INSERT INTO history_change (id, entry_id, record_type, record_id, before, after)"
    " VALUES ('one', 'entry', 'check', 'looked', NULL, '{}'),"
    " ('two', 'entry', 'item', 'drill', '{\"status\": \"in_place\"}',"
    ' \'{"status": "missing"}\')',
)


def test_checks_are_dropped_and_the_items_a_check_marked_missing_stay_recorded(
    settings: Settings,
) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0014")
        for statement in CHECKED_HOME:
            connection.execute(text(statement), {"at": "2026-11-16 12:00:00"})
    migrate_database(engine, settings)
    with engine.connect() as connection:
        tables = connection.execute(
            text("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'check'")
        ).all()
        kept = connection.execute(text("SELECT record_type FROM history_change")).scalars().all()
    assert tables == []
    assert kept == ["item"]


def _a_labeled_home_at_0015(settings: Settings) -> Engine:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0015")
        for statement in (
            "INSERT INTO location (id, name, type, parent_id, position, created_at, updated_at)"
            " VALUES ('old-home', 'Home', 'site', NULL, 0, :at, :at),"
            " ('old-bin', 'Cables', 'bin', 'old-home', 0, :at, :at)",
            "INSERT INTO item (id, name, quantity, status, home_location_id, created_at,"
            " updated_at) VALUES ('drill', 'Drill', 1, 'in_place', 'old-bin', :at, :at)",
            "INSERT INTO label (id, number, code, location_id, claimed_at, created_at, updated_at)"
            " VALUES ('sticker', 14, 'B-014', 'old-bin', :at, :at, :at)",
            "INSERT INTO saved_search (id, name, query, location_id, pinned, created_at,"
            " updated_at) VALUES ('kept', 'In cables', '', 'old-bin', 0, :at, :at)",
            "INSERT INTO history_entry (id, at, actor, action) VALUES"
            " ('made', :at, 'app', 'location.created'), ('claimed', :at, 'app', 'label.claimed')",
            "INSERT INTO history_change (id, entry_id, record_type, record_id, before, after)"
            " VALUES ('made-bin', 'made', 'location', 'old-bin', NULL,"
            ' \'{"parent_id": "old-home"}\'),'
            " ('claimed-label', 'claimed', 'label', 'sticker', NULL,"
            ' \'{"location_id": "old-bin"}\')',
        ):
            connection.execute(text(statement), {"at": "2026-11-16 12:00:00"})
    return engine


def test_locations_from_before_codes_are_given_codes_everything_still_points_at(
    settings: Settings,
) -> None:
    engine = _a_labeled_home_at_0015(settings)
    migrate_database(engine, settings)
    with engine.connect() as connection:
        rows = connection.execute(text("SELECT name, id FROM location")).all()
        codes: dict[str, str] = dict(rows)
        parent = connection.execute(text("SELECT parent_id FROM location WHERE name = 'Cables'"))
        home = connection.execute(text("SELECT home_location_id FROM item")).scalar()
        changes = connection.execute(text("SELECT record_id, after FROM history_change")).all()
        actions = connection.execute(text("SELECT action FROM history_entry")).scalars().all()
    assert all(re.fullmatch(r"[A-Z0-9]{3}-[A-Z0-9]{3}", code) for code in codes.values())
    assert (parent.scalar(), home) == (codes["Home"], codes["Cables"])
    assert [tuple(change) for change in changes] == [
        (codes["Cables"], f'{{"parent_id": "{codes["Home"]}"}}')
    ]
    assert actions == ["location.created"]


def test_the_old_owner_is_dropped_and_the_home_is_kept(settings: Settings) -> None:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0016")
        for statement in (
            "INSERT INTO owner (id, password_hash, created_at, updated_at)"
            " VALUES ('owner', 'scrypt$hash', :at, :at)",
            "INSERT INTO login_session (id, owner_id, secret_hash, created_at, updated_at,"
            " expires_at) VALUES ('device', 'owner', 'secret', :at, :at, :at)",
            "INSERT INTO item (id, name, quantity, status, created_at, updated_at)"
            " VALUES ('drill', 'Drill', 1, 'in_place', :at, :at)",
            "INSERT INTO history_entry (id, at, actor, action) VALUES ('made', :at, 'app', 'x')",
        ):
            connection.execute(text(statement), {"at": "2026-11-20 12:00:00"})
    migrate_database(engine, settings)
    with engine.connect() as connection:
        names = connection.execute(text("SELECT name FROM item")).scalars().all()
        accounts = connection.execute(text("SELECT count(*) FROM account")).scalar()
        username = connection.execute(text("SELECT username FROM history_entry")).scalar()
    engine.dispose()
    assert (names, accounts, username) == (["Drill"], 0, None)


type Rows = dict[str, list[dict[str, Any]]]

AT = "2026-11-16 12:00:00"
MADE = {"created_at": AT, "updated_at": AT}


def _a_home_at_0020(settings: Settings, rows: Rows) -> Engine:
    settings.data_directory.mkdir()
    engine = create_database_engine(settings.database_path)
    config = Config()
    config.set_main_option("script_location", str(BACKEND_DIRECTORY / "migrations"))
    with engine.begin() as connection:
        config.attributes["connection"] = connection
        command.upgrade(config, "0020")
        for table, records in rows.items():
            for record in records:
                columns: list[sa.ColumnClause[Any]] = [sa.column(name) for name in record]
                connection.execute(sa.insert(sa.table(table, *columns)).values(record))
    return engine


def _item(identifier: str, status: str = "in_place", **fields: object) -> dict[str, Any]:
    return {"id": identifier, "name": identifier, "quantity": 1, "status": status, **MADE, **fields}


def _entry(identifier: str, action: str, undone_by: str | None = None) -> dict[str, Any]:
    entry = {"id": identifier, "at": AT, "actor": "app", "action": action}
    return entry | {"undone_by": undone_by}


def _change(entry_id: str, record: str, before: object, after: object) -> dict[str, Any]:
    record_type, record_id = record.split(":")
    return {
        "id": f"{entry_id} {record}",
        "entry_id": entry_id,
        "record_type": record_type,
        "record_id": record_id,
        "before": None if before is None else json.dumps(before),
        "after": json.dumps(after),
    }


def _history(engine: Engine) -> dict[str, tuple[str, list[tuple[Any, Any]]]]:
    query = (
        "SELECT history_entry.id, action, before, after FROM history_entry"
        " LEFT JOIN history_change ON entry_id = history_entry.id"
    )
    recorded: dict[str, tuple[str, list[tuple[Any, Any]]]] = {}
    with engine.connect() as connection:
        for entry_id, action, before, after in connection.execute(text(query)):
            _, changes = recorded.setdefault(entry_id, (action, []))
            if after is not None:
                changes.append((before and json.loads(before), json.loads(after)))
    return recorded


LENT_AT = "2026-11-16T12:00:00+00:00"
HOME = {"status": "in_place", "lent_to": None, "lent_at": None}
WITH_SAM = {"status": "lent_out", "lent_to": "Sam", "lent_at": LENT_AT}
LOST_HERE = {"status": "missing", "home_location_id": "K7Q-4MZ"}
AWAY: Rows = {
    "location": [
        {"id": code, "name": code, "type": "site", "position": 0, **MADE}
        for code in ("K7Q-4MZ", "B2C-3D4")
    ],
    "item": [
        _item("drill", "in_use"),
        _item("ladder", "lent_out", lent_to="Sam", lent_at=AT),
        _item("saw"),
        _item("torch", "missing"),
    ],
    "history_entry": [
        _entry("used", "item.status_changed"),
        _entry("lent", "item.lent"),
        _entry("returned", "item.returned"),
        _entry("lost", "item.marked_missing"),
        _entry("found-there", "item.found"),
        _entry("found-elsewhere", "item.found"),
    ],
    "history_change": [
        _change("used", "item:drill", {"status": "in_place"}, {"status": "in_use"}),
        _change("lent", "item:ladder", HOME, WITH_SAM),
        _change("returned", "item:saw", WITH_SAM, HOME),
        _change("lost", "item:torch", {"status": "in_place"}, {"status": "missing"}),
        _change("found-there", "item:saw", LOST_HERE, LOST_HERE | {"status": "in_place"}),
        _change(
            "found-elsewhere",
            "item:drill",
            LOST_HERE,
            {"status": "in_place", "home_location_id": "B2C-3D4"},
        ),
    ],
}


def test_items_in_use_or_lent_are_out_and_history_says_so(settings: Settings) -> None:
    engine = _a_home_at_0020(settings, AWAY)
    migrate_database(engine, settings)
    with engine.connect() as connection:
        query = "SELECT id, status, out_with, out_at FROM item ORDER BY id"
        rows = [tuple(row) for row in connection.execute(text(query))]
    assert rows == [
        ("drill", "out", None, None),
        ("ladder", "out", "Sam", AT),
        ("saw", "in_place", None, None),
        ("torch", "missing", None, None),
    ]
    recorded = _history(engine)
    moved = [entry_id for entry_id, (action, _) in recorded.items() if action == "item.moved"]
    assert moved == ["found-elsewhere"]
    assert {action for action, _ in recorded.values()} == {"item.moved", "item.status_changed"}
    assert recorded["used"][1] == [({"status": "in_place"}, {"status": "out"})]
    assert recorded["lent"][1] == [
        (
            {"status": "in_place", "out_with": None, "out_at": None},
            {"status": "out", "out_with": "Sam", "out_at": LENT_AT},
        )
    ]


def test_a_loan_from_before_out_existed_can_still_be_undone(settings: Settings) -> None:
    engine = _a_home_at_0020(settings, AWAY)
    migrate_database(engine, settings)
    with open_write_session(engine) as session:
        history.undo(session, settings, "lent", APP_ACTOR, NOW)
        history.undo(session, settings, "returned", APP_ACTOR, NOW)
        ladder, saw = items.get_item(session, "ladder"), items.get_item(session, "saw")
    assert (ladder.status, ladder.out_with) == ("in_place", None)
    assert (saw.status, saw.out_with, saw.out_at) == ("out", "Sam", NOW)


PAIR = {"item_id": "drill", "other_item_id": "spare", "kind": "belongs_with"}
REMOVED: Rows = {
    "item": [
        _item("drill", quantity=3, warranty_ends="2028-01-05", return_ends="2026-12-01"),
        _item("spare", deleted_at=AT),
    ],
    "item_link": [{"id": "pair", **PAIR, **MADE}],
    "saved_search": [{"id": "kept", "name": "Tools", "query": "drill", "pinned": True, **MADE}],
    "history_entry": [
        _entry("unlinked", "history.undone"),
        _entry("linked", "item.linked", undone_by="unlinked"),
        _entry("saved", "saved_search.created"),
        _entry("merged", "item.merged"),
        _entry("dated", "item.updated"),
        _entry("detailed", "item.updated"),
        _entry("bare", "location.checked"),
    ],
    "history_change": [
        _change("linked", "link:pair", None, PAIR),
        _change("unlinked", "link:pair", PAIR, {}),
        _change("saved", "saved_search:kept", None, {"name": "Tools"}),
        _change("merged", "link:pair", {"item_id": "spare"}, {"item_id": "drill"}),
        _change("merged", "item:drill", {"quantity": 2}, {"quantity": 3}),
        _change("dated", "item:drill", {"return_ends": None}, {"return_ends": "2026-12-01"}),
        _change(
            "detailed",
            "item:drill",
            {"return_ends": None, "warranty_ends": None},
            {"return_ends": "2026-12-01", "warranty_ends": "2028-01-05"},
        ),
    ],
}


def test_saved_searches_links_and_return_dates_go_and_everything_else_stays(
    settings: Settings,
) -> None:
    engine = _a_home_at_0020(settings, REMOVED)
    migrate_database(engine, settings)
    with engine.connect() as connection:
        tables = connection.execute(text("SELECT name FROM sqlite_master WHERE type = 'table'"))
        assert not {"saved_search", "item_link"} & set(tables.scalars())
        query = "SELECT quantity, warranty_ends FROM item WHERE id = 'drill'"
        assert tuple(connection.execute(text(query)).one()) == (3, "2028-01-05")
    assert _history(engine) == {
        "merged": ("item.merged", [({"quantity": 2}, {"quantity": 3})]),
        "detailed": ("item.updated", [({"warranty_ends": None}, {"warranty_ends": "2028-01-05"})]),
        "bare": ("location.checked", []),
    }


def test_a_print_address_keeps_only_where_labelqueue_is(settings: Settings) -> None:
    image_route = "http://printer.test:8000/api/print/image?size=3x2&margin=0&wait=true"
    other = "http://other.test/print"
    rows: Rows = {
        "install_settings": [
            {"id": 1, "print_address": image_route},
            {"id": 2, "print_address": other},
            {"id": 3, "print_address": None},
        ]
    }
    engine = _a_home_at_0020(settings, rows)
    migrate_database(engine, settings)
    with engine.connect() as connection:
        query = "SELECT print_address FROM install_settings ORDER BY id"
        kept = list(connection.execute(text(query)).scalars())
    assert kept == ["http://printer.test:8000", other, None]


def _photo_row(photo_id: str) -> dict[str, Any]:
    path = f"attachments/{photo_id}.jpg"
    return {
        "id": photo_id,
        "item_id": "drill",
        "kind": "photo",
        "path": path,
        "position": 0,
        **MADE,
    }


def test_photos_from_before_previews_get_one_unless_their_file_is_lost_or_damaged(
    settings: Settings,
) -> None:
    photos = [_photo_row(photo_id) for photo_id in ("good", "damaged", "lost")]
    engine = _a_home_at_0020(settings, {"item": [_item("drill")], "attachment": photos})
    settings.attachments_directory.mkdir()
    (settings.attachments_directory / "good.jpg").write_bytes(photo(size=(400, 200)))
    (settings.attachments_directory / "damaged.jpg").write_bytes(b"not a photo")
    migrate_database(engine, settings)
    with engine.connect() as connection:
        rows = connection.execute(text("SELECT id, preview FROM attachment")).all()
    previews = {photo_id: preview for photo_id, preview in rows}
    assert previews["good"].startswith("data:image/webp;base64,")
    assert (previews["damaged"], previews["lost"]) == (None, None)


def test_accounts_from_before_password_links_stay_signed_in_and_can_be_used(
    settings: Settings,
) -> None:
    account = {"username": "sam", "password_hash": "scrypt$hash", "role": "admin", **MADE}
    device = {"account_id": "sam", "secret_hash": "secret", "expires_at": AT, **MADE}
    rows: Rows = {
        "account": [{"id": "sam", **account}],
        "login_session": [{"id": "phone", **device}],
    }
    engine = _a_home_at_0020(settings, rows)
    migrate_database(engine, settings)
    with engine.connect() as connection:
        accounts = connection.execute(
            text("SELECT username, password_hash, role, disabled_at FROM account")
        ).all()
        devices = connection.execute(text("SELECT account_id FROM login_session")).scalars().all()
    engine.dispose()
    assert [tuple(row) for row in accounts] == [("sam", "scrypt$hash", "admin", None)]
    assert devices == ["sam"]


def _account(name: str, role: str, created_at: str) -> dict[str, Any]:
    times = {"created_at": created_at, "updated_at": AT}
    return {"id": name, "username": name, "password_hash": "x", "role": role, **times}


def test_credentials_from_before_they_had_accounts_go_to_the_first_admin(
    settings: Settings,
) -> None:
    rows: Rows = {
        "account": [
            _account("kim", "admin", "2026-11-18 12:00:00"),
            _account("alex", "editor", "2026-11-16 12:00:00"),
            _account("sam", "admin", "2026-11-17 12:00:00"),
        ],
        "mcp_credential": [{"id": "laptop", "name": "Laptop", "secret_hash": "secret", **MADE}],
    }
    engine = _a_home_at_0020(settings, rows)
    migrate_database(engine, settings)
    with engine.connect() as connection:
        kept = connection.execute(text("SELECT id, account_id FROM mcp_credential")).all()
    engine.dispose()
    assert [tuple(row) for row in kept] == [("laptop", "sam")]


def test_credentials_of_an_install_with_no_accounts_go(settings: Settings) -> None:
    credential = {"id": "laptop", "name": "Laptop", "secret_hash": "secret", **MADE}
    engine = _a_home_at_0020(settings, {"mcp_credential": [credential]})
    migrate_database(engine, settings)
    with engine.connect() as connection:
        kept = connection.execute(text("SELECT count(*) FROM mcp_credential")).scalar()
    engine.dispose()
    assert kept == 0


def test_old_changes_by_claude_go_to_the_only_account_there_was(settings: Settings) -> None:
    def entry(identifier: str, actor: str, day: int, username: str | None = None) -> dict[str, Any]:
        made = {"id": identifier, "actor": actor, "action": "item.created", "username": username}
        return {**made, "at": f"2026-11-{day} 12:00:00"}

    rows: Rows = {
        "account": [
            _account("sam", "admin", "2026-11-12 12:00:00"),
            _account("alex", "editor", "2026-11-16 12:00:00"),
        ],
        "history_entry": [
            entry("before accounts", "mcp", 11),
            entry("only sam", "mcp", 14),
            entry("sam or alex", "mcp", 18),
            entry("known", "mcp", 14, "robin"),
            entry("in the app", "app", 14),
        ],
    }
    engine = _a_home_at_0020(settings, rows)
    migrate_database(engine, settings)
    with engine.connect() as connection:
        made_by = connection.execute(text("SELECT id, username FROM history_entry")).all()
    engine.dispose()
    assert {row[0]: row[1] for row in made_by} == {
        "before accounts": None,
        "only sam": "sam",
        "sam or alex": None,
        "known": "robin",
        "in the app": None,
    }
