# Components

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

Names in the first group are Mantine components used as themed, with no
wrapper. The second group are small Binsight components built from Mantine
parts; they live in `frontend/src/components/`.

## Mantine, themed

**Button** (`Button`). One size, `touch-min` high (drawn 40px inside a `bar-height`
bar with a `touch-min` tap area).

| Kind    | Looks like | Use for |
| ------- | ---------- | ------- |
| Primary | `accent` fill, `accent-edge` border | The most likely action. At most one visible, not counting Add in the navigation. |
| Default | `surface` fill, `control-border` | An action on the page's subject, or the one action of a setting row. |
| Quiet   | `ink` text, no fill or border; `hover` fill on hover | A section's action, a lesser action beside a default button, Scan in the top bar, "Add detail". |
| Danger  | `danger` fill | The confirming button in a dialog. Nowhere else. |

A quiet button with an action that adds starts with `plus`; otherwise an
icon before the text is optional. A link inside running text is underlined
`ink`; no button is. The weight follows how often the action is wanted, not
where it sits. No blocking spinner for add, move or
quantity. Prefer an enabled button that explains a refusal in a toast over a
disabled one.

**Icon button** (`ActionIcon`). `touch-min` square (drawn 40px inside a
`bar-height` bar with a `touch-min` tap area), 24px icon, only for the
icons listed under Icons. Plain (quiet) everywhere, including More beside
default buttons; `accent` only for Add.

**Menu** (`Menu`). Opens beside its More button at every width. Holds what
did not make the two header buttons. Verb-first rows with a 20px icon. A destructive
row is `danger` (`color="danger"`), last, below a rule. Rows of one kind form a group, and
groups are split by rules. No nesting, no toggles, eight rows at most.

**Text field** (`TextInput`, `Textarea`). `surface` fill, `touch-min` high
(drawn 40px inside a `bar-height` bar with a `touch-min` tap area),
`text-body`. The name sits above in bold `text-small`, one to three words. A
placeholder is an example or "Optional". Nothing is marked required. The
line under a field exists only for an error. Search is this field with a
leading icon; batch add is its multi-line form, one name per line.

**Checkbox** (`Checkbox`). A `control-border` box in a `touch-min` target,
its border `ink` on hover; ticked is `accent` with an `on-accent` tick that
fades in. A box is 28px. Bulk selection's box is a 20px badge over the
thumbnail's top left corner, labeled "Select {name}", with the whole
thumbnail as its target; a selected row takes `highlight` and its photo
dims. Settings that are on or off use `Switch`.

**Segmented control** (`SegmentedControl`). Two or three views of the same
list, each with its count: "Here" and "Everything inside" on a location. The
chosen segment is `inverse`, not `accent`. It never navigates. Its outer
height is exactly `touch-min`, so it lines up with a button beside it; a
segment's drawn size follows from that, and its tap area is the control's
full height.

**Filter chip** (`Chip`). Drawn 32px high, lower than any button, with a
`touch-min` tap area, `text-small`, so it never reads as a button:
unpressed is `surface` with a hairline border and a 16px `muted`
`chevron-down` after its word, since it opens a picker. Pressed is `highlight` with an `ink` border, shows its value and
ends in a 16px `x`, since tapping clears it. Chips sit
in one row under a List page's header, scroll sideways under 48em and wrap
above it. Tapping an unpressed chip opens a sheet to pick its value;
tapping a pressed one clears it.

**Tag** (`Badge`, outline, arranged by `TagList`). `text-small`, `muted`,
hairline box, `radius-sm`. Never colored. Tapping one searches for it;
when editable, a `touch-min` remove button sits beside the tag and
"Add tag" follows the list as an invitation, drawn as an empty value's
is: `text-small`, `muted`, the same hover box, its tap area reaching past
its line.

**Toast** (`Notifications`). `inverse` background, action in `accent`, one
at a time. Every reversible action shows one with Undo for 6 seconds; this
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
initials, then `touch-min` days with `radius-sm`, today ringed in `ink` and
the chosen day `accent`. The week starts on the owner's locale's first day.

**Sheet** (`Sheet`: a Mantine `Drawer` from the bottom, a `Modal` from `md`
up). One title, one choice. Picking a row acts and closes it. The move sheet
lists recently used locations first. A sheet never opens another sheet and
never holds more than one field.

