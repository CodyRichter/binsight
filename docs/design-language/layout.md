# Layout

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

## The frame

Four widths and one content column, with the location pane beside it from
75em. Design the narrow one first.

| Region          | Under 48em | 48em to 62em | 62em to 75em | 75em and up |
| --------------- | ---------- | ------------ | ------------ | ----------- |
| Navigation      | Bottom bar | Bottom bar | Side navigation, full height | The same |
| Location pane   | None | None | None | On location and item pages, `pane-width` until dragged, between the navigation and the column |
| Content column  | Full width | `content-max`, centered | The width beside the navigation, up to `frame-max` | The same; on location and item pages the pane is part of it |
| Top bar         | Back, search field, Scan, full width | The same, held to the column | Search field, Scan and Add, held to the column, right of the navigation | The same, held to the pane and the column |
| Bottom bar slots | Full width | Held to the column, centered | None | None |
| Add             | Center of the bottom bar, opens the add sheet | The same | Button in the top bar, opens the same content as a modal | The same |
| Toast           | Above the bottom bar, in the column | The same | Bottom of the column | The same, beside the pane |
| Selection bar   | Floating above the bottom bar, in the column | The same | Floating at the bottom of the column | The same, beside the pane |

- The column is the only horizontal measure under 75em. The top bar's contents, the
  page, the toast and the bottom bar's slots share its edges. From 62em it
  fills the window up to `frame-max`, pane included, so every page and the
  top bar end at one right edge. Inside it,
  every left edge is the gutter (`space-lg`): the search field or the Back
  glyph, the path, the title, a section header, a panel's border, the add
  bar, and in a sheet its title and rows. Every right edge is the
  gutter: Scan or Add, a section's action, a panel's border, the add bar's
  Add button, a sheet's Close glyph. Inside a panel, rows keep `space-md`
  from its border: a thumbnail, a tree chevron's glyph, a flat location
  row's type icon and a count all line up on that inner edge.
- Nothing inside the column draws past its edges: no rule, hairline or
  hover fill runs into the gutter or beyond the column.
- The side navigation keeps its own text edge, 20px: an 8px inset plus 12px
  inside each entry. It is outside the column, so the gutter rule does not
  reach it.
- Only one navigation is in the page at a time. The other is not rendered,
  not hidden.
- Nothing animates when the arrangement changes.
- The viewport declares `viewport-fit=cover`, and the bars pad for safe
  areas: the top bar adds the top inset, the bottom bar is `nav-height`
  plus the bottom inset, and the toast sits above both.
- The top bar holds only those things. A page's own actions live in its
  page header.
- No title bar, footer, floating action button or right-hand panel. Bars
  are `ground` with a hairline edge, never shadowed or blurred. The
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
  "{label}: {invitation}", such as "Category: Add a category".
- Every page, sheet and menu passes WCAG 2.1 AA in light and dark, as the
  accessibility end-to-end test checks with axe.

**Installed.** Added to the home screen, Binsight opens standalone with
the `ground` color behind its status bar and splash. Its icon is the bin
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
- Controls in the bar are drawn 40px high (with a `touch-min` tap area)
  and kept `space-sm` apart at every width. Because `bar-height` stays 56px
  including its hairline, 48px drawn controls leave only 3–4px vertically
  and clip the 2px focus ring (`2px` offset); drawing them 40px high
  leaves clear margin for focus rings without growing the bar.

**Bottom bar.** Exactly five slots: Home, Views, Add, Inbox, Settings.
Someone who may not change the home has no Add; a visitor, not signed in,
sees three: Home, Views, and "Sign in" (`login`) in Inbox and Settings'
place.

- Add is its only `accent` item. The current destination gets a
  `highlight` block behind its icon and its label in 650; pages below a
  destination keep their parent lit.
- Labels are `text-nav`. Inbox's count badge is `text-nav` in a 20px
  `inverse` box.
- While rows are selected, the selection bar floats above it, and a toast
  floats above both.

