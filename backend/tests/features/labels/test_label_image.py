from io import BytesIO

import pytest
from PIL import Image

from app.features.labels.label_image import draw_label
from app.features.labels.label_text import fit_name

CODE = "K7Q-4MZ"
ADDRESS = "https://binsight.test/l/K7Q-4MZ"
LETTERS_THE_FONT_LACKS = "Łazienka"


def _open(code: str, address: str, name: str = "Cables") -> Image.Image:
    return Image.open(BytesIO(draw_label(code, address, name)))


def _band_pixels(image: Image.Image, top: int, bottom: int, left: int, right: int) -> list[int]:
    return list(image.crop((left, top, right, bottom)).tobytes())


def test_label_image_is_three_by_two_inches_with_the_code_in_a_dark_pill() -> None:
    image = _open("K7Q-4MZ", "https://binsight.test/l/K7Q-4MZ")

    assert image.format == "PNG"
    assert image.mode == "L"
    assert (image.width, image.height) == (900, 600)

    pill = _band_pixels(image, top=310, bottom=390, left=500, right=800)
    assert sum(pixel < 32 for pixel in pill) / len(pill) > 0.55
    assert sum(pixel > 224 for pixel in pill) / len(pill) > 0.12


def test_label_image_keeps_ink_light_for_thermal_printers() -> None:
    image = _open("K7Q-4MZ", "https://binsight.test/l/K7Q-4MZ")
    pixels = list(image.tobytes())

    # Two narrow side bars, the QR code and one small pill: wide solid areas print faded.
    assert sum(pixel < 128 for pixel in pixels) / len(pixels) < 0.4
    above_the_name = _band_pixels(image, top=0, bottom=180, left=480, right=830)
    assert all(pixel == 255 for pixel in above_the_name)
    for left in (30, 846):
        assert all(pixel < 32 for pixel in _band_pixels(image, 60, 540, left, left + 24))
    assert all(pixel == 255 for pixel in _band_pixels(image, 0, 600, 0, 30))


def test_label_image_fits_long_codes_inside_the_pill() -> None:
    image = _open("K7Q-4MZ-9999", "https://inventory.example.com/nested/path/l/K7Q-4MZ")

    assert (image.width, image.height) == (900, 600)
    # The code shrinks to fit: nothing reaches past the pill's end toward the frame.
    right_of_the_pill = _band_pixels(image, top=60, bottom=540, left=818, right=846)
    assert all(pixel == 255 for pixel in right_of_the_pill)
    pill_end = _band_pixels(image, top=340, bottom=370, left=795, right=810)
    assert all(pixel < 32 for pixel in pill_end)


def test_different_labels_produce_different_images() -> None:
    first = draw_label("K7Q-4MZ", "https://binsight.test/l/K7Q-4MZ", "Cables")
    second = draw_label("B2R-W9T", "https://binsight.test/l/B2R-W9T", "Cables")
    assert first != second


def test_the_name_is_printed_and_leaves_the_qr_code_as_it_was() -> None:
    cables, camping = _open(CODE, ADDRESS, "Cables"), _open(CODE, ADDRESS, "Camping")
    assert cables.tobytes() != camping.tobytes()
    qr_code = (0, 0, 470, 600)
    assert cables.crop(qr_code).tobytes() == camping.crop(qr_code).tobytes()


@pytest.mark.parametrize(
    "name",
    [
        "Batteries and chargers",
        "Decorations for every holiday we have ever kept in the attic",
        "Donaudampfschifffahrtsgesellschaft",
        "Donaudampfschifffahrtsgesellschaft " * 5,
        "W" * 200,
    ],
)
def test_a_long_name_stays_between_the_qr_code_and_the_side_bar(name: str) -> None:
    image = _open(CODE, ADDRESS, name)
    short = _open(CODE, ADDRESS, "Cables")
    left_of_the_name = (0, 0, 470, 600)
    assert image.crop(left_of_the_name).tobytes() == short.crop(left_of_the_name).tobytes()
    assert all(pixel == 255 for pixel in _band_pixels(image, 0, 600, 822, 846))
    assert all(pixel == 255 for pixel in _band_pixels(image, 0, 60, 480, 830))
    assert all(pixel == 255 for pixel in _band_pixels(image, 540, 600, 480, 830))


def test_a_name_too_long_for_three_lines_is_cut_short_with_an_ellipsis() -> None:
    fitted = fit_name("Decorations for every holiday we have ever kept in the attic", 320)
    assert fitted is not None
    assert len(fitted.lines) == 3
    assert fitted.lines[-1].endswith("…")


def test_emoji_in_a_name_are_left_out() -> None:
    with_emoji = draw_label(CODE, ADDRESS, "Christmas 🎄 lights ❤️")
    assert with_emoji == draw_label(CODE, ADDRESS, "Christmas lights")


def test_a_name_the_font_cannot_write_prints_the_brand_instead() -> None:
    brand = draw_label(CODE, ADDRESS, LETTERS_THE_FONT_LACKS)
    assert brand == draw_label(CODE, ADDRESS, "電池")
    assert brand == draw_label(CODE, ADDRESS, "🎄")
    assert brand != draw_label(CODE, ADDRESS, "azienka")