The category sheet is titled "Category". Its one field, "Search or make a
category", narrows name rows of the categories items have, each with its
count, up to five picked recently on this device first, then the rest; when the typed name matches none, the first row is "Make
"{name}"", and Enter picks the typed name. A quiet "No category" follows
the field while the item has one. The tag sheet is titled "Add tag": one
field, "Tag", a primary "Add", and name rows of the tags in use that the
item lacks, narrowed as it is typed.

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

The status sheet is titled "Change status": name rows, each with its icon,
for "Lend…" (`user-share`), which swaps in the Lent to sheet and says "Lent
{name} to {person}"; "Mark in use" (`hand-grab`, not while in use), which
says "Marked {name} in use"; and "Sold" (`cash`), "Given away" (`gift`) and
"Thrown away" (`trash-x`), which say "Marked {name} sold" and so on.

The Lent to sheet is titled "Lent to": one field, "Name", a primary
"Lend", and name rows of the names items were lent to before, most recent
first, narrowed as it is typed. The link sheet is titled "Link an item":
one field, "Search items", over item rows found as it is typed, leaving out
the item itself and what it is already linked to. Picking a row swaps them
in place for three name rows: "Belongs with {name}", "Part of {name}" and
"{name} is a part of this". The merge sheet is titled "Merge into": the
same "Search items" field over item rows, leaving out the item itself;
picking a row merges at once, with Undo and no dialog.

The Attach sheet is titled "Attach": three name rows, "Take photo", which
opens the camera, "Choose file", which takes a PDF, JPEG, PNG or WebP, and
"Add link", which swaps in the Add link sheet: two fields, "Address" and
"Name", and a primary "Attach".

The label sheet is titled "Label": the location's 3x2 label image at the
column's width (at most 360px), with the sticker's rounded corners inside a
hairline border. When an admin has set a print address and the account can
edit, a primary "Direct Print" (`printer`) sends it to the label printer.
While it is on its way the button reads "Printing" with a spinner in place of
the icon, and further taps do nothing. Once printed the sheet closes and the
toast confirms it. A refusal keeps the sheet open, with a toast with Retry that
says why.
"Download" (`download`) saves it as "{code}.png"; it is the primary button when
there is no Direct Print. The app does no print layout.

The label image is 3x2 inches, landscape, black on the stock: a narrow
rounded bar down each side, inset from the die-cut, the QR code on the left,
and on the right the brand mark above the code reversed out of one small
rounded pill. Those are its only fills, because thermal printers fade wide
solid areas.

Settings has a "Labels" section, for admins: one value, "Print
address", edited where it is shown; clearing it turns Direct Print off.

The move sheet is titled "Move to". Its one field, "Search locations or
scan", narrows the rows by name or by code (typed loosely, as `b14`), and
ends in a "Scan destination" icon button that swaps the rows for the
scanner in the same sheet ("Show locations" swaps them back). Its rows are
flat location rows: up to five recently used on this device, then the rest
in tree order. It leaves out where the thing already is and, when a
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
text field holding what the owner will paste, with a default "Copy" button
(left out where the browser has no clipboard), the single small line in
settings saying it is not shown again, and a primary "Done". Copy's label
becomes "Copied" until the sheet closes: the one narration allowed, since a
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
is the location's name; its code is shown only in code chips.

**Code chip.** `label` fill, `on-label` text and 1.5px border, `radius-sm`,
mono. Regular beside a location's name; large once, in a location's
page header, where tapping it opens the label sheet. Shows the code exactly
as printed. Only for location codes.

**Status badge.** Icon, word, 1.5px outline in one color, never filled. In
place shows nothing.

| Status | Color | Icon | Words |
| ------ | ----- | ---- | ----- |
| In use | `ink` | `hand-grab` | In use |
| Lent out | `lent` | `user` | Lent to {name} (or Lent out) |
| Missing | `danger` | `zoom-question` | Missing |
| Sold, given away, thrown away | `muted`, dashed | `archive` | Sold / Given away / Thrown away |

No other badges exist. Nothing is badged "New" or "Incomplete".

**Quantity stepper.** Minus and plus either side of a tabular number,
with no outer border: the minus and plus are quiet icon buttons and the
number is `text-body-strong`, so it reads as a count, not a field. Its
outer height is exactly `touch-min`, so it lines up with a button beside it;
each button has a `touch-min` tap area.
On an item's page while not deleted, after the word "Quantity" in `muted`
`text-small`; in a row only when the quantity is above one. A
burst of taps is one change, one history entry, one Undo. Tapping the number
types an exact value. Minus stops at 1. No "low" coloring.

