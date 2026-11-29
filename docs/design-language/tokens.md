# Tokens

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

The Mantine theme in `frontend/src/lib/theme/` implements these values. Feature code uses theme keys
and never a raw color, size or radius. A new token is added here and to the
theme in the same change, before it is used.

## Color

| Token            | Light     | Dark      | Used for |
| ---------------- | --------- | --------- | -------- |
| `ground`         | `#eef0f1` | `#111315` | Page background. Rows, headers and bars sit directly on it. |
| `surface`        | `#ffffff` | `#1b1e21` | What you write on or what floats: fields, add bar, sheets, dialogs, menus. |
| `hover`          | `#e1e5e8` | `#33393f` | Hover and pressed fill behind a row, icon button or menu item. |
| `ink`            | `#14171a` | `#eef0f1` | Primary text and icons. The rule under a section header. |
| `muted`          | `#55606a` | `#a3acb4` | Secondary text: paths, counts, placeholders. |
| `hairline`       | `#cfd4d8` | `#30353a` | 1px row separators. Carries no meaning. |
| `control-border` | `#7c8791` | `#6b757e` | 1.5px border of every control. |
| `accent`         | `#ffd21f` | `#ffd21f` | The one action color. A fill, never text on a light page. |
| `accent-hover`   | `#f2c200` | `#ffdd55` | Hover and pressed fill of an accent control. |
| `accent-edge`    | `#14171a` | `#ffd21f` | Border of an accent fill, so it stands out on a light page. |
| `on-accent`      | `#14171a` | `#14171a` | Text and icons on `accent`. |
| `highlight`      | `#fff1a8` | `#4d4200` | Marker pen: current navigation item, selected row or chip, matched search text. |
| `focus`          | `#14171a` | `#ffd21f` | The 2px keyboard focus ring, offset 2px. |
| `inverse`        | `#14171a` | `#2c3136` | Toast and selection bar background, the selected segment, count badges. |
| `on-inverse`     | `#f2f4f5` | `#f2f4f5` | Text on `inverse`. |
| `label`          | `#ffffff` | `#e9ebe6` | Fill of a code chip. Stays paper-white in dark. |
| `on-label`       | `#14171a` | `#14171a` | Code text and border on `label`. |
| `danger`         | `#b3261e` | `#ff8a80` | Missing status, field errors, destructive menu items. Also the fill of the destructive dialog button. |
| `on-danger`      | `#ffffff` | `#14171a` | Text on a `danger` fill. |
| `lent`           | `#1f5fbf` | `#8ab4ff` | Lent out status. |
| `scrim`          | `rgba(20,23,26,0.45)` | `rgba(0,0,0,0.6)` | Dimmed page behind a sheet or dialog. |

- `highlight` shows where you are or what you picked. It never marks an
  action.
- `danger` and `lent` always come with a word and an icon. Color
  alone never carries meaning. There is no green: things being fine is the
  default and shows nothing.
- Dark mode is the same design on a tote-black ground, not an inversion.
- No gradients, tinted panels, translucent or blurred layers, or colored
  side stripes on rows.

## Type

Two families, both bundled with the app and never fetched: Atkinson
Hyperlegible Next for the interface, chosen for reading at arm's length, and
Atkinson Hyperlegible Mono for label codes, where 0, O, 1 and I must not be
confused.

Sizes are in px at the browser's default text size. The theme sets them in
rem (px ÷ 16), so they follow the owner's own text size setting.

| Style              | Size / line | Weight | The only use |
| ------------------ | ----------- | ------ | ------------ |
| `text-title`       | 24 / 28     | 700    | The page title, once per page: the thing's own name. |
| `text-heading`     | 18 / 24     | 700    | Section headers, sheet and dialog titles, the task name, Binsight in the side navigation. |
| `text-body-strong` | 16 / 24     | 650    | Item names in rows, button labels, the current navigation entry. |
| `text-body`        | 16 / 24     | 400    | Everything else, and everything typed. |
| `text-small`       | 14 / 20     | 400    | Paths, counts, tags, field errors, detail names and invitations, side navigation section headers and setting row buttons (650). |
| `text-nav`         | 14 / 16     | 500    | Bottom bar labels and its count badge. Nowhere else. |
| `code`             | 14 / 20     | 700    | A label code in a code chip (mono). |
| `code-lg`          | 22 / 32     | 700    | The code in the header of a location's page (mono). |

