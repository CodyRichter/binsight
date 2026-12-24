import json
from http.client import HTTPException
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from app.core.errors import AppError

# A label is drawn 3x2 with its own margins; waiting is the only way to hear that it failed.
PRINT_PATH = "/api/print/image?size=3x2&margin=0&wait=true&source=binsight"
STATUS_PATH = "/api/status"
PRINT_TIMEOUT_SECONDS = 30
CHECK_TIMEOUT_SECONDS = 5
MOST_OF_THE_REPLY = 10_000
MOST_WORDS_SHOWN = 300


def _reply_text(raw: bytes) -> str:
    """labelqueue's reply in words: a JSON reply's detail or error, else the text."""
    text = raw.decode("utf-8", "replace").strip()
    try:
        reply = json.loads(text)
    except ValueError:
        reply = None
    if isinstance(reply, dict):
        for key in ("detail", "error"):
            if isinstance(reply.get(key), str):
                text = reply[key]
    return text[:MOST_WORDS_SHOWN]


def labelqueue_answers(print_address: str) -> bool:
    """Whether labelqueue, and not something else, answers at this address. Prints nothing."""
    # PrintAddressText always starts with http or https, so no file: or custom scheme gets here.
    try:
        with urlopen(print_address + STATUS_PATH, timeout=CHECK_TIMEOUT_SECONDS) as reply:  # noqa: S310
            status = json.loads(reply.read(MOST_OF_THE_REPLY))
    except OSError, HTTPException, ValueError:
        return False
    return isinstance(status, dict) and "transport" in status


def send_to_printer(print_address: str, png: bytes) -> None:
    """Send the label's PNG to labelqueue and wait until it has printed."""
    # PrintAddressText always starts with http or https, so no file: or custom scheme gets here.
    headers = {"Content-Type": "image/png"}
    request = Request(print_address + PRINT_PATH, data=png, method="POST", headers=headers)  # noqa: S310
    try:
        with urlopen(request, timeout=PRINT_TIMEOUT_SECONDS):  # noqa: S310
            return
    except HTTPError as error:
        reply = _reply_text(error.read(MOST_OF_THE_REPLY))
        reason = f"labelqueue answered {error.code}" + (f": {reply}" if reply else "")
    except (URLError, TimeoutError, OSError) as error:
        reason = f"labelqueue could not be reached ({getattr(error, 'reason', error)})"
    raise AppError(
        502,
        "print_failed",
        f"The label was not printed: {reason}. Check the label printer in settings.",
    )