**Thumbnail.** A square, `radius-md`, hairline border: 48px in rows, 96px on
an item or location page. Without a photo it is `surface` with a `muted`
icon: `package` for an item, the location's icon for a location, with no
plus sign or caption. On an item's own page without a photo, the icon is
`camera`, since tapping it adds one. On a location's page it is a button named "Change
photo and icon"; on an item's page without a photo (and not deleted) it is a
button named "Add photo" that opens the camera to add one, and with a photo a
button named "View photo" that opens the photo view — each with the
hover fill and focus ring of any button.

**Item row.** Thumbnail, then the name over a line holding the path and any
status badge, then the quantity stepper if shown; for someone who may
not change it, a quantity above one reads "×3" in `muted` `text-small`
where the stepper would be. The whole row opens the
item; no chevron. Inside a location's own contents the path is left out,
and a Move icon button ends the row, so moving takes two taps: Move, then
the destination. Search results end in Move too, with the path kept. Under 48em a row with both puts the stepper on its own
line under the name.
In a panel, at least `row-min` high, and a path does not make it taller. Hovering the row
fills it with `hover`; hovering Move, the stepper or the select box fills only that control, so the
two targets never read as one. Move is a quiet icon button in `muted`,
`ink` on hover, `space-sm` in from the panel's inner edge. In a list that
allows bulk edit, every row's thumbnail carries its select box, so the row
keeps its layout. With a mouse from 62em the box is drawn only while the
row is hovered, holds focus or is selected, or while anything in the list
is selected; it never takes a column of its own. Names wrap;
nothing is cut with an ellipsis. Matched search text is marked with
`highlight`. No swipe gestures. An item added by photo and not named yet
reads "Unnamed" in `muted`, here and as its page's title, which is edited in
place like any name; it is a fact, not a prompt.

**Attachment row.** A 48px thumbnail (the photo itself, or in `muted`
`photo` for an image file, `file-type-pdf` for a PDF and `world` for a web
link), then the name over a `muted` `text-small` line with a file's size or
a named link's site, then a `touch-min` "Remove" icon button (`x`). A photo
without a filename reads "Photo", a link without a name its address. The
whole row opens a photo in the photo view, and a file or link in a new tab. In a panel, at
least `row-min` high.

**Location row.** Expand toggle (only with something inside), type icon, name, code
chip, count of every item inside in `muted` at the right.
`touch-min` high. In a tree (a list where a row can expand, as on `/`) every
row keeps the toggle's room, each level indents `space-xl`, and at the top
level the toggle's glyph sits at the gutter. In a flat list (a location's
"Locations" section, search results, the move sheet) there is no toggle and
the type icon sits at the gutter. The list says which it is. In a tree,
everything left of the type icon, the indent included, is the fold area: it
expands or collapses in place. The icon and everything right of it opens the
location, and on a row with nothing to fold so does the fold area, so the whole
row opens it. Each part fills on its own, the row's full height. The lit
(`highlight`) row keeps that one fill on hover. No summary in the
tree. On `/search` the matched parts of its name are marked with
`highlight`, as in an item row.

**Tree item row** (`TreeItemRow`). On `/` and in the location pane, an open
location lists the items kept directly in it after the locations inside it,
one level deeper. The row is a location row's shape: the fold area with nothing to fold,
the item's photo at 20px with `radius-sm` (or, with none, a `point-filled` dot in
`muted`, since `package` would pass for a bin), the
name, and the quantity as "×3" in `muted` at the right when it is more than
one. The whole row opens the item, the fold area included. A location with items
but no locations inside can be expanded, to show them.

In a location's "Locations" section, and on `/` while every branch is
closed (so the rows are just the sites), each row ends in a drag handle:
a `grip-vertical` icon button, `touch-min`, in `muted`, named "Reorder
{name}", pulled into the row's padding as the add button is. Dragging it
moves the row among its siblings; the dragged row is drawn on `surface`
above the others. With the keyboard, Space picks the row up, the arrow
keys move it, Space drops it and Escape puts it back, each step announced.
Dropping updates the list at once and says "Moved {name}" with Undo; a
refusal puts the order back.

