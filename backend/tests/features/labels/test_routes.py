import json
from collections.abc import Iterator
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from io import BytesIO
from threading import Thread
from typing import ClassVar

import pytest
from fastapi.testclient import TestClient
from httpx2 import Response
from PIL import Image

from app.core.database import create_database_engine, open_write_session
from app.core.settings import Settings
from app.features.labels import service
from app.features.labels.label_image import draw_label
from app.features.labels.schemas import PrintAddress

LABELS = "/api/labels"


def _site(client: TestClient) -> str:
    response = client.post("/api/locations", json={"name": "Home", "type": "site"})
    location_id: str = response.json()["id"]
    return location_id


def test_a_label_printer_can_fetch_a_label_without_signing_in(
    signed_in: TestClient, signed_out: TestClient
) -> None:
    response = signed_out.get(f"{LABELS}/{_site(signed_in)}/image")
    assert (response.status_code, response.headers["content-type"]) == (200, "image/png")


def test_an_unknown_code_is_not_found(signed_in: TestClient) -> None:
    response = signed_in.get(f"{LABELS}/ZZZ-999/image")
    assert (response.status_code, response.json()["error"]["code"]) == (404, "location_not_found")


def test_the_image_downloads_as_a_png_holding_the_label_address(signed_in: TestClient) -> None:
    code = _site(signed_in)
    response = signed_in.get(f"{LABELS}/{code.lower().replace('-', '')}/image")
    assert response.status_code == 200
    assert response.headers["content-type"] == "image/png"
    assert response.headers["content-disposition"] == f'attachment; filename="{code}.png"'
    assert Image.open(BytesIO(response.content)).format == "PNG"
    assert response.content == draw_label(code, f"http://binsight.test/l/{code}", "Home")


class _Labelqueue(BaseHTTPRequestHandler):
    """A stand-in for labelqueue: says it is there, and keeps what it was sent to print."""

    status = 200
    reply: ClassVar[dict[str, object]] = {}
    address = ""
    printed: ClassVar[list[tuple[str, str, bytes]]] = []

    def _answer(self, status: int, reply: dict[str, object]) -> None:
        self.send_response(status)
        self.end_headers()
        self.wfile.write(json.dumps(reply).encode())

    def do_GET(self) -> None:
        found = self.path == "/api/status"
        self._answer(200 if found else 404, {"transport": "file"} if found else {})

    def do_POST(self) -> None:
        body = self.rfile.read(int(self.headers["Content-Length"]))
        self.printed.append((self.path, self.headers["Content-Type"], body))
        self._answer(self.status, self.reply)

    def log_message(self, *_args: object) -> None:
        return


@pytest.fixture
def labelqueue() -> Iterator[type[_Labelqueue]]:
    _Labelqueue.status = 200
    _Labelqueue.reply = {}
    _Labelqueue.printed = []
    server = ThreadingHTTPServer(("127.0.0.1", 0), _Labelqueue)
    Thread(target=server.serve_forever, daemon=True).start()
    _Labelqueue.address = f"http://127.0.0.1:{server.server_port}"
    yield _Labelqueue
    server.shutdown()
    server.server_close()


def _set_address(client: TestClient, address: str | None) -> Response:
    return client.patch(f"{LABELS}/print-address", json={"print_address": address})


def test_an_admin_sets_up_and_removes_the_label_printer(
    signed_in: TestClient, labelqueue: type[_Labelqueue]
) -> None:
    assert signed_in.get(f"{LABELS}/print-address").json() == {"print_address": None}
    connected = {"print_address": labelqueue.address}
    assert _set_address(signed_in, labelqueue.address).json() == connected
    assert signed_in.get(f"{LABELS}/print-address").json() == connected
    assert labelqueue.printed == []
    assert _set_address(signed_in, None).json() == {"print_address": None}


def test_the_print_address_is_kept_in_full_however_it_was_typed(
    signed_in: TestClient, labelqueue: type[_Labelqueue]
) -> None:
    typed = f" {labelqueue.address.removeprefix('http://')}/ "
    assert _set_address(signed_in, typed).json() == {"print_address": labelqueue.address}


@pytest.mark.parametrize("path", ["/api/print/image?size=3x2", "/elsewhere"])
def test_an_address_where_something_else_answers_is_not_saved(
    signed_in: TestClient, labelqueue: type[_Labelqueue], path: str
) -> None:
    response = _set_address(signed_in, labelqueue.address + path)
    assert (response.status_code, response.json()["error"]["code"]) == (422, "labelqueue_not_found")
    assert signed_in.get(f"{LABELS}/print-address").json() == {"print_address": None}


@pytest.mark.parametrize("address", ["file:///etc/hosts", "not an address", "http://127.0.0.1:1"])
def test_an_address_where_nothing_answers_is_not_saved(signed_in: TestClient, address: str) -> None:
    response = _set_address(signed_in, address)
    assert (response.status_code, response.json()["error"]["code"]) == (422, "labelqueue_not_found")


def test_the_check_says_whether_labelqueue_answers_now(
    signed_in: TestClient, settings: Settings, labelqueue: type[_Labelqueue]
) -> None:
    assert signed_in.get(f"{LABELS}/printer").json() == {"connected": False}
    _set_address(signed_in, labelqueue.address)
    assert signed_in.get(f"{LABELS}/printer").json() == {"connected": True}
    with open_write_session(create_database_engine(settings.database_path)) as session:
        service.set_print_address(session, PrintAddress(print_address="http://127.0.0.1:1"))
    assert signed_in.get(f"{LABELS}/printer").json() == {"connected": False}
    assert labelqueue.printed == []


def test_printing_without_a_label_printer_is_refused(signed_in: TestClient) -> None:
    code = _site(signed_in)
    response = signed_in.post(f"{LABELS}/{code}/print")
    assert (response.status_code, response.json()["error"]["code"]) == (
        409,
        "print_address_not_set",
    )


def test_printing_sends_the_label_png_to_labelqueue_at_its_size(
    signed_in: TestClient, labelqueue: type[_Labelqueue]
) -> None:
    code = _site(signed_in)
    _set_address(signed_in, labelqueue.address)
    response = signed_in.post(f"{LABELS}/{code}/print")
    assert (response.status_code, response.json()) == (200, {"code": code})
    [(path, content_type, png)] = labelqueue.printed
    assert path == "/api/print/image?size=3x2&margin=0&wait=true&source=binsight"
    assert content_type == "image/png"
    assert png == draw_label(code, f"http://binsight.test/l/{code}", "Home")


def test_a_failed_print_says_why_in_labelqueue_s_words(
    signed_in: TestClient, labelqueue: type[_Labelqueue]
) -> None:
    code = _site(signed_in)
    _set_address(signed_in, labelqueue.address)
    labelqueue.status = 502
    # labelqueue answers with the whole job, its error last.
    labelqueue.reply = {"id": 7, "summary": "x" * 400, "error": "printer is out of labels"}
    response = signed_in.post(f"{LABELS}/{code}/print")
    assert (response.status_code, response.json()["error"]["code"]) == (502, "print_failed")
    assert response.json()["error"]["message"] == (
        "The label was not printed: labelqueue answered 502: printer is out of labels. "
        "Check the label printer in settings."
    )
