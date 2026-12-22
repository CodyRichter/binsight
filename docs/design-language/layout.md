# Layout

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

## The frame

Four widths. Design the narrow one first.

| Region          | Under 48em | 48em to 62em | 62em to 75em | 75em and up |
| --------------- | ---------- | ------------ | ------------ | ----------- |
| Navigation      | Bottom bar | Bottom bar | Side navigation, full height | The same |
| Location pane   | None | None | None | On the home page and location and item pages, `pane-width` until dragged, full height, between the navigation and the page |
| Page            | Full width, `gutter` at each side | Full width, `gutter-wide` | The width beside the navigation, `gutter-wide` | The width beside the pane, `gutter-wide` |
| Top bar         | Back, search field, Scan | The same | Search field, then Scan and Add at the right | The same, over the page only |
| Add             | Center of the bottom bar, opens the add sheet | The same | Button in the top bar, opens the same content as a modal | The same |
| Toast           | Above the bottom bar, centered | The same | At the foot of the page, centered | The same |
| Selection bar   | Floating above the bottom bar | The same | Floating at the foot of the page, centered | The same |

- The page is `surface` from the navigation or the pane to the window's
  right edge, and everything on it starts at the gutter. Nothing is centered
  and there is no widest page; each thing on it stops where it stops being
  easy to read: rows at `list-max`, a record's two columns at 1400px, the
  search field at 480px.
- A row's or a link's hover fill may reach past the gutter so its words line
  up with everything else.
- The side navigation keeps its own text edge, 20px: an 8px inset plus 12px
  inside each entry.
- Only one navigation is in the page at a time. The other is not rendered,
  not hidden.
- Nothing animates when the arrangement changes.
- The viewport declares `viewport-fit=cover`, and the bars pad for safe
  areas: the top bar adds the top inset, the bottom bar is `nav-height`
  plus the bottom inset, and the toast sits above both.
- The top bar holds only those things. A page's own actions live in its
  page header.
- No title bar, footer, floating action button or right-hand panel. Bars
  have no edge, shadow or blur: the top bar is the page's `surface`, the
  bottom bar and the navigation are `ground`. The
  selection bar is the one exception: it floats, like a toast, only while
  rows are selected.
- A wide screen shows the same content with more room. Its only additions
  are the location pane and the Record template's two columns; it gets no
  cards or features of its own
  ([decision 0023](../decisions/0023-desktop-panes-and-mouse-density.md)).
- Components own the gutter and the space between them. Full-width
  components (page header, list section and its rows, value rows, empty
  state) pad themselves; the page lead pads the controls it holds. A page
  file sets no gap, padding or margin.
- The first focusable thing is a skip link to the content. Each page sets
  the document title to its own title, then "Binsight". After navigating,
  scroll goes to the top, or back to where it was on Back, and focus moves
  to the page title, once it shows if the page is still loading.
- A control's name includes the words it shows: an empty value reads
  "{label}: {invitation}", such as "Summary: Add a summary".
- Every page, sheet and menu passes WCAG 2.1 AA in light and dark, as the
  accessibility end-to-end test checks with axe.

**Installed.** Added to the home screen, Binsight opens standalone with
the `surface` color behind its status bar and splash. Its icon is the bin
mark; the maskable one keeps the mark inside the safe zone on `ground`.
Long-pressing the icon offers Scan (`/scan`), Add (`/?add`, which opens the
Add sheet over the location tree; closing it drops `?add`) and Search
(`/search`).

**Top bar.** On a phone: Back when shown, the search field, Scan when
available. On a wide screen: the search field, taking the room left in the
column, then Scan and Add when available.

- Back shows on every page except the four destinations (`/`, `/views`,
  `/inbox`, `/settings`). A destination's page says so to the frame; the
  frame does not guess from the address. It goes to the previous page in the app. With no
  previous page, as when a scan opened it, it goes to the parent: a
  location's parent, an item's home location, a view's `/views`. Wide
  screens have no Back; the path does that job.
- Without Back, the search field starts at the gutter. With Back, the Back
  glyph is at the gutter.
- Typing in search opens `/search` and updates the results as you type. The
  field always shows the current query, and has a Close icon button to
  clear it when not empty. On `/search`, Back returns to where the search
  began.
- Controls in the bar are `touch-min` high and `space-sm` apart.