**History row.** One change to the thing, in a Record page's History
section. A line saying what happened in `text-body` ("Added", "Quantity
changed from 3 to 4"), and under it one `text-small`, `muted` line: when, in
words ("3 weeks ago"), then who ("You" for this account, another
account's username, "Claude" for MCP, "Someone" for a change from before
accounts). In a panel, at least `row-min` high, and its text
wraps. Not tappable: no icon, no badge, no chevron.

**View row** (`ViewRow`). A view or saved search on `/views`: a 20px
`muted` icon, the name in `text-body`, and its count in
`muted` `text-small` at the right. A view with nothing in it has its name
in `muted` too. `touch-min` high, in a panel; the whole row opens it.

**Name row** (`NameRow`). A category or tag in a sheet: its name in
`text-body`, and how many items have it in `muted` `text-small` at the
right. `touch-min` high, hairline below; the whole row picks it.

**Icon grid** (`IconGrid`). Icons to pick from, in a sheet: `touch-min`
square buttons, `space-xs` apart, wrapping to fill the column from the
gutter, each a 24px `ink` icon with no word under it, named by its words
("tools-kitchen-2" is "Tools kitchen 2"). The chosen one has a `highlight`
fill and is pressed. It shows at most 60; when more match, a `muted`
`text-small` line under it says "60 of {n} shown. Keep typing to narrow."

**Chosen value** (`ChosenValue`). A value row's value that is picked in a
sheet rather than typed: it reads as editable text does at rest, with the
same invitation when empty, and tapping it opens the sheet.

**Setting row** (`SettingRow`). An action or a short value in Settings, on
one line: the name in `text-body-strong`, an optional `text-small` `muted`
detail beside it after a `·` when it fits and under it when it does not,
and one control at the panel's inner edge: a default button, a chosen
value, or plain `text-small` `muted` text. `touch-min` high. Its button is
drawn 32px high and at least 104px wide, its label in `text-small` at 650,
so a column of them reads as one; its tap area grows to `touch-min`.
`space-md` between the text and the control, in a panel. A
long name wraps; the control never moves off screen. A long typed value,
such as the print address, is a value row instead.

**Value row.** A name and its value, for the Record and Settings templates.
The name in `text-small` `muted` above the value, `space-xs` apart, with
`space-sm` above and below; the value in `ink` as editable text or one
control. The name is never heavier than its value. An editable text value
takes its line height; a button or switch keeps `touch-min`. In a panel. In
an item's Details, a long list of short values, the name sits beside the
value instead: a 7.5rem column, `space-md` from the value, on the value's
first line, and an empty value's invitation in `text-small`.

**List section.** A `text-heading` noun ("Items"), its count in
`text-small`, and at most one quiet action, over its rows in a panel
`space-sm` below. The action leads with a 20px icon for its verb: `plus`
to add, `paperclip` to attach, `database-export` to back up, `arrow-right`
to open. The action's text ends at the panel's inner edge, where
the rows' controls end. It is drawn 32px high, so its hover fill clears the
panel, and its tap area grows to `touch-min`. No rule. `space-xl` above. An empty
section is left out, unless it is the page's main list or its action is
the only way to add to it: then its panel holds one row, the action as a
quiet button with `plus` ("Add MCP credential") that is the whole row, so
its hover fills the row; and the header has no action. "Add detail" ends
its panel the same way. The one list of a List page, and of `/`, has no header: the page
title names it, and its panel sits `space-lg` below what is above it.

**Panel** (drawn by `ListSection`). The rows of one section, together: `surface`, a
hairline border, `radius-md`, no shadow, its outer edges at the gutter.
Rows inside keep `space-md` from its edges and have a hairline between
them, none after the last. A row's hover, `highlight` and focus ring stay
inside the panel: the fill follows its corners and the ring is drawn
inset. A panel never holds another, and sheets, menus, the location pane
and print pages hold bare rows instead. A panel is not tappable; its rows
are.

The Locations section's action is "Add location". On `/`, and on a location
with no locations inside it, there is no Locations section to hold it, so
"Add location" is a default button in the page header instead. Either way
it opens a sheet with one field, the name. The new location's type follows from its parent: a site at
the top, a room inside a site, a bin anywhere else. Its page changes it.

**Add bar.** The quick-add field, and the only field with an `accent`
underline. At the top of a location's contents and in the add sheet, nowhere
else. It states the destination: "to" and the code chip or name, or "to
Inbox"; tapping that changes it. Its destination and camera controls follow
the `bar-height` rule (drawn 40px high with a `touch-min` tap area) above
the 4px `accent` bottom border so hover and focus states never overlap it;
when its text field is focused, the bar uses a flush `focus` border and 1px
inset ring instead of an offset outline so no gap or corner seam opens
between the frame and the `accent` underline. Enter adds, clears and keeps
focus, and the default Add button beside "Add several" does the same. A
camera button adds by photo; "Add several" swaps in the multi-line field.
The destination, the camera and "Add several" are each present only where
the page supports them; without "Add several" the row under the bar holds
Add alone. A
likely duplicate appears as a `DuplicateSuggestion` row beneath (`text-small`
notice with quiet "Add to existing" at the right gutter) and never
blocks Enter.

The row `space-sm` under the bar holds "Add several" (or "Add one" while
adding several) before the default Add button at the right edge and is
`touch-min` high. From 62em there is no row under the bar: "Add several"
and Add sit inside it, after the camera, Add last, drawn 40px high like
the bar's other controls. In the Add sheet's dialog, which is narrower than
the page, they keep the row under the bar at every width.

Pasting more than one line into the one-name field switches to "Add
several" with the pasted lines in it. A likely duplicate is an item already
in the destination with the typed name, ignoring case.

The add sheet, opened by Add in the navigation, holds the add bar alone. Its
destination starts as the location whose page is showing, or the inbox.
Tapping the destination swaps the bar for "Add to", the tree of every
location with a quiet "Inbox" action; tapping a row or "Inbox" picks it and
brings the bar back.

**Page header.** In order, leaving out any line with nothing in it: the
parent path; the title and large code chip; the summary, edited in place;
the counts; at most two buttons and a More icon button. No
eyebrow above the title. The first is default; the second is default when
it undoes a state the thing is in (Mark found, Mark returned, Back in
place) and quiet when it only anticipates one (Mark missing). It scrolls with the page. The lines before the
buttons are one group, `space-xs` apart; the buttons sit `space-lg` below.
It sets the document title. On a location's page the large code chip is a
button named "Label {code}" that opens the label sheet, with a `touch-min`
tap area.

With a thumbnail (an item's or location's page), the thumbnail is at the
left and the path, title, status badge and (on a live item) quantity
stepper sit `space-md` to its right, top-aligned, at every width, with
`space-sm` above the stepper so tappable controls stay separated. On an
item's page the path comes under the title instead of above it, since
where the item is is what the page answers. The
buttons and More run the column's full width, `space-lg` under the taller
of the two. From 62em the buttons and More sit at the right of the header
instead, top-aligned with it, so the page starts one row sooner.

**Page lead.** The top of a page: the page header, then the controls that
belong to the whole page (add bar, "Here / Everything inside", filter
chips), each `space-lg` from the next, with no rule between them: the add
bar's white and its `accent` underline already set it apart.
It gives its controls the gutter.
The filter chip row is the exception: it runs edge to edge so it can scroll
sideways, with the gutter inside the scroller. A page with no such controls
uses the page header alone.

**Selection bar.** Floats over the foot of the content column while rows
are selected, at every width
([decision 0024](../decisions/0024-floating-selection-bar.md)): `space-sm`
above the bottom bar on a phone, which stays, and `space-lg` above the
screen's edge from 62em, inside the column's gutter and never over the
location pane. It is drawn like a toast: `inverse`, `on-inverse` text,
`radius-md` and `shadow-overlay`. It holds the count ("3 selected"), up to
three verb buttons with no fill or border in `on-inverse`, a 14%
`on-inverse` tint on hover, and Close, which ends the selection. Under
48em the verbs drop their icons, so the bar stays on one line. The page
gains bottom padding so its last row can scroll clear of it.

Bulk edit selects items on a location's page (Here and Everything inside),
`/search`, views and saved searches, and `/inbox`; locations listed there
have no box. Ticking any row starts the selection; it ends on Close, once an
edit is stored, or on going to another list. The bar's verbs are Move, which
opens the move sheet titled "Move {n} items to"; Tag, which opens "Add tag";
and a More icon button whose menu holds "Change category…", opening the
category sheet with "No category" offered, and "Lend to…" (`user-share`),
opening the Lent to sheet; then Mark in use, Back in place, Sold, Given
away and Thrown away; then, below a rule, Delete (`trash`, `danger`). Each
is one change with Undo: "Moved {n} items to {place}", "Tagged {n} items
{tag}", "Changed the category of {n} items to {category}" or "Removed the
category from {n} items", "Lent {n} items to {name}", "Marked {n} items
{status}" or "{n} items back in place", and "Deleted {n} items". {n} counts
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
