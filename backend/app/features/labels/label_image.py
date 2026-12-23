from collections.abc import Sequence
from io import BytesIO

import segno
from PIL import Image, ImageDraw, ImageFont

from app.features.labels.label_text import (
    MONO_FONT_PATH,
    SANS_FONT_PATH,
    FittedName,
    fit_name,
    load_font,
)

# 3x2 inches at 300 DPI. Ink stays light: thermal printers fade wide solid areas, so the fills
# are narrow: a bar down each side, inset from the die-cut, and the small pill behind the code.
LABEL_WIDTH = 900
LABEL_HEIGHT = 600
BAR_INSET = 30
BAR_WIDTH = 24
BAR_RADIUS = 6
QR_LEFT = 92
QR_MAX_PIXELS = 380
COLUMN_GAP = 30
COLUMN_RIGHT = LABEL_WIDTH - 84
BRAND_HEIGHT = 66
BRAND_FONT_SIZE = 56
BRAND_ICON_SIZE = 58
NAME_LINE_HEIGHT = 1.1
PILL_GAP = 30
PILL_PADDING_X = 20
PILL_PADDING_Y = 30
PILL_RADIUS = 36
CODE_FONT_SIZE = 140
SUPERSAMPLE = 2
BRAND_NAME = "Binsight"
BLACK = 0
WHITE = 255


def _is_finder_module(row: int, col: int, size: int) -> bool:
    in_top = row < 7
    in_bottom = row >= size - 7
    in_left = col < 7
    in_right = col >= size - 7
    return (in_top and (in_left or in_right)) or (in_bottom and in_left)


def _is_dark_data(matrix: Sequence[Sequence[int]], row: int, col: int) -> bool:
    size = len(matrix)
    if not (0 <= row < size and 0 <= col < size):
        return False
    if _is_finder_module(row, col, size):
        return False
    return bool(matrix[row][col])


def _draw_finder(draw: ImageDraw.ImageDraw, x: int, y: int, cell: int) -> None:
    draw.rounded_rectangle(
        (x, y, x + 7 * cell - 1, y + 7 * cell - 1),
        radius=int(cell * 1.65),
        fill=BLACK,
    )
    draw.rounded_rectangle(
        (x + cell, y + cell, x + 6 * cell - 1, y + 6 * cell - 1),
        radius=int(cell * 1.05),
        fill=WHITE,
    )
    draw.rounded_rectangle(
        (x + 2 * cell, y + 2 * cell, x + 5 * cell - 1, y + 5 * cell - 1),
        radius=int(cell * 0.85),
        fill=BLACK,
    )


def _draw_module(
    draw: ImageDraw.ImageDraw,
    x: int,
    y: int,
    cell: int,
    neighbors: tuple[bool, bool, bool, bool],
) -> None:
    up, down, left, right = neighbors
    x1, y1 = x + cell - 1, y + cell - 1
    half = cell // 2
    draw.rounded_rectangle((x, y, x1, y1), radius=int(cell * 0.42), fill=BLACK)
    if up or left:
        draw.rectangle((x, y, x + half, y + half), fill=BLACK)
    if up or right:
        draw.rectangle((x + half, y, x1, y + half), fill=BLACK)
    if down or left:
        draw.rectangle((x, y + half, x + half, y1), fill=BLACK)
    if down or right:
        draw.rectangle((x + half, y + half, x1, y1), fill=BLACK)