- 14px is the smallest text anywhere.
- A screen shows at most four sizes: 24 once, 18, 16 and 14. A row uses
  exactly two styles: `text-body-strong` for the name and `text-small` for
  everything under it.
- Every style sets size, line height and weight together. Nothing sets a
  font size alone, and a component takes a style, never a size.
- Weights in use: 400, 650 and 700, and 500 for `text-nav` only.
- Every count is `text-small`, `muted`, tabular: in section headers, tree
  rows, page headers and the side navigation.
- The last segment of a path keeps `text-small`'s size and takes
  `text-body-strong`'s weight in `ink`: it answers "where is it?".
  Under an item's title, where that is the page's answer, the path is
  `text-body` with its last segment in `text-body-strong`.
- Pick a style by what the text is, not by how it looks. The same kind of
  text is the same style on every page. No one-off sizes, weights or colors.
- Hierarchy comes from weight and `muted`, not from size jumps.
- Checkbox and switch labels are `text-body`. Segment and chip labels are
  `text-small`, set in 650 while chosen; that is the only weight a state changes.
- Mono is for label codes only. Not for numbers, dates or serial numbers.
- No all-caps labels, letter-spaced eyebrows or numbered section markers.
- Counts and quantities use tabular figures.

## Space, shape and size

| Token                 | Value | Used for |
| --------------------- | ----- | -------- |
| `space-xs`            | 4px   | Icon to its text; lines of one group: header lines, a row's name and path, a value row's name and value. |
| `space-sm`            | 8px   | Between sibling controls; the add bar and its action row; row vertical padding. |
| `space-md`            | 12px  | Inside a field; thumbnail to its text; a panel's edge to the rows inside it. |
| `space-lg`            | 16px  | The page gutter, at every width; between one group and the next: header lines and buttons, the blocks of a page lead, a list with no header and what is above it. |
| `space-xl`            | 24px  | Above a section header; one tree indent; dialog padding. |
| `space-2xl`           | 32px  | Below the last block of a page. |
| `radius-sm`           | 2px   | Stickers: code chips, status badges, tags, checkboxes. |
| `radius-md`           | 6px   | Controls: buttons, fields, chips, thumbnails, menus, toasts; panels. |
| `radius-lg`           | 12px  | Sheets and dialogs only. |
| `touch-min`           | 48px  | Smallest height and width of anything tappable. |
| `touch-min-mouse`     | 40px  | `touch-min` from 62em when the main pointer is a mouse. |
| `row-min`             | 64px  | Smallest height of an item row. |
| `bar-height`          | 56px  | Top bar, task frame header, and add bar. |
| `nav-height`          | 64px  | Bottom bar on a phone. |
| `content-max`         | 720px | Widest the content column gets under 62em, and a task or print page at every width. |
| `frame-max`           | 1280px | Widest the content column gets from 62em, the location pane included. |
| `nav-width`           | 264px | Side navigation on wide screens. |
| `nav-width-rail`      | 64px  | Side navigation collapsed to its icons. |
| `pane-width`          | 320px | The location pane, until the owner drags its edge. |
| `pane-width-min`      | 240px | The narrowest the pane can be dragged. |
| `pane-width-max`      | 560px | The widest the pane can be dragged. |
| `gate-width`          | 360px | The Gate's column. |
| `shadow-overlay`      | `0 8px 24px` at 18% ink (50% black in dark) | Sheets, dialogs, menus, toasts, the selection bar. |

- The page is flat. Only things that float cast a shadow. A thing has a
  border or a shadow, never both for decoration. A panel holds rows, never
  another panel, and a sheet holds no panel.
- No pills and no circles.
- Tappable things keep at least `space-sm` between them. The most used
  actions sit in the lower half of a phone screen.
