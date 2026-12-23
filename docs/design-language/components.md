# Components

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

Names in the first group are Mantine components used as themed, with no
wrapper. The second group are small Binsight components built from Mantine
parts; they live in `frontend/src/components/`.

## Mantine, themed

**Button** (`Button`). One size, `touch-min` high, with no border.

| Kind    | Looks like | Use for |
| ------- | ---------- | ------- |
| Accent  | `accent` fill | Add in the bars. Nowhere else. |
| Strong  | `inverse` fill | The page's main action, or the one that finishes a form. At most one in sight, not counting Add. |
| Default | `fill` | Every other action on the page's subject. |
| Quiet   | `ink` text, no fill until hovered | An action on one part of a page, Cancel, Scan in the top bar, "Add detail". |
| Risky   | `danger` text on `fill` | Something that can't be undone, in Settings. It asks in a dialog first. |
| Danger  | `danger` fill | The confirming button in a dialog. Nowhere else. |

A quiet button with an action that adds starts with `plus`; otherwise an
icon before the text is optional, 20px and `space-sm` from it. A link inside
running text is underlined `ink`; no button is, but for a toast's action.
The weight follows how often the action is wanted. No blocking spinner for
add, move or quantity. Prefer an enabled button that explains a refusal in a
toast over a disabled one.

**Icon button** (`ActionIcon`). `touch-min` square, 24px icon, only for the
icons listed under Icons. Quiet, but for More beside default buttons, which
is default like them, and the button over a tile's photo, which is `surface`
and turns `inverse` on hover.

**Menu** (`Menu`). Opens beside its More button at every width. Holds what
did not make the two header buttons. Verb-first rows with a 20px icon. A destructive
row is `danger` (`color="danger"`), last, below a rule. Rows of one kind form a group, and
groups are split by rules. No nesting, no toggles, eight rows at most.

**Text field** (`TextInput`, `Textarea`). `surface` fill, a 1.5px
`control-border`, `touch-min` high, `text-body`. The name sits above in bold
`text-small`, one to three words. A placeholder is an example or "Optional",
or names a field whose place already says what it is for ("Add item").
Nothing is marked required. The line under a field exists only for an error.
Search is this field with a leading icon, at most 480px wide; batch add is
its multi-line form, one name per line.

**Checkbox** (`Checkbox`). A `control-border` box in a `touch-min` target,
its border `ink` on hover; ticked is `inverse` with an `on-inverse` tick that
fades in. A box is 28px. Bulk selection's box is a 20px badge over the top
left corner of a row's thumbnail or a tile's photo, labeled "Select {name}".
Settings that are on or off use `Switch`.

**Segmented control** (`SegmentedControl`). Two or three choices of one
thing: "Here" and "Everything inside" on a location, or an account's role. A
`fill` track, the chosen segment `surface` with `ink` text at 650, the rest
`muted`. It never navigates. 32px high with a mouse and `touch-min`
otherwise, its tap area always `touch-min`.

**Filter chip** (`Chip`). Drawn 32px high, lower than any button, with a
`touch-min` tap area, `text-small`: unpressed is `fill` with a 16px `muted`
`chevron-down` after its word, since it opens a picker. Pressed is
`inverse`, shows its value and ends in a 16px `x`, since tapping clears it.
Chips sit in one row under a List page's header, scroll sideways under 48em
and wrap above it. Tapping an unpressed chip opens a sheet to pick its
value; tapping a pressed one clears it.

**Tag** (`Badge`, arranged by `TagList`). `text-small` on `fill`,
`radius-md`. Never colored. Tapping one searches for it; when editable, a
`touch-min` remove button sits beside the tag and "Add tag" follows the list
as an invitation.

