from typing import Annotated

from pydantic import AfterValidator, BaseModel, StringConstraints


def _web_address(typed: str) -> str:
    """The address in full, however it was typed: 192.168.1.20:8000 is one too."""
    address = typed if typed.startswith(("http://", "https://")) else f"http://{typed}"
    return address.rstrip("/")


PrintAddressText = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=500),
    AfterValidator(_web_address),
]


class LabelImage(BaseModel):
    code: str
    png: bytes


class PrintAddress(BaseModel):
    """Where labelqueue is, which prints labels; null when no label printer is set up."""

    print_address: PrintAddressText | None


class PrinterCheck(BaseModel):
    """Whether labelqueue answers now; it cannot tell if the printer itself is on."""

    connected: bool


class PrintedLabel(BaseModel):
    code: str