**Bottom bar.** Exactly five slots: Home, Views, Add, Inbox, Settings.
Someone who may not change the home has no Add; a visitor, not signed in,
sees three: Home, Views, and "Sign in" (`login`) in Inbox and Settings'
place.

- Add is its only `accent` item. The current destination is `ink`, its label
  in 650; pages below a destination keep their parent lit.
- Labels are `text-nav`. Inbox's count badge is `text-nav` in a 20px
  `inverse` box.
- While rows are selected, the selection bar floats above it, and a toast
  floats above both.

**Location pane** (`LocationPane`). From 75em, beside `/`, `/locations/{id}`,
`/l/{code}` and `/items/{id}`: every location as a tree on `ground`, from the
top of the window to its foot, scrolling apart from the page. Open locations
list their items after the locations inside them. The page's location is
`lit`, its name in 650, and marked as the current page; its branch opens and
its row scrolls into view. On an item's page the item is lit instead, and its
location opens too, so the items beside it are one tap away. On `/` nothing
is lit. Rows open their location or item and toggles expand in place;
branches opened stay open from page to page. No add button and no codes;
names are `text-tree`, each level indents `space-lg`, and a long name wraps.
The pane's right edge can be dragged, or moved with the left and right arrows
while it has focus, between `pane-width-min` and `pane-width-max`. Hovering
or dragging it draws it 4px wide in `control-border`; with focus, in `focus`.
A double-click or Home puts it back to `pane-width`. Each device remembers the
width. It follows the content in tab order, since the page comes first.

**Side navigation.** Top to bottom: the Binsight bin mark and "Binsight" in
`text-heading`, centered in
a `bar-height` band so it lines up with the top bar; primary links (`Home`,
and `Inbox` with its count when present); extensible grouped sections
separated by a gap (such as `Views`, with its header linking to
`/views` and underneath each view that lists something, with its count); then
`Settings`, pinned to the bottom while the entries above it scroll. A
visitor has no Inbox, and "Sign in" in Settings' place.

- An entry is `text-body` in `muted`, its icon too; the current one is
  `text-body-strong` in `ink`, with no fill or bar, which are for the
  location pane's lit row. Hovering an entry gives it the `hover`
  fill and `ink`. Collapsed, the current icon is the one in `ink`.
- It starts collapsed to `nav-width-rail`: only icons, each centered, its
  name and count shown on hover as the link's title and kept in the link's
  name. Section headers leave only their gap, but one that links to a
  page shows its icon (Views: `list-details`). The brand shows only its
  mark. The last entry, under Settings, is "Expand navigation", a
  `chevrons-right` glyph that points the way the navigation will open.
  Expanded, it reads "Collapse" beside `chevrons-left`, styled as an
  entry. Each device remembers the choice. A long name wraps; its icon and count stay on the first
  line.
- A section header is bold `text-small` in `muted` (sentence case, no
  all-caps or letter spacing) and `touch-min` high when it links to a page.
- Views is lit on `/views`. On `/views/{view}` only that view is lit. The
  Inbox is not repeated among the views.
- The Binsight bin mark (`BrandMark`) sits on a transparent ground with an
  `accent` lid and `label` sticker: an `ink` body in light mode, and a
  `control-border` body in dark mode, so the bin's shape shows against the
  dark ground.
- The favicon is the same bin with no tile, its `ink` body outlined in
  `label` so it reads on a dark tab bar; in light mode the outline is
  dropped. `favicon.png` draws the outlined bin for browsers that cannot
  show an SVG favicon.

## Page templates

Every page is one of eight templates. "Header" is the page header component.

**Browse** (`/`, `/views`)

`/` shows the home as photos, one site after another; the navigation item
stays "Home". Every name of a place opens that place's page.

1. Header: the first site's name, its count, and on the same line a slim "Add
   location", which adds to that site.
2. What is out, only while anything is: the out strip with the three items out
   longest. With more, a quiet "Show all {n} out" under it opens `/views/out`.
3. A section for each room that has locations in it: its name and count, over
   a tile for each of those locations with its code. What is kept in the room
   itself is behind one last tile, "In the room" ("In the shelf"), which opens
   the room's page.
4. The rooms with no locations in them, as tiles together with no heading,
   ending in "In the site" when it holds items itself.
5. Every other site: a rule, its name at `text-title` with its count and its
   own "Add location", then its rooms as above.
