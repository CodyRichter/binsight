from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.features.labels.label_image import draw_label
from app.features.labels.printer import labelqueue_answers, send_to_printer
from app.features.labels.schemas import LabelImage, PrintAddress, PrintedLabel, PrinterCheck
from app.features.locations import service as locations
from app.models import INSTALL_SETTINGS_ID, InstallSettings


def label_image(session: Session, code: str, app_address: str) -> LabelImage:
    """A location's label as a PNG to print: its name, its QR code and its code."""
    location = locations.get_location(session, locations.location_code(code))
    address = f"{app_address}/l/{location.id}"
    return LabelImage(code=location.id, png=draw_label(location.id, address, location.name))


def get_print_address(session: Session) -> PrintAddress:
    settings = session.get(InstallSettings, INSTALL_SETTINGS_ID)
    return PrintAddress(print_address=settings.print_address if settings else None)


def check_printer(session: Session) -> PrinterCheck:
    """Ask labelqueue whether it is there, without printing anything."""
    print_address = get_print_address(session).print_address
    return PrinterCheck(connected=print_address is not None and labelqueue_answers(print_address))


def require_labelqueue(body: PrintAddress) -> None:
    """Refuse an address where labelqueue does not answer; clearing it always passes."""
    if body.print_address is None or labelqueue_answers(body.print_address):
        return
    raise AppError(
        422,
        "labelqueue_not_found",
        f"labelqueue did not answer at {body.print_address}. "
        "Check the address and that labelqueue is running.",
    )


def set_print_address(session: Session, body: PrintAddress) -> PrintAddress:
    settings = session.get(InstallSettings, INSTALL_SETTINGS_ID)
    if settings is None:
        settings = InstallSettings(id=INSTALL_SETTINGS_ID)
        session.add(settings)
    settings.print_address = body.print_address
    session.flush()
    return PrintAddress(print_address=settings.print_address)


def print_label(session: Session, code: str, app_address: str) -> PrintedLabel:
    """Print a location's label on the label printer; the printer's own refusal is passed on."""
    image = label_image(session, code, app_address)
    print_address = get_print_address(session).print_address
    if print_address is None:
        raise AppError(
            409,
            "print_address_not_set",
            "No label printer is set up. An admin can set one up in settings.",
        )
    send_to_printer(print_address, image.png)
    return PrintedLabel(code=image.code)
