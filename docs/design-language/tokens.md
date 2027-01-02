# Tokens

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

The Mantine theme in `frontend/src/lib/theme/` implements these values. Feature code uses theme keys
and never a raw color, size or radius. A new token is added here and to the
theme in the same change, before it is used.

## Color

| Token            | Light     | Dark      | Used for |
| ---------------- | --------- | --------- | -------- |
| `ground`         | `#eef0f1` | `#111315` | Behind the navigation, the panes and the bottom bar, and behind what is inside a location. |
| `surface`        | `#ffffff` | `#1b1e21` | The page, and what floats over it: sheets, dialogs, menus, popovers. The chosen segment. |
| `fill`           | `#eceff1` | `#2a2f34` | A button at rest, a tile or thumbnail, seen with no photo or around one of another shape, and the hover and pressed fill of a row, a quiet button or a value. |
| `hover`          | `#dfe4e7` | `#363c42` | Hover and pressed fill of what is already filled. |
| `ground-hover`   | `#e3e7ea` | `#1f2327` | Hover and pressed fill of a row or an entry in the navigation and the panes. Always quieter than `lit`. |
| `ground-line`    | `#d3d8dc` | `#30353a` | The line at each side of a pane. |
| `lit`            | `#ffffff` | `#30363c` | The current row of a pane. |
| `ink`            | `#14171a` | `#eef0f1` | Primary text and icons. |
| `muted`          | `#55606a` | `#a3acb4` | Secondary text: paths, counts, codes, placeholders. |
| `hairline`       | `#dde1e4` | `#30353a` | Between rows in a sheet, above another site, and around what floats. Carries no meaning. |
| `control-border` | `#7c8791` | `#6b757e` | 1.5px border of a field, a checkbox and a switch. Nothing else has one. |
| `accent`         | `#ffd21f` | `#ffd21f` | Add in the top bar and the bottom bar, the lid of the brand mark, and selected text. |
| `accent-hover`   | `#f2c200` | `#ffdd55` | Hover and pressed fill of Add. |
| `on-accent`      | `#14171a` | `#14171a` | Text and icons on `accent`. |
| `focus`          | `#14171a` | `#ffd21f` | The 2px keyboard focus ring, offset 2px. |
| `inverse`        | `#14171a` | `#eef0f1` | The strong button, a ticked box, a pressed chip, toasts, the selection bar. |
| `on-inverse`     | `#ffffff` | `#1b1e21` | Text and icons on `inverse`. |
| `label`          | `#ffffff` | `#e9ebe6` | The label on the brand mark's bin. Stays paper-white in dark. |
| `danger`         | `#b3261e` | `#ff8a80` | Missing status, field errors, destructive menu items and buttons. Also the fill of the destructive dialog button. |
| `on-danger`      | `#ffffff` | `#14171a` | Text on a `danger` fill. |
| `waiting`        | `#d32f2f` | `#d32f2f` | The count of what needs details, over Views and in the Views pane. |
| `on-waiting`     | `#ffffff` | `#ffffff` | The number on `waiting`. |
| `out`            | `#1f5fbf` | `#8ab4ff` | Out status. |
| `scrim`          | `rgba(20,23,26,0.45)` | `rgba(0,0,0,0.6)` | Dimmed page behind a sheet or dialog. |

- `danger` and `out` always come with a word. Color
  alone never carries meaning. There is no green: things being fine is the
  default and shows nothing.