6. A quiet "Add site".

A new install shows the title "Home", "Add site" and "No locations". From
75em the location pane sits beside it with every site open and no row lit.

`/views` is a header ("Views")
and one list of view rows, every built-in view in this order with its
count: Out (`package-export`), Missing (`zoom-question`), Warranty expiring soon
(`shield-check`), Recently added
(`square-plus`), Recently moved (`arrows-move`), Possible duplicates (`copy`) and Archive (`archive`). `/l/{code}` opens
`/locations/{code}`, since a location's code is its identifier.

**Location** (`/l/{code}`, `/locations/{id}`)

1. Header: the name, "{n} out" (or "Out" once everything is), and the code;
   then Take or Put back on a bin or a box that holds something, Move ("Add
   location" on a site), Label (`qrcode`), and More. The name is edited in
   place, saying "Renamed to {name}" with Undo.
2. Lives in: the location it is in. Left out on a site.
3. Inside, with its count: "2 locations, 9 items", or "This bin is empty",
   using its type's word. Tiles: the add tile, then the locations in it in
   their own order, then its items. "Here / Everything inside" sits beside
   the title when a location in it holds items; Everything inside lists items
   alone, each saying where in this location it is, the nearest first. An item just added comes first, beside
   the add tile, until the page is left. On a touch screen a quiet "Select"
   starts bulk edit.
4. Its photo, or its own item's, and that item's other attachments. Left out
   with neither.
5. Details: the summary, then what is known of its own item, each part edited
   where it stands as on an item's page. "Add summary" when there is none.
   With no own item, "Track as an item", but on a room or a site only in
   More: the page then shows that item's details, saying "Tracked as an
   item" with Undo.

On a phone this is one column in this order, so where a label was scanned and
the add tile's field both show on a 375 by 667 screen. From 760px of page
there are two: Inside, and beside it a 320px column holding the photo, Lives
in and Details. The page is at most 1480px wide.

Take makes everything inside out, its own item with it, saying "Took {n}
items"; once nothing inside is in its place it reads Put back, which says
"Put back {n} items" and leaves out whatever a person has.

More holds, in groups split by rules: "Put everything back" while some things
are out and some are not, and "Add location" (not on a site); "Contents
sheet" and "Insurance list", which open the location's print pages; "Photo and
icon…" (`photo`), which opens the photo and icon sheet, then "Open item"
(`arrow-right`), or with no own item "Track as an item" (`armchair`) and "Use an
existing item…" (`list-search`), which opens a sheet of item search results to
pick one from; then "Merge into…" (`arrow-merge`) and "Delete location"
(`trash`, `danger`) last. A photo says "Added a photo to {place}" or "Removed
the photo", with Undo; the sheet's other choices say "Changed to {type}", "Icon
changed" or "Icon reset", with Undo. "Merge into…" opens the move sheet titled
"Merge into", then goes to the location picked, saying "Merged {name} into
{name}". "Delete location" deletes an empty location at once; one with items or
locations in it first opens the move sheet titled "Move contents to". Either
way it goes to the parent (`/` for a site), saying "Deleted {name}". Both offer
Undo and no dialog.

A deleted location's page, reached at `/locations/{id}` or from its label,
is its header, "Deleted {time ago}" in `muted` beside the name and the one
default button "Restore" (`arrow-back-up`), which says "Restored {name}" with
Undo; then "Lived in". Restoring brings it back empty, so the page becomes the
location's page with "This bin is empty".

**List** (`/search`, `/views/{view}`, `/inbox`)

1. Header: the title and the count. On `/search` the title is the query in
   quotes.
2. One row of filter chips, which scrolls sideways under 48em and wraps
   above it. Left out when the list has no filters.
3. One list of item rows (and location rows on `/search`), or the empty
   state. No section header: the page title already names the list.
   `/inbox` shows each item's path, and its empty state reads "Nothing is
   missing".
   `/search` lists items and locations in one list, best match first: item
   rows with their paths, and flat location rows. The matched parts of each
   name are marked. With nothing found, the empty state reads "Nothing
   matches "{query}"" with the default button "Add "{query}"", which opens
   the Add sheet with that name in the add bar. With no query yet, the
   title is "Search" and nothing is listed until a filter is set, when the
   items it keeps are listed by name and the empty state reads "Nothing
   matches".
   `/search` has the chips Location, Category, Tag, Status and Warranty.
   Tapping one not pressed opens its sheet ("Filter by location", the move
   sheet's rows; "Filter by category" and "Filter by tag", name rows with
   their counts; "Filter by status" and "Filter by warranty", the fixed
   words); picking presses it, showing "In {place}", the category, the tag,
   the status's word, or "Warranty ending soon". Tapping a pressed chip
   clears it.
   `/views/{view}` lists a view: item rows with their paths. Out and
   Archive rows add how long ago after the badge, `muted` `text-small`.
   Out lists the longest out first, and its one button "Put all back" puts
   back everything but what a person has; it is left out when a person has
   everything. The count reads "3 items". The empty states: "Nothing is out",
   "Nothing is missing", "No warranties end in the next 30 days", "Nothing added in the last
   30 days", "Nothing moved in the last 30 days", "No possible duplicates", "The archive is empty".

**Record** (`/items/{id}`)

1. Header: the name, edited in place; the status and since when ("Out",
   "Taken 2 weeks ago", "Sold 3 days ago"); the category, which opens
   Category when tapped. Under it, everything that acts on the item: Take
   (strong), Move, the quantity stepper and More. Nothing on this page acts
   on the location the item is in.
   Take says "Took {name}"; once the item is out, missing or archived it is
   Put back, which says "Put back {name}". Move puts an item that was out or
   missing in place where it went. More holds, in groups split by rules:
   while not archived, "Out with…" (`user-share`), which says "{name} is out
   with {person}", "Mark missing" (`zoom-question`, not while missing),
   "Sold" (`cash`), "Given away" (`gift`) and "Thrown away" (`trash-x`),
   which say "Marked {name} sold" and so on; then "Duplicate" (`copy`),
   which opens the copy's page, saying "Duplicated {name}", and, on a
   location's own item, "Stop tracking as the location" (`link-off`), saying
   "No longer tracked as an item"; then "Merge into…" (`arrow-merge`), which
   opens the merge sheet and goes to the item picked, saying "Merged {name}
   into {name}"; then "Delete item", which goes to the item's location (or
   `/inbox`) with the toast "Deleted {name}". Every one offers Undo.