**Location pane** (`LocationPane`). From 75em, beside `/locations/{id}`,
`/l/{code}` and `/items/{id}`: every location as a tree, as on `/`, on
`ground` with a hairline at its right edge, scrolling apart from the page
under the top bar. Open locations list their items, as on `/`. The page's
location is lit with `highlight` and marked as the current page; its branch
opens, and its row scrolls into view, its name in `text-body-strong`. On an
item's page the item is lit instead, and its location opens too, so the
items beside it are one tap away. Rows open their location or item and
toggles expand in place; branches opened, here or on `/`, stay open from
page to page, and `/` shows the same ones. No drag handles, no add button
and no code chips; each level indents `space-lg`, and a long name wraps.
The hairline is the pane's edge: dragging it, or the left and right arrows
while it has focus, makes the pane wider or narrower, between
`pane-width-min` and `pane-width-max`, and the column beside it gives up or
takes the room. Hovering or dragging it draws it 4px wide in
`control-border`; with focus, in `focus`. A double-click or Home puts it
back to `pane-width`. Each device remembers the width. The first row starts right under the top bar. `/` has none, since it is the tree. It follows the content in
tab order, since the page comes first.

**Side navigation.** Top to bottom: the Binsight bin mark and "Binsight" in
`text-heading`, centered in
a `bar-height` band so it lines up with the top bar; primary links (`Home`,
and `Inbox` with its count when present); extensible grouped sections
separated by a hairline (such as `Views`, with its header linking to
`/views` and underneath each built-in view that lists something, then each
pinned saved search with `pin`, all with their counts); then
`Settings`, pinned to the bottom while the entries above it scroll. A
visitor has no Inbox, and "Sign in" in Settings' place.

- An entry is `text-body` in `muted`, its icon too; the current one is
  `text-body-strong` in `ink`, with no fill or bar, so `highlight` stays
  for the location pane's lit row. Hovering an entry gives it the `hover`
  fill and `ink`. Collapsed, the current icon is the one in `ink`.
- It starts collapsed to `nav-width-rail`: only icons, each centered, its
  name and count shown on hover as the link's title and kept in the link's
  name. Section headers leave only their hairline, but one that links to a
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

Every page is one of seven templates. "Header" is the page header component.

**Browse** (`/`, `/l/{code}`, `/locations/{id}`, `/views`)