- Dark mode is the same design on a tote-black ground, not an inversion.
- No gradients, panels, translucent or blurred layers, or colored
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
| `text-title`       | 28 / 36     | 700    | The page title, once per page: the thing's own name. |
| `text-title-phone` | 26 / 32     | 700    | The same under 48em. |
| `text-heading`     | 18 / 24     | 700    | Section headers, sheet and dialog titles, the task name, Binsight in the side navigation. |
| `text-state`       | 20 / 28     | 650    | What a part of Settings is now: who is signed in, the last backup. |
| `text-body-strong` | 16 / 24     | 650    | Item names in rows, button labels, the current navigation entry. |
| `text-body`        | 16 / 24     | 400    | Everything else, and everything typed. |
| `text-tree`        | 15 / 20     | 400    | Names in the location pane and the Views pane, and nowhere else. |
| `text-small`       | 14 / 20     | 400    | Paths, counts, statuses (650), tags, field errors, detail names and invitations, side navigation section headers and setting row buttons (650). |
| `text-nav`         | 14 / 16     | 500    | Bottom bar labels, and the count badge (650). Nowhere else. |
| `code`             | 14 / 20     | 500    | A location's code (mono). |

- 14px is the smallest text anywhere.
- A page shows at most four sizes: its title once, 18, 16 and 14. A row uses
  exactly two styles: `text-body-strong` for the name and `text-small` for
  everything under it.
- Every style sets size, line height and weight together. Nothing sets a
  font size alone, and a component takes a style, never a size.
- Weights in use: 400, 650 and 700, and 500 for `text-nav` and `code` only.
- Every count but the count badge is `text-small`, `muted`, tabular: in section headers, tree
  rows, page headers and the side navigation.
- The last segment of a path keeps `text-small`'s size and takes
  `text-body-strong`'s weight in `ink`: it answers "where is it?".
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
| `space-md`            | 12px  | Inside a field; thumbnail to its text; a title to the words beside it; how far a row's fill reaches past the gutter. |
| `space-lg`            | 16px  | The gutter of a sheet or popover; between one group and the next: the blocks of a page lead, a list with no header and what is above it. |
| `space-xl`            | 24px  | A page's controls to what they control; dialog padding. |
| `space-2xl`           | 32px  | Above a section header; below the last block of a page. |
| `radius-sm`           | 2px   | Checkboxes. |
| `radius-md`           | 6px   | Controls: buttons, fields, chips, tags, thumbnails; a row's fill. |
| `radius-photo`        | 8px   | Photos in tiles and on a page; menus, popovers, toasts and the selection bar. |
| `radius-badge`        | 10px  | The count badge, a circle while its number has one digit. |
| `radius-lg`           | 12px  | Sheets and dialogs only. |
| `touch-min`           | 48px  | Smallest height and width of anything tappable. |
| `touch-min-mouse`     | 40px  | `touch-min` from 62em when the main pointer is a mouse. |
| `slim-mouse`          | 32px  | A slim button and a segmented control from 62em with a mouse; `touch-min` otherwise. |
| `gutter`              | 16px  | The page's side padding under 48em. |
| `gutter-wide`         | 32px  | The page's side padding from 48em. |
| `row-min`             | 64px  | Smallest height of an item row. |
| `bar-height`          | 64px  | Top bar, task frame header and print bar. |
| `nav-height`          | 64px  | Bottom bar on a phone. |
| `content-max`         | 720px | Widest a task page, a print page and the selection bar get. |
| `list-max`            | 680px | Widest a row gets, so its button stays near its name. A list in two columns is twice as wide. |
| `nav-width`           | 240px | Side navigation on wide screens. |
| `nav-width-rail`      | 64px  | Side navigation collapsed to its icons. |
| `pane-width`          | 288px | The pane, until the owner drags its edge. |
| `pane-width-min`      | 240px | The narrowest the pane can be dragged. |
| `pane-width-max`      | 560px | The widest the pane can be dragged. |
| `gate-width`          | 360px | The Gate's column. |
| `shadow-overlay`      | `0 8px 24px` at 18% ink (50% black in dark) | Sheets, dialogs, menus, popovers, toasts, the selection bar. |

- The page is flat. Only things that float cast a shadow.
- No pills and no circles, but for the count badge.
- Tappable things keep at least `space-sm` between them. The most used
  actions sit in the lower half of a phone screen.