**Toast** (`Notifications`). `inverse` background, action underlined, as wide
as its words and centered over the page, one at a time. Every reversible action shows one with Undo for 6 seconds; this
replaces "Are you sure?". A refusal puts the screen back, says what is now
true, offers Retry, and stays until dismissed. No titles, ticks or stacking.
Adding says "Added {name} to {place}", "Added {n} items to {place}" or
"Added a photo to {place}", where the place is the location's name
("Cables") or "Inbox"; "Add to existing" says "Added 1 more {name}"; a
burst on the quantity stepper says "Quantity of {name} changed to {n}";
naming an item says "Named {name}". Direct Print says "Printed {code}"
with "Print again" for 6 seconds instead of Undo.

**Dialog** (`ConfirmDialog`, built on `Modal`). Only for what cannot be
undone: emptying deleted items for good, revoking an
MCP credential. The title is the question and names
the thing and the number. Two verb buttons, the safe one first and focused:
"Keep them", "Delete forever". The safe button carries `data-autofocus`.

## Binsight components

**Photo view** (`PhotoView`, built on `Modal`). An item's photo at its whole
size, fitted inside the screen, titled with the item's name. No other
controls; ×, Escape or the scrim close it.

**Editable text** (`EditableText`). Editing in place: a value shown on a
page is edited where it is shown: plain text at rest, `hover` fill on hover,
a focused field on tap, its border drawn around the text where it rests so
nothing on the page moves. Enter or leaving saves, Escape cancels. No Save
button. An empty optional value shows as a `muted` invitation ("Add a
summary") only on the thing's own page. A date is edited in the date field
and reads at rest in the owner's own date style ("1 Mar 2027"). For
someone who may not change it, it is plain `ink` text with no hover and no
tap, and an empty value shows nothing.

**Date field** (`DateField`, built on Mantine `DateInput`). A text field
that opens a calendar under it as it takes focus. A date can be typed
("2027-03-01" or "Mar 1, 2027") and saved with Enter or by leaving, or
picked, which saves at once. Escape leaves it as it was, and an emptied
field clears it. The calendar floats like a menu (`surface`, hairline
border, `shadow-overlay`): month and arrows on top, `muted` weekday
initials, then `touch-min` days, today ringed in `ink` and
the chosen day `inverse`. The week starts on the owner's locale's first day.

**Sheet** (`Sheet`: a Mantine `Drawer` from the bottom, a `Modal` from `md`
up). One title, one choice. Picking a row acts and closes it. The move sheet
lists recently used locations first. A sheet never opens another sheet and
never holds more than one field.

Category, Add tag, Out with, Move and Web link are one short question each
(`Question`): under the button that asks on an item's or a location's page,
in an action popover, and in a sheet from the selection bar, where several
items are changed.

Category is one field, "Search or make a category", over name rows of the
categories items have, each with its count, up to five picked recently on
this device first, then the rest; when the typed name matches none, the
first row is "Make "{name}"", and Enter picks the typed name. "No category"
is offered while the item has one. Add tag is one field, "Tag", with "Add",
over name rows of the tags in use that the item lacks, narrowed as it is
typed.

The photo and icon sheet is titled "Photo and icon", and each opening makes
one pick. Under the heading "Photo" it shows "Add photo" (`photo`), which
opens the camera; once the location has a photo, the photo at 96px with
"Replace photo" and "Remove photo" (`photo-off`) beside it. Under the
heading "Icon", its one field, "Search icons", sits over an icon grid. With the
field empty the grid holds "Type's icon" first, which clears the choice,
then a short starter set for home storage; typing searches every icon's
name and tags, words in any order. Below, under the heading "Type", the
six types a location other than a site can have are name rows, each with
its icon before its name and the current one marked with `check` at the
right; a site has no Type heading or rows, as it cannot change. Picking a
type or an icon acts and closes the sheet.

Out with is one field, "Who has it?", with "Take". Web link is two fields,
"Address" and "Name", with "Attach". The merge sheet is titled "Merge into":
one field, "Search items", over item rows found as it is typed, leaving out
the item itself;
picking a row merges at once, with Undo and no dialog.

Label opens under its button: the location's 3x2 label image at the panel's
width, with the sticker's rounded corners inside a hairline border. When an
admin has set a print address and the account can edit, a strong "Direct
Print" (`printer`) sends it to the label printer. While it is on its way the
button reads "Printing" with a spinner in place of the icon, and further taps
do nothing. Once printed the panel closes and the toast confirms it. A refusal
keeps the panel open, with a toast with Retry that says why. "Download"
(`download`) saves it as "{code}.png"; it is the strong button when there is no
Direct Print. The app does no print layout.

The label image is 3x2 inches, landscape, black on the stock: a narrow
rounded bar down each side, inset from the die-cut, the QR code on the left,
and on the right the brand mark above the code reversed out of one small
rounded pill. Those are its only fills, because thermal printers fade wide
solid areas.

Settings has a "Labels" section, for admins: one value, "Print
address", edited where it is shown; clearing it turns Direct Print off.

Move is titled "Move to". Its one field, "Search locations or
scan", narrows the rows by name or by code (typed loosely, as `b14`), and
ends in a "Scan destination" icon button that swaps the rows for the
scanner in the same panel ("Show locations" swaps them back). Its rows are
name rows, each with its icon and, in `muted`, the locations around it, the
nearest first: up to five recently used on this device, then the rest in
tree order. On a touch screen the keyboard waits for a tap on the field, so
it does not cover them. It leaves out where the thing already is and, when a
location is moving, the location and everything inside it. A scanned label
that cannot be the destination says why in the scanner's line ("Already in
Cables", "Can't move into Small box", "No location has the code ZZZ-999")
and scanning carries on. Picking moves the thing on screen at once; the
toast reads "Moved to {place}", naming the place by its name, with
Undo. Move is a default button in the header of an item's page and of every
location's page except a site's.

**Scanner** (`CameraView`). A square video of the camera, `radius-md` with a
hairline border, and one `text-small` `muted` line under it: "Point the
camera at a label", or what the last code led to ("That isn't a Binsight
label"). When the camera is refused or there is none, the line says to
allow the camera in the browser's settings. Only a label address counts as
a code.

A value shown only once, such as an MCP credential's secret, is a read-only
text field holding what the owner will paste, with a strong "Copy" button
(left out where the browser has no clipboard), the single small line in
settings saying it is not shown again, and "Done". Copy's label
becomes "Copied" until the form closes: the one narration allowed, since a
copy changes nothing on screen.

The title sits at the gutter and Close is a `touch-min` icon button with its
glyph at the gutter, like the top bar's. The body has no side padding: rows
bring their own gutter and their hairlines reach the sheet's edges, and a
form is padded with the gutter (and `space-xs` above so a focused field's
ring clears the header) by the sheet. The modal from 62em does the same
with `space-xl`.

**Path.** `text-small`, `muted`, 16px chevron separators, last segment bold
`ink`. Each line is `text-small`'s 20px; a linked segment's `touch-min` tap
area reaches past the line instead of growing it. Never truncated; it wraps. A page header shows the parents only, each
segment a link. A row shows the full path to the home location as plain
text, since the whole row opens the item. Each segment
is the location's name.

**Location code** (`LocationCode`). The code exactly as printed on the
label, mono, `muted`, with no box. Beside a location's name, never alone.

**Status** (`StatusBadge`). A word at 650 in its color, with no icon or
outline. In place shows nothing. Since when follows it in `muted`: "Out
today".

| Status | Color | Words |
| ------ | ----- | ----- |
| Out | `out` | Out, or Out with {name} |
| Missing | `danger` | Missing |
| Sold, given away, thrown away | `muted` | Sold / Given away / Thrown away |

Nothing is marked "New" or "Incomplete".

**Quantity stepper** (`QuantityStepper`). Minus and plus either side of a
tabular number: the minus and plus are quiet and the number is
`text-body-strong`, so it reads as a count, not a field. `touch-min` high, so
it lines up with a button beside it. Among a page's controls it is one
`fill`, after the word "Quantity" in `muted` `text-small`, which a phone
leaves out; in a row or tile it has no fill and shows only when the
quantity is above one. A burst of taps is one change, one history entry, one
Undo. Tapping the number types an exact value. Minus stops at 1. No "low"
coloring.

**Thumbnail** (`Thumbnail`). A `touch-min` square in a row, `radius-md`, on
`fill`. Without a photo it holds a `muted` icon: `package` for an item, the
location's icon for a location. Every photo is read at the size it is shown
(`Photo`: 160 pixels wide in a row, 640 in a tile, 1280 on its page) and only
as it nears the screen ([decision 0031](../decisions/0031-photo-sizes.md)).

**Item row.** Thumbnail, then the name over a line holding the path and any
status badge, then the quantity stepper if shown; for someone who may
not change it, a quantity above one reads "×3" in `muted` `text-small`
where the stepper would be. The whole row opens the
item; no chevron. Inside a location's own contents the path is left out.
In every list the row ends in one icon button: Take (`package-export`), or
Put back (`package-import`) when the item is out or missing. One tap does it,
and the row says so at once. An archived item has neither, and nor does a row
in a sheet. Under 48em a row with a stepper too puts it on its own
line under the name.
At least `row-min` high, and a path does not make it taller. Hovering the row
fills it with `fill`; hovering Take, the stepper or the select box fills only that control, so the
two targets never read as one. Take is a quiet icon button in `muted`,
`ink` on hover, at the row's right edge. In a list that
allows bulk edit, every row's thumbnail carries its select box, so the row
keeps its layout. With a mouse from 62em the box is drawn only while the
row is hovered, holds focus or is selected, or while anything in the list
is selected; it never takes a column of its own. Names wrap;
nothing is cut with an ellipsis. Where a search
matched part of a name, that part is 700 and the rest steps back to 400. No swipe gestures. An item added by photo and not named yet
reads "Unnamed" in `muted`, here and as its page's title, which is edited in
place like any name; it is a fact, not a prompt.

**Large photo** (`LargePhoto`). What an item's page is about, 4 by 3 and
cropped, `radius-photo`; tapping it opens the photo view. With none, a
shorter `fill` button, "Add photo" under a `camera`, which opens the camera.
Someone who may not add one sees nothing there.

**Attached** (`Attached`, arranged by `AttachedList`). An item's other
photos, files and web links, side by side under its large photo. A photo is
a 72 by 54px picture, opened in the photo view. A file or link is a slim
`fill` holding a `file-type-pdf`, `photo` or `world`, its name at 650 and
its size or site in `muted`, opened in a new tab, then its own "Remove"
button (`x`). A link without a name reads its address. A photo is removed
from the photo view, by "Remove photo" under it.

**Location row.** Expand toggle (only with something inside), type icon, name, code,
count of every item inside in `muted`: "6 items" beside the name, or in the
location pane the number alone at the right.
`touch-min` high. In a tree (a list where a row can expand) every
row keeps the toggle's room, each level indents `space-xl`, and at the top
level the toggle's glyph sits at the gutter. In a flat list (search results)
there is no toggle and the type icon sits at the gutter. The list says which it is. In a tree,
everything left of the type icon, the indent included, is the fold area: it
expands or collapses in place. The icon and everything right of it opens the
location, and on a row with nothing to fold so does the fold area, so the whole
row opens it. Each part fills on its own, the row's full height. The lit
(`lit`) row keeps that one fill on hover. No summary in the
tree. On `/search` the matched parts of its name are marked with
bold, as in an item row.

**Tree item row** (`TreeItemRow`). In the location pane, an open
location lists the items kept directly in it after the locations inside it,
one level deeper. The row is a location row's shape: the fold area with nothing to fold,
the item's photo at 20px (or, with none, a `point-filled` dot in
`muted`, since `package` would pass for a bin), the
name, and the quantity as "×3" in `muted` at the right when it is more than
one. The whole row opens the item, the fold area included. A location with items
but no locations inside can be expanded, to show them.