1. Header: the parent path; the title and large code chip; the summary; the
   counts; up to two default buttons and More. A
   location always has the 96px thumbnail beside the title: its photo,
   shown nowhere larger, or else its icon. Tapping the thumbnail opens the
   photo and icon sheet. On a location the button is Move ("Add
   location" in place of Move on a site); tapping the large code chip opens
   the label sheet. More holds, in
   groups split by rules: "Add location" when there is no Locations section
   (not on a site); "Contents sheet" and "Insurance list", which open the
   location's print pages; "Photo and icon…" (`photo`), which opens the
   photo and icon sheet; then, when it has no own item, "Track as an item"
   (`armchair`), which makes its own item and opens that item's page,
   saying "Tracked as an item", and "Use an existing item…"
   (`list-search`), which opens a sheet of item search results to pick
   one from, saying the same; then "Merge into…" (`arrow-merge`) and "Delete
   location" (`trash`, `danger`) last. A photo says
   "Added a photo to {place}" or "Removed the photo", with Undo; the type and
   icon sheet says "Changed to {type}", "Icon changed" or "Icon reset",
   with Undo. The title
   and the summary ("Add a summary" when empty) are edited in place, saying
   "Renamed to {name}" or "Summary changed", with Undo. "Merge into…" opens
   the move sheet titled "Merge into", then goes to the location picked,
   saying "Merged {name} into {name}". "Delete location" deletes an empty
   location at once; one with items or locations in it first opens the move
   sheet titled "Move contents to". Either way it goes to the parent (`/`
   for a site), saying "Deleted {name}". Both offer Undo and no dialog.
2. The add bar, on a location only. The page's one accent.
3. "Here / Everything inside", only when the location contains other
   locations.
4. Section "As an item", only when the location has an own item, with its
   one action "Open item". Its rows are value rows with the name beside
   the value: the item's status when lent or archived, then whichever of
   brand, model, serial number, purchase date, price and warranty end are
   filled, read-only. With none filled, one row "Details: None yet".
5. Section "Locations" with its count and its one action, "Add location";
   then section "Items" with its count. An empty section is left out. A
   location with neither shows the empty state "This bin is empty", using
   its type's word, under the add bar.

`/` is titled "Locations" and shows the sites as one list with no section
header; the navigation item stays "Home". `/views` is a header ("Views")
and one list of view rows, every built-in view in this order with its
count: Lent out (`user`), Missing (`zoom-question`), Warranty expiring soon
(`shield-check`), Return window closing (`receipt-refund`), Recently added
(`square-plus`), Recently moved (`arrows-move`), Possible duplicates (`copy`) and Archive (`archive`). Then
section "Saved searches" with its count, pinned ones first (`pin`, the rest
`search`), left out when there are none. `/l/{code}` opens
`/locations/{code}`, since a location's code is its identifier.

A deleted location's page, reached at `/locations/{id}` or from its label,
is its header alone: the parent path, the title and code chip, "Deleted
{time ago}" in `muted`, and the one default button "Restore"
(`arrow-back-up`), which says "Restored {name}" with Undo. No More, no add
bar, no sections. Restoring brings it back empty, so the page becomes the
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
   clears it. Once there are words or a filter, the header's default
   button "Save search" opens the "Save search" sheet: one field "Name",
   starting as the words, and a primary "Save". It says "Saved {name}"
   with Undo.
   `/views/{view}` lists a built-in view: item rows with their paths. Lent
   out and Archive rows add how long ago after the badge, `muted`
   `text-small`. The count reads "3 items". The empty states: "Nothing is lent out",
   "Nothing is missing", "No warranties end in the next 30 days", "No
   return windows close in the next 30 days", "Nothing added in the last
   30 days", "Nothing moved in the last 30 days", "No possible duplicates", "The archive is empty".
   A saved search at `/views/{id}` is titled with its name, counts its
   results and lists them as `/search` does, without chips. Its default
   button is "Pin" (`pin`) or "Unpin" (`pinned-off`), saying "Pinned
   {name}" or "Unpinned {name}"; More holds "Rename…", which opens the
   "Rename" sheet (field "Name", primary "Rename") and says "Renamed to
   {name}", and "Delete saved search", which goes back to `/views` and says
   "Deleted {name}". Each offers Undo.

**Record** (`/items/{id}`)

1. Header: the 96px thumbnail, with the path, the title, the status
   badge and the quantity stepper beside it; up to two default buttons
   and More under both. When the item has no photo, tapping the
   thumbnail opens the camera to add one, saying "Added a photo to
   {name}" with Undo; when it has one, tapping it opens the photo view.
   The first button is Move.
   The second follows the status: "Mark missing" in place, which says
   "Marked {name} missing"; "Mark found" when missing, which opens the move
   sheet titled "Where is it now?" with the item's home first as "Where it
   was" and says "Found {name} in {place}"; "Mark returned" when lent out,
   which says "Returned {name}"; and "Back in place" when in use or
   archived, which says "{name} is back in place". More holds, in groups
   split by rules: "Change status…" (`status-change`, not while archived),
   which opens the status sheet; then "Link an item", which opens
   the link sheet, "Attach…", which opens the Attach sheet, and
   "Duplicate" (`copy`), which opens the copy's page, saying "Duplicated
   {name}", and, on a location's own item, "Stop tracking as the location"
   (`link-off`), saying "No longer tracked as an item"; then "Merge into…" (`arrow-merge`), which opens the merge sheet
   and goes to the item picked, saying "Merged {name} into {name}"; then
   "Delete item", which goes to the item's location
   (or `/inbox`) with the toast "Deleted {name}". Every one offers Undo. A
   lent-out, archived or deleted item's page reads when, as a `muted`
   `text-small` line under the title: "Lent 2 weeks ago", "Sold 3 days
   ago", "Deleted {time ago}". A deleted item's page has the default button
   "Restore" in place of Move, and no quantity stepper, no clickable
   thumbnail and no More; restoring says "Restored
   {name}" with Undo. History says "Lent to {person}", "Returned", "Marked
   in use", "Back in place", "Sold", "Given away" or "Thrown away"; a
   merge says "Merged into another item" on the item folded in and
   "Another item merged into this" on the other.
2. Sections of value rows: "Details", then others only when they hold a
   value or are being added to. Details lists Category, Tags, Notes,
   Brand, Model, Serial number, Purchase date, Price, Order link,
   Warranty ends and Return by, in that order, as value rows with the name
   beside the value. Category, Tags and Notes always show, an empty one as
   its invitation ("Add a category", "Add tag", "Add notes"). Each of the
   other eight shows only when it has a value, and the panel ends in a
   quiet "Add detail" (`plus`) while any of them is empty. It opens a menu
   of the empty ones in that order; picking one adds its row in its place,
   already being edited (a date's calendar open). Leaving it empty takes
   the row away again with nothing saved; a value cleared later keeps its
   row until the page is opened again. Someone who may not change the item
   sees only what has a value, and no "Add detail". Category is a chosen value that
   opens the category sheet; Tags holds the tag list, whose "Add tag"
   opens the tag sheet; the rest are editable text, the dates in the
   date field and the price typed as "24.99" and shown as a
   plain number, since an install has one currency. A price that isn't
   one is not saved. Each change says "Changed {detail}", "Category set to
   {name}", "Removed category", "Tagged {tag}" or "Removed tag {tag}", with
   Undo, and history says "{Detail} changed", "Tagged {tag}", "Tag {tag}
   removed", or "Details changed" for several at once. A deleted item's
   page has no Details section.
   Then "Attachments", only when the item has any: attachment rows, photos
   first and then files and web links in the order added, with the
   section action "Attach". Attaching says "Added a photo to {name}",
   "Attached {filename}" or "Attached link to {name}", and the row's
   "Remove" icon button says "Removed {name}", each with Undo; history says
   "Added a photo", "Attached {filename}", "Attached a link" or "Removed
   {name}". A file can be a receipt, a manual or anything else: its
   filename says which. A deleted item's page has none.
   Then "Belongs with", "Part of" and "Parts", each only when it has
   linked items: item rows, each ending in a "Remove link" icon button that
   says "Removed link to {name}" with Undo. Linking says "Linked {name}".
   Both items' history says "Linked: belongs with", "Linked: part of" or
   "Linked: a part" from its own side, or "Link removed"; history keeps no
   names, so the sections say which item. A deleted item's page has none.
3. Section "History", last: a list of history rows, newest first.

When the column is at least 760px wide, the sections below the header
(`RecordColumns`) split into two columns, three fifths and two fifths, each panel at its own gutter: Details on the left; Attachments, the link
sections and History on the right. Narrower, they stack in the order above.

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
{name}", with "In use", "Lent out" or "Missing" after the name.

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
| `/l/{code}`       | Browse   | Home     |
| `/locations/{id}` | Browse   | Home     |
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
| Read-only | For a visitor, and for a View account: every control that changes the home is left out, never shown disabled. No add bar, Add, Move, stepper, select box, rename, invitation or More action that changes things; values read as plain text and empty ones are not shown. The code chip's label sheet and the print pages stay. A visitor also sees no prices, serial numbers, order links, files or history. |
| Long content | Names and paths wrap. A 60-character name and a six-segment path never push a row's controls off screen or overlap them. |

## Sheets and the keyboard

A sheet that holds a field keeps the field and its primary control fully
visible above the on-screen keyboard, in iOS Safari and Android Chrome and
when installed to the home screen. On a phone the sheet is placed in the
visual viewport, the part of the screen the keyboard leaves, since iOS Safari
scrolls the page under the keyboard instead of resizing it. This is checked on a real phone before
flow 2 is called done.

## Where things go on a page

1. Identity: the page header says what this is and where it is.
2. The fastest action: on a location, the add bar.
3. Contents, in list sections. Locations inside come before items.
4. History and rarely used details.

Actions on the page's subject live in the page header. Actions on one row
live on that row or on its page. Actions on many rows appear in the selection
bar while rows are selected. One decision opens
a sheet. Something that cannot be undone opens a dialog. Everything else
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