2. The large photo, with the other attachments under it, photos first and
   then files and web links in the order added. Attaching says "Added a
   photo to {name}", "Attached {filename}" or "Attached link to {name}", and
   removing says "Removed {name}", each with Undo. A file can be a receipt,
   a manual or anything else: its filename says which.
3. "Lives in": the item's home location, or the inbox. "Lived in" once it is
   archived. A location's own item says "Is the location" there.
4. "Details": the notes as text, then the facts that have a value (Brand,
   Model, Serial number, Purchase date, Price, Order link, Warranty ends),
   the short ones two to a line and then the long ones, then the tags with
   "Add tag". Each is changed where it stands: text in place, a date in the
   date field, a price typed as "24.99" and shown as a plain number, since
   an install has one currency. A price that isn't one is not saved.
   Then a quiet row, "Add detail" (`plus`) and "Attach" (`paperclip`). Each
   shows its choices under it as slim buttons, and pressing it again hides
   them. Add detail offers what has no value yet, Category and Tag first:
   those two ask under their button, and any other appears in its place
   already being edited. Leaving it empty takes it away again with nothing
   saved; a value cleared later stays until the page is opened again. Attach
   offers "Photo", which opens the camera, "File", which takes a PDF, JPEG,
   PNG or WebP, and "Web link".
   Each change says "Changed {detail}", "Category set to {name}", "Removed
   category", "Tagged {tag}" or "Removed tag {tag}", with Undo.
5. The history lines. They say "Added", "Taken", "Out with {person}", "Put
   back", "Marked missing", "Sold", "Given away" or "Thrown away"; "{Detail}
   changed", "Tagged {tag}", "Tag {tag} removed", or "Details changed" for
   several at once; "Added a photo", "Attached {filename}", "Attached a
   link" or "Removed {name}"; and for a merge "Merged into another item" on
   the item folded in and "Another item merged into this" on the other.

A page at least 680px wide is two columns (`RecordColumns`), seven twelfths
for the pictures and five for the rest. Narrower, they stack in the order
above. With no picture and no way to add one there is one column.