def _draw_qr(matrix: Sequence[Sequence[int]]) -> Image.Image:
    size = len(matrix)
    cell = max(6, QR_MAX_PIXELS // size)
    step = cell * SUPERSAMPLE
    canvas = Image.new("L", (size * step, size * step), color=WHITE)
    draw = ImageDraw.Draw(canvas)
    for origin_x, origin_y in ((0, 0), ((size - 7) * step, 0), (0, (size - 7) * step)):
        _draw_finder(draw, origin_x, origin_y, step)
    dark_cells = [
        (row, col) for row in range(size) for col in range(size) if _is_dark_data(matrix, row, col)
    ]
    for row, col in dark_cells:
        neighbors = (
            _is_dark_data(matrix, row - 1, col),
            _is_dark_data(matrix, row + 1, col),
            _is_dark_data(matrix, row, col - 1),
            _is_dark_data(matrix, row, col + 1),
        )
        _draw_module(draw, col * step, row * step, step, neighbors)
    return canvas.resize((size * cell, size * cell), Image.Resampling.LANCZOS)


def _draw_tote_mark(draw: ImageDraw.ImageDraw, x: float, y: float, size: float) -> None:
    scale = size / 32.0
    draw.rounded_rectangle(
        (int(x + 2 * scale), int(y + 4 * scale), int(x + 30 * scale), int(y + 9.5 * scale)),
        radius=max(2, int(2.2 * scale)),
        fill=BLACK,
    )
    draw.polygon(
        [
            (x + 4.2 * scale, y + 11.4 * scale),
            (x + 27.8 * scale, y + 11.4 * scale),
            (x + 25.8 * scale, y + 27.6 * scale),
            (x + 6.2 * scale, y + 27.6 * scale),
        ],
        fill=BLACK,
    )
    draw.rounded_rectangle(
        (int(x + 10.2 * scale), int(y + 15.4 * scale), int(x + 21.8 * scale), int(y + 23 * scale)),
        radius=max(1, int(1.4 * scale)),
        fill=WHITE,
    )


def _draw_side_bars(draw: ImageDraw.ImageDraw) -> None:
    top, bottom = BAR_INSET, LABEL_HEIGHT - 1 - BAR_INSET
    for left in (BAR_INSET, LABEL_WIDTH - BAR_INSET - BAR_WIDTH):
        draw.rounded_rectangle(
            (left, top, left + BAR_WIDTH - 1, bottom), radius=BAR_RADIUS, fill=BLACK
        )


def _draw_brand(draw: ImageDraw.ImageDraw, left: int, right: int, top: int) -> None:
    font = load_font(SANS_FONT_PATH, BRAND_FONT_SIZE)
    text_left, _, text_right, _ = draw.textbbox((0, 0), BRAND_NAME, font=font)
    _, cap_top, _, cap_bottom = draw.textbbox((0, 0), "B", font=font)
    icon_size = BRAND_ICON_SIZE
    gap = 18
    group_x = (left + right - (icon_size + gap + text_right - text_left)) / 2
    center_y = top + BRAND_HEIGHT / 2
    _draw_tote_mark(draw, group_x, center_y - icon_size / 2, icon_size)
    text_x = group_x + icon_size + gap - text_left
    text_y = center_y - (cap_bottom - cap_top) / 2 - cap_top
    draw.text((text_x, text_y), BRAND_NAME, fill=BLACK, font=font)


def _code_font(draw: ImageDraw.ImageDraw, code: str, max_width: int) -> ImageFont.FreeTypeFont:
    font = load_font(MONO_FONT_PATH, CODE_FONT_SIZE)
    left, _, right, _ = draw.textbbox((0, 0), code, font=font)
    if right - left <= max_width:
        return font
    return load_font(MONO_FONT_PATH, max(20, int(CODE_FONT_SIZE * max_width / (right - left))))


def _draw_code_pill(
    draw: ImageDraw.ImageDraw,
    code: str,
    font: ImageFont.FreeTypeFont,
    column: tuple[int, int],
    top: int,
) -> None:
    """The code reversed out of the label's one small fill, sized to the text."""
    left, right = column
    text_left, _, text_right, _ = draw.textbbox((0, 0), code, font=font)
    _, cap_top, _, cap_bottom = draw.textbbox((0, 0), "0", font=font)
    pill_height = cap_bottom - cap_top + 2 * PILL_PADDING_Y
    draw.rounded_rectangle((left, top, right, top + pill_height), radius=PILL_RADIUS, fill=BLACK)
    text_x = (left + right) / 2 - (text_right - text_left) / 2 - text_left
    draw.text((text_x, top + PILL_PADDING_Y - cap_top), code, fill=WHITE, font=font)


def _pill_height(draw: ImageDraw.ImageDraw, font: ImageFont.FreeTypeFont) -> int:
    _, cap_top, _, cap_bottom = draw.textbbox((0, 0), "0", font=font)
    return int(cap_bottom - cap_top + 2 * PILL_PADDING_Y)


def _name_line_height(name: FittedName) -> int:
    return round(name.font.size * NAME_LINE_HEIGHT)


def _draw_name(draw: ImageDraw.ImageDraw, name: FittedName, center: float, top: int) -> None:
    for index, line in enumerate(name.lines):
        line_top = top + index * _name_line_height(name)
        draw.text((center, line_top), line, fill=BLACK, font=name.font, anchor="ma")


def _draw_words(draw: ImageDraw.ImageDraw, code: str, name: str, column: tuple[int, int]) -> None:
    """The name above its code, centered together; the brand where the font lacks its letters."""
    left, right = column
    code_font = _code_font(draw, code, right - left - 2 * PILL_PADDING_X)
    fitted = fit_name(name, right - left)
    heading_height = _name_line_height(fitted) * len(fitted.lines) if fitted else BRAND_HEIGHT
    group_height = heading_height + PILL_GAP + _pill_height(draw, code_font)
    top = (LABEL_HEIGHT - group_height) // 2
    if fitted:
        _draw_name(draw, fitted, (left + right) / 2, top)
    else:
        _draw_brand(draw, left, right, top)
    _draw_code_pill(draw, code, code_font, column, top + heading_height + PILL_GAP)


def draw_label(code: str, address: str, name: str) -> bytes:
    """A 3x2-inch PNG: the QR code holding the label address, beside the name and the code."""
    qr_image = _draw_qr(segno.make(address, error="m").matrix)

    label = Image.new("L", (LABEL_WIDTH, LABEL_HEIGHT), color=WHITE)
    draw = ImageDraw.Draw(label)
    _draw_side_bars(draw)
    label.paste(qr_image, (QR_LEFT, (LABEL_HEIGHT - qr_image.height) // 2))
    column_left = QR_LEFT + qr_image.width + COLUMN_GAP
    _draw_words(draw, code, name, (column_left, COLUMN_RIGHT))

    image = BytesIO()
    label.save(image, format="PNG")
    return image.getvalue()
