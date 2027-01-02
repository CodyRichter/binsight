# Components

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

What each component is for, when to use it, and the rules its code can't
show. Its exact words, sizes and icons are in the code; they are not
repeated here.

## Mantine, themed

Used as themed, with no wrapper.

**Button** (`Button`). One size, with no border.

| Kind    | Looks like | Use for |
| ------- | ---------- | ------- |
| Accent  | `accent` fill | Add in the bars. Nowhere else. |
| Strong  | `inverse` fill | The page's main action, or the one that finishes a form. At most one in sight, not counting Add. |
| Default | `fill` | Every other action on the page's subject. |
| Quiet   | `ink` text, no fill until hovered | An action on one part of a page, Cancel, Scan in the top bar, "Add detail". |
| Risky   | `danger` text on `fill` | Something that can't be undone, in Settings. It asks in a dialog first. |
| Danger  | `danger` fill | The confirming button in a dialog. Nowhere else. |

The weight follows how often the action is wanted. A quiet button that adds
starts with `plus`; otherwise an icon is optional. No button is underlined
but a toast's action. No blocking spinner for add, move or quantity. Prefer
an enabled button that explains a refusal in a toast over a disabled one.

**Icon button** (`IconButton`, built on `ActionIcon`). Only for the icons
tokens.md lets stand alone, each with its hover label. Quiet, but for More
beside default buttons, which is default like them, and the one over a photo,
which is `surface` to read on any photo.

**Menu** (`Menu`). Holds what did not make the header's buttons. Verb-first
rows with an icon, grouped by kind with rules between. "No longer own it…" is
the one row with no verb
([decision 0029](../decisions/0029-out-take-and-put-back.md)). A destructive row is
`danger`, last, below a rule. No nesting, no toggles, eight rows at most.

**Text field** (`TextInput`, `Textarea`). Its name sits above it, one to
three words. A placeholder is an example or "Optional", or names a field
whose place already says what it is for ("Add item"). Nothing is marked
required. The line under a field exists only for an error.

**Checkbox** (`Checkbox`). For bulk selection, over the corner of a row's
thumbnail or a tile's photo, named "Select {name}". On a label sheet it sits
under the label with the location's name, to keep off the QR code.

**Segmented control** (`SegmentedControl`). Two or three choices of one
thing: "Here" and "Everything inside", or an account's role, which has one
line under it saying what the picked role may do. It never navigates.

**Filter chip** (`Chip`). Unpressed, it opens a sheet to pick a value.
Pressed, it shows the value, and tapping it clears it.

**Type choice** (`TypeChoice`, built on `Chip`). A new location's type, one
chip pressed. It follows the name being typed until one is picked. Which AI
Agent is being added is picked the same way, and there the name follows the
chip until one is typed.

**Tag** (`TagList`). Never colored. Tapping one searches
for it; when editable, its remove button sits beside it, not inside.

**Toast** (`Notifications`). One at a time. Every reversible action shows one
with Undo for 6 seconds; this replaces "Are you sure?". A refusal puts the
screen back, says what is now true, offers Retry, and stays until dismissed.
No titles, ticks or stacking. A place is named by its name, and
{n} counts only what changed.

**Dialog** (`ConfirmDialog`, built on `Modal`). Only for what cannot be
undone: deleting an account, revoking an MCP credential. The title is the
question and names the thing. Two verb buttons, the safe one first and
focused: "Keep it", "Revoke".

## Binsight components

They live in `frontend/src/components/`, built from Mantine parts.

### Text and values