In the location pane a row moves among its siblings, and never out of them.
Pointing at a row shows a `grip-vertical` handle in `muted` in place of its
count; with no mouse the handle always shows, beside the count. While it is dragged a 2px `ink`
line marks where the row would land, and rows listed under it stay put. From
the keyboard, Alt with Up or Down moves the focused row one place and keeps
its focus. Either way the list changes at once and says "Moved {name}" with
Undo; a refusal puts the order back.

**History lines** (`HistoryLines`). What happened to an item, the last thing
on its page: the latest change on one `text-small` line ("Quantity changed
from 3 to 4"), then in `muted` when, in words ("3 weeks ago"), and who
("You" for this account, another account's username, "Claude" for MCP,
"Someone" for a change from before accounts). With older ones the line is a
button ending in `chevron-down` that shows them under it, newest first.

**View row** (`ViewRow`). A view on `/views`: a 20px
`muted` icon, the name in `text-body`, and its count in
`muted` `text-small` beside it. A view with nothing in it has its name
in `muted` too. `touch-min` high; the whole row opens it.

**Name row** (`NameRow`). A category, tag or location to pick: its name in
`text-body`, a location's path beside it, and how many items have a
category or tag in `muted` `text-small` at the right. `touch-min` high, hairline below; the whole row picks it.

**Icon grid** (`IconGrid`). Icons to pick from, in a sheet: `touch-min`
square buttons, `space-xs` apart, wrapping to fill the column from the
gutter, each a 24px `ink` icon with no word under it, named by its words
("tools-kitchen-2" is "Tools kitchen 2"). The chosen one has an `inverse`
fill and is pressed. It shows at most 60; when more match, a `muted`
`text-small` line under it says "60 of {n} shown. Keep typing to narrow."

**Setting state** (`SettingState`). One part of Settings: a picture of it
(an account's mark, the day grid, a label), and beside it how it is now in
`text-state`, any more in `text-small` `muted`, then its slim buttons or its
field. `space-xl` between picture and words. Under 48em the picture sits
above the words, except a mark, which stays beside them `space-lg` away.

**Mark** (`Mark`). Stands for a person or a credential, which have no photo:
the first letter in capitals, or a 22px icon, on a `fill` square, 48px with
the photo radius, or 88px with a 36px letter for the account signed in.

**Fold list** (`FoldList`, `Fold`). Names that unfold in place to what can be
done to each: a mark, the name in `text-body-strong` over a `text-small`
`muted` detail, and an 18px `chevron-down` right after the words that turns
when open. The fill on hover reaches past the mark, which sits at the
section's edge; what unfolds lines up with the name.

**In-place form** (`InPlaceForm`). A few fields opened under the button that
asks for them, at most 340px wide, with a slim strong button that says what
it does and a quiet Cancel. Its first field is focused, and closing it gives
focus back to the button.

**Password field** (`PasswordField`). A new password typed once, with "Show"
at the field's right, which becomes "Hide". The first admin's is typed twice
instead, since nobody else could set it again.

**Day grid** (`DayGrid`). The last two weeks as two rows of 40px squares
under their weekdays, `space-xs` apart, filling the width on a phone. A day
that holds something is a `fill` button, the chosen one `inverse`; a day that
holds nothing is a plain `muted` number and can't be picked.

**Value row** (`ValueRow`). A name and its value, in a list of them, such as an
import's problems.
The name in `text-small` `muted` above the value, `space-xs` apart, with
`space-sm` above and below; the value in `ink` as editable text or one
control. The name is never heavier than its value. An editable text value
takes its line height; a button or switch keeps `touch-min`.

**List section** (`ListSection`). Rows on a page: a `text-heading` noun
("Items") and its count in `text-small`, side by side, over the rows; a printed
group's code is at the other end of that line. A row's text starts at the gutter and its fill reaches
`space-md` past it on both sides, with `radius-md` and no hairline. Rows stop
at `list-max`. An empty section is left out, except on a print page. The
one list of a List page has no header, since the page title names it. Inside
a sheet or a section, rows start at its edge in the same way. In a sheet's own rows, the location pane and on a print page the rows are bare: they keep
the place's own edges, with hairlines between them, but for the pane's.

**Section** (`Section`). A named part of a page that holds something other
than rows: a `text-heading` noun, its count in words and any controls for
the whole section, side by side, over its content. A title that names a place
opens its page.

**Button row** (`ButtonRow`). Buttons side by side under what they act on,
wrapping, `space-sm` apart. Slim ones are for one part of a page: 32px high
with a mouse, `text-small` at 650, their tap area `touch-min`. A row of quiet
ones starts at the edge of the text above.

**Photo tile** (`PhotoTile`, arranged by `TileGrid`). A location or an item
as its photos: up to three for a location, the first filling two thirds, and
one for an item, cropped to the tile's shape at `radius-photo`; with none,
its icon on `fill`. Under them the name at `text-body-strong`, which wraps,
and a line of `text-small` words: a location's count, on the home page with its
code from 48em, an item's status and,
in "Everything inside", where it is. The whole tile
opens the thing. Two to a line on a phone; from 48em as many as fit at 184px
or more and 4 by 3, or on the home page 216px and 3 by 2.

An item that is out keeps its place in the grid with its photo faded. A
quantity above one is a stepper under the name, or "×3" for someone who may
not change it. One icon button sits over
the photo's lower right corner, Take or Put back, `surface` so it reads on
any photo. For bulk edit a checkbox shows on the upper left corner while the
tile is pointed at or holds focus; on a touch screen "Select" starts picking.
While picking, every tile shows its box, a
tap anywhere on a tile picks it, the corner button goes, and a picked tile is
ringed in `inverse`.

**Add tile** (`AddTile`). The first tile on a location's page, for someone who
may change it: a camera on `fill` where the photo will be, which adds by
photo, and under it a field, "Add item". Enter adds, clears and keeps focus.
Pasting more than one line swaps the field for a multi-line one, one name to a
line, with "Add {n} items" and "Cancel" under it. A likely duplicate appears
as a `DuplicateSuggestion` under the field and never blocks Enter.

**Out strip** (`OutStrip`, holding `OutRow`). The home page's reminder of what
is out: rows on one `fill` panel, each the item's photo at 48px, its name at
650, and under it "Out", or "Out with {name}", since when and from where, the
nearest place first. "Put back", a slim button on `surface`, sits beside the
words, or at the row's end on a phone; the row goes at once.

**Lives in** (`LivesIn`). Where a thing is kept, as a thing of its own: the
heading "Lives in", then one link holding the location's picture (64px, or
its icon), its name at 650 and the locations around it in `text-small`, the
nearest first. "Lived in" once an item is archived. It is the only way a
page shows where its subject is, so it never reads as part of the subject.

**Facts** (`Facts`, holding `Fact`). Short named values, two to a line, each
name in `text-small` `muted` over its value; a long value takes the line.

**Action popover** (`ActionPopover`). What a button asks before it acts, in a
340px panel under that button: one field or picture, then a slim row with
the strong button first and a quiet "Cancel", then rows to pick from if there
are any. It takes focus, and Escape, Cancel or a tap elsewhere closes it and
gives focus back. The same at every width. It holds one short question;
anything longer is a sheet.

**Add bar** (`AddBar`). The quick-add field in the add sheet. It states the
destination: "to" and the location's code or name, or "to Inbox"; tapping
that changes it. Enter adds, clears and keeps focus, and the default Add
button beside "Add several" does the same. A camera button adds by photo;
"Add several" swaps in the multi-line field. A likely duplicate appears as a
`DuplicateSuggestion` row beneath and never blocks Enter.

"Add several" (or "Add one" while adding several) and Add sit on the line
under the bar.

Pasting more than one line into the one-name field switches to "Add
several" with the pasted lines in it. A likely duplicate is an item already
in the destination with the typed name, ignoring case.

The add sheet, opened by Add in the navigation, holds the add bar alone. Its
destination starts as the location whose page is showing, or the inbox.
Tapping the destination swaps the bar for "Add to", the tree of every
location with a quiet "Inbox" action; tapping a row or "Inbox" picks it and
brings the bar back.

**Page header** (`PageHeader`). The name at the top left, the first thing on
every page. On its line, `space-md` apart and wrapping: its status, then its
counts or category, then its code. Under it, `space-md` below, one row of
controls that act on the thing named: the strong button first, then the
default ones, then More. On the home page its one button is slim and sits on
the name's line. No eyebrow, no path, no summary: where a thing is
and what is known of it are further down the page. It scrolls with the page
and sets the document title.

**Page lead** (`PageLead`). The top of a List page: the page header, then the
filter chips, `space-lg` below. The chip row runs edge to edge so it can
scroll sideways, with the gutter inside the scroller.

**Selection bar.** Floats over the foot of the content column while rows
are selected, or being picked, at every width
([decision 0024](../decisions/0024-floating-selection-bar.md)): `space-sm`
above the bottom bar on a phone, which stays, and `space-lg` above the
screen's edge from 62em, centered over the page, at most `content-max` wide
and never over the location pane. It is drawn like a toast: `inverse`, `on-inverse` text,
`radius-photo` and `shadow-overlay`. It holds the count ("3 selected", or "Tap items to
select" before the first), up to
three verb buttons with no fill or border in `on-inverse`, a 14%
`on-inverse` tint on hover, and Close, which ends the selection. Under
48em the verbs drop their icons, so the bar stays on one line. The page
gains bottom padding so its last row can scroll clear of it.

Bulk edit selects items on a location's page (Here and Everything inside),
`/search`, views, and `/inbox`; locations listed there
have no box. Ticking any row starts the selection; it ends on Close, once an
edit is stored, or on going to another list. The bar's verbs are Take, or Put back when nothing
selected is in its place; Move, which opens the move sheet titled "Move {n}
items to"; and a More icon button. Its menu holds Put back when the selection
is mixed, "Out with…", "Mark missing", Sold, Given away and Thrown away; then
"Add tag…", which opens "Add tag", and "Change category…", opening the
category sheet with "No category" offered; then, below a rule, Delete
(`trash`, `danger`). Each
is one change with Undo: "Moved {n} items to {place}", "Tagged {n} items
{tag}", "Changed the category of {n} items to {category}" or "Removed the
category from {n} items", "Took {n} items", "{n} items are out with {name}", "Put
back {n} items", "Marked {n} items {status}", and "Deleted {n} items". {n} counts
only the items that changed. A move or a delete takes the rows out of the
list at once.

**Task frame.** The frame for a Task. A `bar-height` row with Close at the
gutter and the task's name in `text-heading`; the work area in the column;
one primary button pinned to the bottom, above the safe area, the column's
full width. No navigation and no top bar.

**Gate frame.** The frame for a Gate. A `gate-width` column, centered and
placed in the upper third: Binsight in `text-title`, then the page's fields
and its one primary button. No navigation and no top bar.

**Empty state.** A `text-heading` statement of fact and at most one button,
left-aligned: "Nothing matches "multimeter"", "This bin is empty", "Nothing
is missing". A second sentence only when it adds a fact. No illustration or
large icon. Loading is not an empty state. When standing alone without a
page header, the statement is the page's `h1` in `text-heading`.

**Page state** (`PageState`) **and error boundaries** (`ErrorBoundary`, `RouteError`).
`PageState` wraps a page's main body for `First load` (empty `ground` for
the first second, then "Still loading"), `Backend unreachable` ("Can't
reach Binsight" with "Try again"), `Unknown address or code`, and `Empty`
using `EmptyState`. `Frame` and `TaskFrame` wrap `#content` inside an
`ErrorBoundary` rendering `RouteError` (a `text-title` heading, factual
summary, recovery buttons, and a `ListSection` of navigation destinations on
404 or `ValueRow` status details on 500/offline) so the sidebar, top bar
and bottom bar stay mounted when a page throws or a route misses, with a
router `ErrorBoundary` fallback if the frame itself fails.