- A control drawn smaller than `touch-min` (segmented control, filter chip,
  slim button, a tile's corner button) keeps its drawn size, and its tap
  area grows to `touch-min` in both directions.
- **Mouse density.** From 62em, when the main pointer is a mouse (`hover:
  hover` and `pointer: fine`), `touch-min` is `touch-min-mouse`, and
  everything sized from it follows: buttons, fields, rows, thumbnails. A
  location row's add button shows only while the row is
  hovered or holds focus; an item row's button always shows. Touch screens, and every
  width under 62em, keep `touch-min`. Print pages always use 48px.
  ([decision 0023](../decisions/0023-the-frame.md))

## Vertical rhythm

Six intervals, used the same way on every page. Components own all of
them: a page arranges components and sets no spacing of its own.

| Interval | Token | Between |
| -------- | ----- | ------- |
| Tight   | `space-xs` | Lines of one group: a row's name and path; a value's name and value |
| Sibling | `space-sm` | Controls side by side; a tile's photo and its name; a section header and its rows |
| Near    | `space-md` | A page's name and its controls; a section header and what is not rows |
| Group   | `space-lg` | The top bar and the page's name; the blocks of a page lead; a list with no header and what is above it |
| Section | `space-2xl` | Above every section header, on every page |
| End     | `space-2xl` | Below the last block of a page, in the frame and in the task frame's work area |

- Editable text keeps a `touch-min` tap area, but takes only its line
  height in the layout. Editable and plain text start at the same left edge.
- On a 375 by 667 phone in a browser, a location's page shows its controls
  and the whole "Add item" field without scrolling when its name fits one
  line.
- An item row is `row-min` (8, 24, 4, 20, 8) and a location row is
  `touch-min`. A row on a page has no hairline: its fill, on hover, is the
  only edge it has. Rows in a sheet have one between them.

## Icons and motion

- Tabler Icons, outline, stroke 1.75 (set once in the theme): 24px in bars
  and alone in a button, 20px beside a button's word and in menus and tree
  rows, 18px in a slim button, 16px beside `text-small`.
- An icon repeats a word that is also on screen. The exceptions, which may
  stand alone with an `aria-label`: Back, Search, Scan, Add, Close, More,
  Photo options, Camera, Take out and Put back (on an item row or tile), Reorder and its Done, a
  stepper's plus and minus, Collapse and Expand navigation, and the
  entries of the collapsed side navigation, each named by its hover label.
- Icons are `ink`, `muted`, or the color of the status they sit in.
- Location type icons: site `home` or `building-warehouse`, room `door`,
  furniture `armchair`, shelf `layout-rows`, bin `box`, drawer `archive`,
  box `package`.
- A location with a chosen icon shows it wherever its type icon would
  show, at the same size and color. The chosen icon is any Tabler outline
  icon ([decision 0019](../decisions/0019-location-icons-from-tabler.md)).
- Nothing moves for decoration. State changes fade in 120ms; sheets and
  toasts slide 200ms in, 150ms out. A tree's branch opens and closes in 150ms
  when its chevron is pressed, once what is in it has been read, and at once
  when the page opens it. Photos and what was waited for fade in, in 120ms; a
  large photo sharpens in 200ms. Loading shapes breathe once every 1.6s. On
  the unreachable screen a dot fills each second, and the bin's lid lifts in
  350ms while Binsight is asked and drops in 200ms.
  Nothing moves with reduced motion set.

## States

Hover is a fill, `fill` on the page and `hover` on what is already filled,
shown only where the pointer can hover; on a touch screen the same fill
shows while a finger is down, and nothing stays lit after a tap. A fill
covers exactly what a tap there does: over a control inside a row only that
control fills, never the row as well. A tree row is the exception: it fills
whole wherever it is pointed at, and its chevron turns `ink`. A tile brightens its photo and
underlines its name instead. Keyboard focus is the `focus` ring. Chosen or
ticked is `inverse`. Disabled (rare) is `fill` with `muted` text. Error is a
`danger` border and one sentence. Loading keeps showing what was there:
changes appear at once and roll back with a toast if refused.