**Editable text** (`EditableText`). A value is edited where it is shown. It
is plain text at rest and a focused field on tap, and nothing on the page
moves between the two. Enter or leaving saves, Escape cancels. No Save
button. An empty optional value shows as a `muted` invitation ("Add a
summary") only on the thing's own page. For someone who may not change it,
it is plain text with no hover and no tap, and an empty value shows nothing.

**Date field** (`DateField`, built on Mantine `DateInput`). A date can be
typed and saved like any text, or picked, which saves at once. It reads in
the owner's own date style, and the week starts on their locale's first day.

**Password field** (`PasswordField`). A new password is typed once, with
"Show". The first admin's is typed twice, since nobody else could set it
again.

**Path.** Never truncated; it wraps. The last segment stands out, since it
answers "where is it?". In a row the path is plain text, since the whole row
opens the item.

**Location code** (`LocationCode`). The code exactly as printed on the
label. Beside a location's name, never alone. On the location's own page it is
only on the label, under "Label", but a deleted one's is beside its name.

**Status** (`StatusBadge`). A word in its color, then since when in `muted`.
In place shows nothing, and nothing is marked "New" or "Incomplete".

| Status | Color | Words |
| ------ | ----- | ----- |
| Out | `out` | Out, or Lent to {name} |
| Missing | `danger` | Missing |
| Sold, given away, thrown away | `muted` | Sold / Given away / Thrown away |

**Quantity stepper** (`QuantityStepper`). In a row or tile it shows only when
the quantity is above one. A burst of taps is one change, one history entry,
one Undo. Tapping the number types an exact value. Minus stops at 1. No
"low" coloring. For someone who may not change it, a quantity above one
reads "×3".

**Facts** (`Facts`, holding `Fact`). Short named values, two to a line; a
long value takes the line. The name is never heavier than its value. In a
location's narrow column they are rows instead, one to a line with its name
at the left, and a web address reads as its site.

**Ability list** (`AbilityList`). What an AI Agent can and can't do, one to a
line, with a check or a cross.

**Value row** (`ValueRow`). A name and its value in a list of them, such as
an import's problems.

**History lines** (`HistoryLines`). What happened to an item, each change on
one line: a small mark for who made it, what it was, when in words and who.
The latest shows, and under it how the item was added. With others between,
the latest is a button that shows them, newest first. Who is "You" for this
account, another account's username, "AI Agent" for MCP, or "Someone" for a
change from before accounts. A change by MCP names whose AI Agent it was: "You
(AI Agent)", "Alex (AI Agent)", with that person's mark. Where nobody is known
the mark is an icon.

### Photos

**Thumbnail** (`Thumbnail`). The picture in a row; without a photo, an
item's or the location's icon. Every photo is read at the size it is shown,
and only as it nears the screen
([decision 0031](../decisions/0031-photo-sizes-and-previews.md)). Until then its preview
shows in its place, softened, and the photo fades in over it; one the browser
already has shows at once
([decision 0031](../decisions/0031-photo-sizes-and-previews.md)).

A photo on its own is shown whole, on `fill` where its shape leaves room
([decision 0032](../decisions/0032-one-surface-and-photos-lead.md)). Only a tile's
two or three photos and the tree's 20px ones are cropped to fill.

**Small photo** (`SmallPhoto`). A photo as a 72px square button. A location's
sits across from its name, where its two areas do not fit side by side, and
opens the photo menu. An item's several sit under the large one, the one shown
large outlined.

**Large photo** (`LargePhoto`). What an item's page is about, or a location,
above its details, in the photo's own shape but never taller than 3:4 or than
fits under the header. A `dots-vertical` button in its upper right corner
opens the photo menu, and so does tapping anywhere on it. On an item
with none, "Add photo" (`AddPhotoButton`) opens the camera, and someone who may
not add one sees nothing there.

**Photo menu** (`PhotoMenu`, built on `Menu`). Replace photo, which offers the
phone's photos as well as its camera; Use as main photo, on an item's others;
Open full size, in a new tab; Download photo; and Remove photo. Someone who may
not change it gets the two that only look.

**Attached** (`Attached`, arranged by `AttachedList`). An item's files and web
links, after its small photos, under its large photo or, for a location's own
item, under its details. Each opens in a new tab. A link without a name reads its address.

**Photo tile** (`PhotoTile`, arranged by `TileGrid`). A location or an item
as its photos: up to three for a location, one for an item, and with none
its icon. It is square, or 3:2 on the home page. The whole tile opens the thing. An item that is out keeps its
place in the grid with its photo faded. One icon button sits over the
photo's corner, Take out or Put back.

An unnamed item in Needs details has a **name field** (`NameField`) in place of
its name, and only its photo opens it. Enter goes on to the next field, leaving
one saves what was typed, and Escape clears it. The tile goes at once.

For bulk edit a tile's checkbox shows while the tile is pointed at or holds
focus; on a touch screen "Select" starts picking. While picking, a tap
anywhere on a tile picks it, and the corner button goes.

**Add row** (`AddRow`). Above the tiles on a location's page, for someone who
may change it: a field that adds items by name, with the camera at its end,
then "Add location" where the page has it. Enter adds, clears and keeps
focus. A photo takes the name typed; with none, it stands in for the plus
while the field asks for its name, with "Skip" to leave it without one; on a
phone "Add location" is hidden meanwhile. Pasting more than one line opens a
field with one name to a line. That and a likely duplicate lie over the
tiles, so nothing moves while typing
([decision 0040](../decisions/0040-a-location-is-two-areas.md)). Escape
closes either, and so does a tap elsewhere, except on a pasted list, which it
would lose.

**Mark** (`Mark`). Stands for a person, by their photo or their first letter,
or for a credential or a device, by an icon. Portrait leads a page; large leads
a form; small stands in a history line.

**Photo picker** (`PhotoPicker`). In a form, a person's mark, with adding,
replacing and removing their photo beside it.

### Rows

Names wrap; nothing is cut with an ellipsis. No swipe gestures. Where a
search matched part of a name, that part is bold.

**Item row.** The whole row opens the item; no chevron. Inside a location's
own contents the path is left out; an item with no home reads "No location".
The row ends in one icon button: Take out, or Put back when the item is out or
missing. In a list of things to do it is a word that settles the row instead
([layout.md](layout.md#page-templates)). An archived item has neither, and nor
does a row in a sheet. Hovering Take out, the stepper or
the select box fills only that control, so the two targets never read as
one. The select box sits over the thumbnail and never takes a column of its
own; with a mouse it shows while the row is hovered, holds focus or is
selected, or while anything in the list is. A list can say why it has the item:
across from the name from 48em, and under the path below that. Two buttons go
under the name where they do not fit across from it, and there what the list
says is always under the name. An item added by photo and not
named yet reads "Unnamed" in `muted`; it is a fact, not a prompt. Its own page
invites "Add a name".

**Location row.** Shows a count of every item inside. In a tree, the
chevron folds the branch in place, with a target of one size at every depth,
and the rest of the row, the indent included, opens the location. The whole
row fills as one. No summary in the tree.

**Tree item row** (`TreeItemRow`). In the location pane, an open location
lists the items kept directly in it, after the locations inside it. A
location with items but no locations inside can be expanded, to show them.

**Pane header** (`PaneHeader`). What the rows under it in a pane are: Locations,
Views, Categories, or the two halves of Settings. Locations has Reorder for whoever may change the home while there is anything to put in order. Reorder is
one icon in line with the counts, and turns into Done in the same place.

While reordering, the pane lists locations alone, with a handle in place of
the count on each that can move. A row is dragged from anywhere on it, or
moved with Alt and Up or Down while it has focus, which it keeps; it opens
nothing. A location moves among its siblings, and never out of them, and an
open one closes while it is dragged. Each move is saved at once, with Undo,
and a refusal puts the order back. Done or Escape ends it. At any other time
no row can be dragged.

**Hover label** (`HoverLabel`). The name of an icon that stands alone, or what
a bare number counts, by it while it is pointed at or holds keyboard focus: above
it, or beside it in the navigation and the location pane. Where what it acts on
is in sight the label is the verb alone: "Take out". Once one icon in the
navigation is named, the next is at once. None shows on a touch screen, over an
open menu, or for a stepper's minus and plus, which sit beside their number.

**View row** (`ViewRow`). A view or a category in the Views pane, or a page in
the Settings pane, the height of the location pane's rows. It ends in a count,
or in how it is now. A view with nothing in it has its name in `muted`. Needs
details has the count badge while it lists anything.

**Count badge** (`CountBadge`). How many items need details, in a red circle:
over the Views icon and in the Views pane, and nowhere else. It shows at most
"99+", and nothing at 0. Its words are read after Views, "3 need details", and
are in the hover label of the collapsed icon.

**Name row** (`NameRow`). A category, tag or location to pick; the whole row
picks it. Under a search field (`NamePicker`) Up and Down mark a row, filled as
when it is pointed at, and Enter picks it.

**Icon grid** (`IconGrid`). Icons to pick from, each named by its words. It
shows at most 60, and says so when more match.

**Out strip** (`OutStrip`, holding `OutRow`). The home page's reminder of
what is out, each with since when and from where. "Put back" makes the row
go at once.

**List section** (`ListSection`). Rows on a page under a noun and its count.
A row's text starts at the gutter and its fill reaches past it. A view's rows
stand in two columns where they fit, read across. An empty
section is left out, except on a print page or where something can be added
to it, with the button for that under its rows. The one list of a List page
has no header, since the page title names it. In a sheet, the location pane
and on a print page the rows are bare and keep the place's own edges.

### Asking and adding

**Action popover** (`ActionPopover`). What a button asks before it acts, in a
panel under that button, the same at every width: one short question. It
takes focus, and Escape, Cancel, the button again or a tap elsewhere closes it
and gives focus back. Anything longer is a sheet.

**Sheet** (`Sheet`: a Mantine `Drawer` from the bottom, a `Modal` from `md`
up). One title, one choice. Picking a row acts and closes it. A sheet never
opens another sheet and never holds more than one field. The exceptions are
the sheets about who has access, in Settings: each holds one short form, or
what can be done to one account or AI Agent
([decision 0022](../decisions/0022-accounts-and-roles.md)).

Category, Add tag, Lend to, No longer own it, Move and Web link are each one
short question (`Question`): in an action popover on an item's or a location's
page, and in a sheet from the selection bar, where several items are changed.
A sheet always shows its title; a popover does only when it opens from a menu,
whose row is gone by then.

- **Category** and **Add tag** search what is in use and make what is not.
  Recently picked categories come first.
- **Move** finds a location by name, by code typed loosely, or by scanning in
  the same panel. Recently used locations come first, then tree order. It
  leaves out where the thing already is and, for a location, everything
  inside it. What is typed marks the first match, so Enter goes there. On a touch screen the keyboard waits for a tap on the field, so
  it does not cover the rows. A scanned label that cannot be the destination
  says why, and scanning carries on. Every location but a site can move.
- **Merge into** picks an item or location and merges at once, with Undo and
  no dialog.
- **Photo and icon** makes one pick each time it opens: the photo, an icon or
  the type. "Type's icon" clears a chosen icon. A site has no types to pick,
  as it cannot change.

**Label.** Opens under its button: the label image as it prints, then one
button to a line, each as wide as the label. "Print to label printer" is
first and strong for someone who can edit, once a label printer is set up;
otherwise "Print on paper", which opens the label sheet, is. "Download image"
is last. While it prints, further taps do nothing. Once printed the panel
closes; a refusal keeps it open, with a toast that says why.

**Label sheet** (`LabelSheet`, holding `LabelTile`s). Labels to pick from,
two across on a phone and three from 48em. A tap anywhere on one picks it or
leaves it out, and one left out is faded. On paper only the picked ones
print, two across and five down at 3x2 inches, with one dashed line between
neighbors to cut along. The same layout fits Letter and A4, so nothing asks
for a paper size.

The label image is black on the stock with only small fills, because thermal
printers fade wide solid areas. The name shrinks and wraps to three lines at
most, then ends in "…". It is drawn in
`backend/app/features/labels/label_image.py`.

**Scanner** (`CameraView`). A square of video and one line under it: what to
do, or what the last code led to. When the camera is refused or there is
none, the line says to allow it in the browser's settings. Only a label
address counts as a code.

**Add bar** (`AddBar`). The quick-add field in the add sheet. It always
states its destination, which starts as the location whose page is showing,
or "No location"; tapping that swaps the bar for the tree to pick another, open
at that location and with it marked. Enter
adds, clears and keeps focus. Pasting more than one line switches to "Add
several".

In the add row and the add bar, a likely duplicate appears under the field
(`DuplicateSuggestion`) and never blocks Enter.

**In-place form** (`InPlaceForm`). A few fields opened under the button that
asks for them. Its first field is focused, and closing it gives focus back
to the button.

**Shown once** (`ShownOnce`). A value that can't be read again, such as a
password link: a read-only field holding what the owner will paste, with "Copy", left out where the browser has no
clipboard, and the one line saying it is not shown again. A link also has
"Share" where the browser can.
Copy's label becomes "Copied" for two seconds: the one narration allowed, since a copy
changes nothing on screen.

**Copy value** (`CopyValue`). One of several values to paste elsewhere, under
its name, with its own Copy, which does the same: a new AI Agent's address
and secret. A command or a part of a file is in the code face on a `fill`,
across the whole width, with its lines kept.

**Fold** (`Fold`). What fewer people need, under its name until it is opened:
the address and secret of an AI Agent that has a command.

### Page parts

**Page header** (`PageHeader`). The name, the first thing on every page,
with its status and counts on its line. Under it, one row of controls that
act on the thing named: the strong button first, then the default ones, then
More. A location's has where it is on a line between the two, and its buttons
share the width evenly beside More. No eyebrow, no code, no summary:
what is known of a thing is further down the page. It sets the document
title.

**Contents areas** (`ContentsAreas`, `AreaTabs`). A location's page: what it
is, and what is inside it. Side by side from 800px of page, which the
location pane's width changes too, and otherwise by tabs. The tabs are for
this page only.

**Page lead** (`PageLead`). The top of a List page: the page header, the chips,
then what acts on everything listed.

**View chips** (`ViewChips`). A pane's pages where there is no room for it, the
one showing scrolled into view. An admin's pages of Settings keep the pane's
order, with counts only for People and AI Agents. The views each have a count,
and a last chip picks a category. Those with something in them come first. A view emptied while it shows keeps its place.
Unlike a filter chip a view's is a link, and going from one to another adds
nothing to Back.

**Section** (`Section`). A named part of a page that holds something other
than rows, with its count and any controls for the whole section beside the
name. A title that names a place opens its page.

**Tile section** (`TileSection`). A section of tiles on a List page, in line with
its list sections.

**Button row** (`ButtonRow`). Buttons side by side under what they act on.
Slim ones are for one part of a page.

**Lives in** (`LivesIn`, `LivesInLine`). Where the page's subject is kept. On
an item's page it is a thing of its own, with the place's picture, so it
never reads as part of the item. The place's name is under the path to it,
which starts at the room, or at the site when there is no room. "Lived in"
once the item is archived. On a location's page it is the same path as one
line under the name, with no words before it and each place a link. A room and
a site have none.

**Person lead** (`PersonLead`). Who an account page is about: their photo,
large, and a field row for each thing known of them, beside it from `md` and
under it on a phone.

**Person photo** (`PersonPhoto`). A person's mark at its largest, with "Change
photo" or "Add photo" under it. On a phone it is larger still and is the button
itself, with a pencil or a camera on its corner to say so.

**Field row** (`FieldRow`). One thing known of a person, under a name that says
what it is, with nothing explaining it. From `md` a word at the row's end
changes it in the row: a value as editable text, with Edit turned into Done, a
password by an in-place form. On a phone the whole row opens a sheet, which the
keyboard can't cover. One that can't be changed has no button or chevron.
Without a value it reads "Not set".

**Page foot** (`PageFoot`). The one button a page ends on: signing out, on a
phone.

**Mark row** (`MarkRow`). A person, AI Agent, device, backup or other thing in
Settings: its mark, its name and a detail, in a list section and as tall as an
item row. How it is now is at the row's end, as an item's reason is, and after
the detail on a phone. An account's role is at the end at every width. An
account's or an AI Agent's row opens a sheet of what can be done to it. Any
other row opens nothing, and has its one button at the end.

**Person chip** (`PersonChip`). Keeps a list to one person's: their mark, their
name and how many are theirs, after a chip for everyone. Left out when only
one person has any.

**Day grid** (`DayGrid`). The last two weeks. A day that holds something is a
button; a day that holds nothing is plain and can't be picked.

**Selection bar.** Floats over the foot of the page while rows are selected
or being picked, at every width, and never over the pane
([decision 0023](../decisions/0023-the-frame.md)). It holds the
count, up to three verbs, and Close. The page gains bottom padding so its
last row can scroll clear of it.

Bulk edit selects items on a location's page, `/search` and views;
locations listed there have no box. Ticking any row starts the selection; it
ends on Close or Escape, once an edit is stored, or on going to another list. The
verbs are Take out, or Put back when nothing selected is in its place; Move; and
More, for every other status, tag, category and Delete. Each is one change
with Undo. A move or a delete takes the rows out of the list at once.

**Task frame.** Close and the task's name, the work area, and one primary
button pinned to the bottom. No navigation and no top bar.

**Gate frame.** Binsight, the page's fields and its one primary button. No
navigation and no top bar.

**Empty state.** A statement of fact and at most one button (a new home's
rooms are the exception), left-aligned:
"Nothing matches "multimeter"", "This bin is empty". A second sentence only
when it adds a fact. No illustration or large icon. Loading is not an empty
state. Standing alone without a page header, the statement is the page's
`h1`.

**Loading shapes** (`LoadingShapes`). A page's own layout in plain `fill`,
where its name, photo and lines will be, while there is nothing to show yet.
No words, icons or shine; a screen reader hears "Loading". They come after
150ms, so a quick answer never shows them.

**Behind line** (`BehindLine`). "Can't reach Binsight. Showing what was last
loaded.", in `text-small` and `muted` with an icon, above a page's content.
It shows while anything on screen got no answer, and leaves by itself.

**Unreachable screen** (`Unreachable`). Covers everything when a page has
nothing to show because Binsight does not answer, since nothing under it
would work. One column, centered in the window: the bin mark, the statement
in `text-title`, one sentence, then "Try again" with five dots beside it. A
dot fills each second. At the fifth the bin's lid lifts while Binsight is
asked; with no answer it drops, and the dots empty and start over. "Try
again", and coming back to the screen, go straight to the asking. It can't be
closed. The page the browser keeps looks and behaves the same.

**Page state** (`PageState`) **and error boundaries** (`ErrorBoundary`, `RouteError`).
`PageState` wraps a page's main body and shows the states in
[layout.md](layout.md#states-every-page-in-the-frame-handles). The frames
wrap their content in an `ErrorBoundary`, so the navigation and bars stay
when a page throws or a route misses.