Someone who may not change the item sees the same page with only what has a
value, a quantity above one in words, and no controls. A deleted item's page
says "Deleted {time ago}" and has "Restore" as its one control, which says
"Restored {name}" with Undo.

**Task** (`/scan`). Full screen in the task frame, so nothing
is tapped by mistake.

`/scan` is the task "Scan": the scanner in the work area, held to the
gutter, and a scanned label opens `/l/{code}` as the phone's own camera
does. Its primary button, "Type the code", swaps the scanner for one
"Code" field, and the button becomes "Open"; Enter does the same. Close
goes back, or home when `/scan` was the first page.

1. A `bar-height` row: Close at the gutter, then the task's name.
2. The work area, in the column.
3. One primary button, pinned to the bottom above the safe area, the full
   width of the column. A toast shows above it.

**Settings** (`/settings`, signed in only). Header ("Settings"), then
list sections of setting rows, each on its panel, in this order: "Your
account", "Accounts", "MCP credentials", "Labels", "Data" and "Backups".
There are only two levels: the page title and its sections. A section with
no rows for this account is left out, except "MCP credentials", whose
action is the only way to add to it: empty, its panel holds the one row
"Add MCP credential".

"Your account" comes first, for every role: a row named by the username,
its role ("Edit") as the detail, holding a default "Sign out"; then
"Password" with a default "Change" button that opens the "Change password"
sheet (current password, then the new one twice). "Data" starts with
"Insurance list", for every role, holding a default "Open" button that
opens `/insurance`. Everything else is an admin's only.

"Accounts", whose action is "Add account": one setting row per account,
its username as the name, "You" as the detail on the account signed in,
and its role ("View", "Edit", "Admin") as a chosen value. Tapping the role opens a sheet titled with the username: the three
roles as name rows, the current one checked, picking one changes it at
once; then the new password twice and a default "Set password" button;
then a `danger` "Delete account", which closes the sheet and asks in a
dialog. "Add account" opens a sheet with Username, the password twice and
the three role rows, View checked, and a primary "Add".

"Data" then has two more setting rows for an admin. "Export
everything" holds a default "Download" button that downloads the zip.
"Import from CSV" holds a default "Choose file" button that opens the file
picker; the import runs at once and says "Imported {n} items into {m} new
locations" (or just "Imported {n} items"), with Undo. A file with rows that
can't be imported opens the "Can't import" sheet: one value row per
problem, named "Row {n}" and holding "{column}: {message}", then a primary
"Close". Any other refusal is the usual toast with Retry.

"Labels" holds one value row, "Print address" (below, under Labels).

"Backups", last, has the action "Back up now". Its
setting rows are the backups kept, newest first, each named by when it was
taken in the owner's date and time format ("Nov 18, 2026, 3:00 AM") and
holding its size ("12.4 MB") as plain text. Backing up adds the new row at the top with
no toast, since there is nothing to undo. Restoring is not in the app; it
is done on the server.

**Print** (`/insurance`, `/locations/{id}/insurance`,
`/locations/{id}/sheet`). A page made to be printed, outside the frame: no
navigation, top bar or bottom bar, on `surface` at `content-max`.

1. On screen only, a `bar-height` row: Close at the gutter, which goes back
   (or to the location, or `/settings`, when opened from its address), the
   page's name, and the primary button "Print", which opens the browser's
   print dialog.
2. The page header: the path above, the title, the large code chip and
   the counts. No buttons and no More.
3. Sections of print item rows.

Printed, the bar is left out, the colors are the light ones even in dark
mode, a row never splits across two sheets, and a section's header stays
with its first row.

"Insurance list" is titled with the location's name, or "Everything" at
`/insurance`, and its counts are "{n} items", "Total {price}" (each price
times its quantity), "{n} items have no price" when any lack one, and
"Made {date}". One section, "Items", holds every item still owned, by
path, then name; each row lists Where (the path, or Inbox), Brand, Model,
Serial number, Purchase date, Price (times its quantity, followed by
"({price} each)" when there are several), Order link and Receipts (every
file and web link by name), leaving out those not entered, then every
photo.
"Contents sheet" is titled with the location's name, shows its label
under the header so the paper scans like the bin, and has one section per
location: the location itself, then each one inside it, parents first,
titled by its path below the sheet's location, with its code chip and a
count; an empty one is its header with 0. Rows on both read "{quantity} ×
{name}", with "Out" or "Missing" after the name.