- A control drawn smaller than `touch-min` (segmented control, filter chip,
  stepper button, a setting row's button, and controls inside a `bar-height` bar) keeps its drawn
  size, and its tap area grows to `touch-min` in both directions.
- **Mouse density.** From 62em, when the main pointer is a mouse (`hover:
  hover` and `pointer: fine`), `touch-min` is `touch-min-mouse`, and
  everything sized from it follows: buttons, fields, rows, thumbnails. A
  location row's drag handle and add button show only while the row is
  hovered or holds focus; an item row's Move always shows. Touch screens, and every
  width under 62em, keep `touch-min`. Print pages always use 48px.
  ([decision 0023](../decisions/0023-desktop-panes-and-mouse-density.md))

## Vertical rhythm

Six intervals, used the same way on every page. Components own all of
them: a page arranges components and sets no spacing of its own.

| Interval | Token | Between |
| -------- | ----- | ------- |
| Tight   | `space-xs` | Lines of one group: path, title, summary, stamp and counts in a page header; a row's name and path; a value row's name and value |
| Sibling | `space-sm` | Controls side by side; the add bar and its action row; a section header and its panel |
| Group   | `space-lg` | The top bar and the first line; the page header's lines and its buttons; each block of the page lead and the next; a panel with no header and what is above it |
| Section | `space-xl` | Above every section header, on every page |
| End     | `space-2xl` | Below the last block of a page, in the frame and in the task frame's work area |

- A panel's border is its edge: no hairline above its first row or below
  its last.

- Editable text keeps a `touch-min` tap area, but takes only its line
  height in the layout. Editable and plain text start at the same left edge.
- On a 375 by 667 phone in a browser, a location's page shows its header
  buttons and the whole add bar without scrolling when its title and path
  each fit one line. Its page header is then at most 200px tall.

At phone width, a location's page with a one-line title and path measures:

| Block | Height | Ends at |
| ----- | ------ | ------- |
| Top bar | 56 | 56 |
| Top space | 16 | 72 |
| Path, title with chip, summary, stamp, 4 apart | 20, 36, 24, 20 | 184 |
| Space, buttons | 16, 48 | 248 |
| Space, add bar | 16, 56 | 320 |
| Space, add actions | 8, 48 | 376 |
| Section header (24 space, 24 heading, 8 space) | 56 | 432 |
| Panel border, first item row | 1, 64 | 497 |

Its page header is 192px. An item row with a path on one line is `row-min`
(8, 24, 4, 20, 8) plus the hairline between rows; a location row is
`touch-min`; a text value row is 64px (8, 20, 4, 24, 8), and one with its
name beside the value is `touch-min`. A section header is its heading's
24px line; its action keeps a `touch-min` tap area that reaches past the
line instead of growing it.

## Icons and motion

- Tabler Icons, outline, stroke 1.75 (set once in the theme): 24px in bars
  and buttons, 20px in menus and tree rows, 16px beside `text-small`.
- An icon repeats a word that is also on screen. The exceptions, which may
  stand alone with an `aria-label`: Back, Search, Scan, Add, Close, More,
  Camera, Move (on an item row), Remove link (on a linked item's row), a
  stepper's plus and minus, Collapse and Expand navigation, and the
  entries of the collapsed side navigation, each named by its title.
- Icons are `ink`, `muted`, or the color of the status they sit in.
- Location type icons: site `home` or `building-warehouse`, room `door`,
  furniture `armchair`, shelf `layout-rows`, bin `box`, drawer `archive`,
  box `package`.
- A location with a chosen icon shows it wherever its type icon would
  show, at the same size and color. The chosen icon is any Tabler outline
  icon ([decision 0019](../decisions/0019-location-icons-from-tabler.md)).
- Nothing moves for decoration. State changes fade in 120ms; sheets and
  toasts slide 200ms in, 150ms out, and not at all with reduced motion set.

## States

Hover is a `hover` fill, shown only where the pointer can hover; on a
touch screen the same fill shows while a finger is down, and nothing stays
lit after a tap. A fill covers exactly what a tap there does: over a control
inside a row only that control fills, never the row as well, and two parts of
one row that do different things each fill on their own. Keyboard focus is
the `focus` ring. Selected is a
`highlight` fill. Disabled (rare) is `ground` fill, `muted` text. Error is a
`danger` border and one sentence. Loading keeps showing what was there:
changes appear at once and roll back with a toast if refused.