**Print item row** (`PrintItem`). An item on a printed page: the quantity
and name, a muted status word, then its details as `text-small` name and
value pairs and its photos at 96px. No controls.

**Gate** (`/login`, and creating the first account on a new install). The
gate frame: a `gate-width` column, centered across and placed in the upper
third, holding Binsight in `text-title`, its fields and one primary
button. Signing in is Username and Password, then "Sign in". A new install
says "Make the first account. It is an admin, and can add everyone else.",
then Username, Password and Repeat password, then "Create account". It is
reached from "Sign in" in the navigation, and by opening a page that needs
an account; it is never in the way of reading the home.

| Path              | Template | Lit navigation item |
| ----------------- | -------- | ------------------- |
| `/`               | Browse   | Home     |
| `/l/{code}`       | Location | Home     |
| `/locations/{id}` | Location | Home     |
| `/items/{id}`     | Record   | Home     |
| `/search`         | List     | None     |
| `/views`          | Browse   | Views    |
| `/views/{view}`   | List     | That view |
| `/inbox`          | List     | Inbox    |
| `/scan`           | Task     | None     |
| `/settings`       | Settings | Settings |
| `/insurance`      | Print    | None     |
| `/locations/{id}/insurance` | Print | None |
| `/locations/{id}/sheet` | Print | None |
| `/login`          | Gate     | None     |

`/design` exists only in development builds and is outside the templates:
it renders every token and component, in the frame, for checking the
design by eye. Under it, `/design/{template}` shows each template that has
no real page yet, built from sample data. A real page copies its template's
specimen, which is then deleted
([decision 0015](../decisions/0015-specimens-end-with-their-page.md)).

## States every page in the frame handles

| State | What shows |
| ----- | ---------- |
| First load | The frame at once. The content area stays empty `ground` until the data arrives, then fills with no layout shift. After a second, the empty state "Still loading", with no button. No spinner, no skeleton. |
| Reload or return | What was there, updated in place. |
| Empty | The empty state, under the header. |
| Unknown address or code | An empty state stating the fact, with no header ("No label has the code B-9999" or "Nothing at this address"), and one button, inside the frame whenever possible. |
| Backend unreachable | The empty state "Can't reach Binsight" with a "Try again" button, inside the frame whenever possible. Changes already on screen roll back with a refusal toast. |
| Unexpected error (500) | The empty state "Something went wrong" with a "Try again" button, caught inside the frame's error boundary so navigation stays usable. |
| Signed out | The home, read-only (below). A page that needs an account, such as Settings or an insurance list, sends to the Gate, then back to the address that was asked for. |
| Read-only | For a visitor, and for a View account: every control that changes the home is left out, never shown disabled. No add tile, Add, Take, Move, stepper, select box, rename, invitation or More action that changes things; values read as plain text and empty ones are not shown. A location's Label and the print pages stay. A visitor also sees no prices, serial numbers, order links, files or history. |
| Long content | Names and paths wrap. A 60-character name and a six-segment path never push a row's controls off screen or overlap them. |

## Sheets and the keyboard

A sheet that holds a field keeps the field and its primary control fully
visible above the on-screen keyboard, in iOS Safari and Android Chrome and
when installed to the home screen. On a phone the sheet is placed in the
visual viewport, the part of the screen the keyboard leaves, since iOS Safari
scrolls the page under the keyboard instead of resizing it. This is checked on a real phone before
flow 2 is called done.

## Where things go on a page

1. Identity: the page header says what this is.
2. What is done to it: the row of controls under its name.
3. What it looks like or holds: an item's photo, a location's contents.
   Locations inside come before items.
4. Where it is, what is known of it, and what happened to it.

Actions on the page's subject live in the page header. Actions on one row
live on that row or on its page. Actions on many rows appear in the selection
bar while rows are selected. One short question
opens under the button that asks it, and a longer choice opens a sheet. Something that cannot be undone opens a dialog. Everything else
happens in place and reports with a toast.

## Adding to the layout

- A new page picks a template and adds a row here and to the README page
  table. If none fits, propose a seventh template here first.
- A new destination does not go in the bottom bar. It becomes a view, a
  section of settings, or an action in a page header.
- A new component is added here first, with its rules, built only from
  existing tokens.
- A new status, color meaning or text style is a change to this document,
  not to a page.
