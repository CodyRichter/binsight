# Layout

Part of the [design language](README.md), which says how Binsight looks, reads and is laid out.

How the frame and each page are arranged, and why. Exact words, sizes,
icons and menu order are in the code and are not repeated here.

## The frame

Four widths. Design the narrow one first.

| Region          | Under 48em | 48em to 62em | 62em to 75em | 75em and up |
| --------------- | ---------- | ------------ | ------------ | ----------- |
| Navigation      | Bottom bar | Bottom bar | Side navigation, full height | The same |
| Pane            | None | None | None | The location pane on the home page and location and item pages, the Views pane on views and categories, the Settings pane on an admin's pages of Settings, between the navigation and the page |
| Page            | Full width, `gutter` at each side | Full width, `gutter-wide` | The width beside the navigation, `gutter-wide` | The width beside the pane, `gutter-wide` |
| Top bar         | Back, search field | The same | Search field, then Scan and Add at the right | The same, over the page only |
| Add             | Center of the bottom bar, opens the add sheet | The same | Button in the top bar, opens the same content as a modal | The same |
| Scan            | In the bottom bar, after Add | The same | Button in the top bar, before Add | The same |
| Toast           | Above the bottom bar, centered | The same | At the foot of the page, centered | The same |
| Selection bar   | Floating above the bottom bar | The same | Floating at the foot of the page, centered | The same |

- The page is `surface` out to the window's right edge, but for what is
  inside a location, and everything on it starts at the gutter. Nothing is
  centered and there is no widest page; each thing on it stops where it
  stops being easy to read.
- A row's or a link's hover fill may reach past the gutter so its words line
  up with everything else.
- Only one navigation is in the page at a time. The other is not rendered,
  not hidden.
- Nothing animates when the arrangement changes.
- The bars pad for the phone's safe areas.
- The top bar holds only those things. A page's own actions live in its
  page header.
- No title bar, footer, floating action button or right-hand panel. Bars
  have no edge, shadow or blur. The selection bar is the one thing that
  floats, and only while rows are selected.
- A wide screen shows the same content with more room. Its only additions
  are a pane and a second column; it gets no cards or features of
  its own ([decision 0023](../decisions/0023-the-frame.md)).
- Components own the gutter and the space between them. A page file sets no
  gap, padding or margin.
- The first focusable thing is a skip link to the content. Each page sets
  the document title to its own title, then "Binsight". After navigating,
  scroll goes to the top, or back to where it was on Back, and focus moves
  to the page title, once it shows if the page is still loading.
- A control's name includes the words it shows: an empty value reads
  "{label}: {invitation}", such as "Summary: Add a summary".
- Every page, sheet and menu passes WCAG 2.1 AA in light and dark, as the
  accessibility end-to-end test checks with axe.

**Installed.** Added to the home screen, Binsight opens standalone. Its icon
is the bin mark, kept inside the safe zone in the maskable one.
Long-pressing it offers Scan (`/scan`), Add (`/?add`, which opens the add
sheet over the home page) and Search (`/search`).

**Top bar.** Back shows on every page except the three destinations (`/`,
every view and category, every page of Settings). A destination's page says so to the frame;
the frame does not guess from the address. Back goes to the previous page in
the app. With none, as when a scan opened the page, it goes to the parent: a
location's parent, or an item's home location. Wide screens have no Back.

Typing in search opens `/search` and updates the results as you type. The
field always shows the current query. On `/search`, Back returns to where
the search began.

**Bottom bar.** Exactly five slots: Home, Views, Add, Scan, Settings.
Someone who may not change the home has no Add. Pages below a destination keep it lit.

**Location pane** (`LocationPane`). Every location as a tree, scrolling apart
from the page under its own header. A line at each side sets it apart from the
navigation and the page. The page's location or item is lit and marked as the current
page; its branch opens and its row scrolls into view, so what is beside it
is one tap away. The pane stays put while a page is read, so branches opened
and how far it is scrolled are kept from page to page. Up and Down move
between rows; Right opens a branch, then steps into it, and Left closes it,
then steps out to what holds it. No add button and no codes. Its edge can be dragged, or moved with the left and right
arrows while it has focus; a double-click or Home puts it back, and each
device remembers the width. It follows the content in tab order, since the
page comes first.

**Views pane** (`ViewsPane`). Every view, one with nothing in it included,
then every category in use, each with its count. The one showing is lit. It has
the location pane's place, width and edge, and nothing in it folds. Where there
is no pane, View chips hold the same choices.

**Settings pane** (`SettingsPane`). For an admin only. Under "Settings", their own
account with their mark for an icon; under "Binsight", People, AI Agents,
Backups, Label printer and Data. Beside each is how many it lists or how it is
now: the day of the last backup, or "Can't reach" when labelqueue does not
answer. What is fine says nothing. It has the location pane's place, width and
edge. Where there is no pane, View chips hold the same pages.

**Side navigation.** Home, Views, and Settings pinned to the bottom. While
anything needs details, Views has the count badge, here and in the bottom bar.

- The current entry is `ink` and strong, with no fill or bar, which are for
  the location pane's lit row.
- It starts collapsed to four icons: Home, Views, Settings and the
  button that expands it
  ([decision 0023](../decisions/0023-the-frame.md)).
  Each is 24px, `space-sm` from the next, with a hover label to its right.
  The space between Views and Settings stays empty. The count badge is
  over its icon. Each device remembers the choice.
- The bin mark (`BrandMark`) keeps its shape against the dark ground by
  changing its body's color in dark mode. The favicon is the same bin,
  outlined so it reads on a dark tab bar.

## Page templates

Every page is one of eight templates. "Header" is the page header component.
Every change to the home offers Undo.

**Browse** (`/`)

`/` shows the home as photos. Every name of a place opens that place's page.

1. Header: the first site's name, its count and "Add location", which also
   lists the common rooms it does not have.
2. What is out, only while anything is: the three items out longest, and a
   way to all of them.
3. A section for each room that has locations in it, over a tile for each.
   What is kept in the room itself is behind one last tile.
4. The rooms with no locations in them, as tiles together with no heading.
5. While nothing is stored anywhere, "Add a room": a button for each common
   room the home does not have, and one for any other
   ([decision 0036](../decisions/0036-next-step-is-a-button.md)).
6. Every other site, with its own "Add location" and its rooms as above.
7. "Add site".

`/l/{code}` opens `/locations/{code}`, since a location's code is its
identifier.

**Location** (`/l/{code}`, `/locations/{id}`)

The page has two areas: what the location is, and what is inside it.

What it is, always in this order:

1. The name, edited in place, and how many are out. It keeps the top left
   whether or not there is a photo.
2. The path to it from its room, or from the site when it is in no room. A
   room and a site have none.
3. What is done to the location: Take out or Put back on a bin or a box that
   holds something, Move except on a site, Label and More.
4. Its photo, or its own item's.
5. What is known of it: the summary, then its own item's details, edited as
   on an item's page, then that item's other attachments. "Add detail"
   offers everything that can still be added. With no own item, only "Add
   summary"; "Track as an item" is in More.

What is inside it, with its count: the add row, then tiles of the locations
in it in their own order, then of its items. "Add location" is in the add
row on a site, a room, furniture or a shelf, and strong until something is
inside. A bin, a drawer and a box mostly hold items, so there it is in More.
"Here / Everything inside" shows when a location in it holds items;
Everything inside lists items alone, each saying where it is. A location or
an item just added comes first among its kind until the page is left.

With room the areas are side by side: what it is on `surface`, staying in
sight as the page scrolls, and what is inside it on `ground`. Without, the
first three lines above stay, with the photo small across from the name, and
two tabs show either Inside or Details. It opens on Inside, so where a label
was scanned and the add row's field both show on a 375 by 667 screen
([decision 0040](../decisions/0040-a-location-is-two-areas.md)).

Take out makes everything inside out, its own item with it. Once nothing inside
is in its place it reads Put back, and is strong; that leaves out whatever a
person has.

Deleting an empty location happens at once; one with something in it first
asks where the contents go. Deleting goes to the parent (`/` for a site) and
merging to the location picked. Neither has a dialog.

A deleted location's page is its header, with when it was deleted, its code
and the path to where it was, and "Restore" as the one button. It comes back
empty.

**List** (`/search`, `/views/{view}`, `/views/category/{category}`)

1. Header: the title and the count. On `/search` the title is the query in
   quotes. Without the Views pane a view's is "Views", since its chip has its
   name and count.
2. One row of chips: the filters, or the views where there is no Views pane.
   Left out when the list has neither.
3. What acts on everything listed, such as "Put all back".
4. One list of rows, or the empty state. No section header: the page title
   already names the list. Recently added is the exception, with a section for
   each of Today, Yesterday, Earlier this week, Last week and Earlier.

`/views` opens the first view with something in it, or Out. A view's or a
category's rows stand in two columns where each has 400px, and their paths
start at the room, as on an item's page. A row ends with why the view has it,
unless the title or its section says so: how long it has been out, missing or
archived, when its warranty ends, or when it was moved and from where. It does
not repeat the status in the title.

`/search` lists items and locations in one list, best match first. With
nothing found, its button adds an item with the words typed. With no query,
nothing is listed until a filter is set. Out lists the longest out first, and
"Put all back" leaves out what a person has.

Needs details and Possible duplicates are lists of things to do, so each thing
in them has what settles it. Merging a duplicate stays on the list.

Needs details has two sections, each left out when empty. "No name" is tiles,
3:2, since only its photo tells what an unnamed item is: a field for the name
under each, then where the item is. "No location" is rows, each with when it was
added, "Move to" the last place used and "Elsewhere", or "Move" alone before
anything was moved. An item goes from the first to the second once named, if it
has no location.

**Record** (`/items/{id}`)

1. Header: the name, edited in place; the status and since when; the
   category. Under it, everything that acts on the item: Take out or Put back,
   Move, the quantity stepper and More. Put back is strong and Take out is not,
   since nothing needs doing to an item in its place. Until it has a home
   location, Move is first and the strong one. Nothing on this page acts on the
   location the item is in.
2. The large photo, with the other attachments under it, photos first. With
   more than one photo they are all there, and tapping one shows it large. A
   file can be a receipt, a manual or anything else: its filename says which.
3. Lives in: the item's home location under the room it is in, or "No location",
   which opens Needs details.
   It reads "Goes back in" while the item is away from its home, and "Lived in"
   once it is archived. A location's own item says "Is the location" there.
4. Details: the notes, then only the facts that have a value, then the tags.
   Each is changed where it stands. A price is a plain number, since an
   install has one currency. "Add detail" offers what has no value yet; one
   left empty goes away again with nothing saved, and one cleared later
   stays until the page is opened again. "Attach" offers a photo, a file or
   a web link.
5. The history lines.

With room this is two columns, the pictures in the larger. With no picture
and no way to add one there is one column.

Moving an item that was out or missing puts it in place where it went. A
duplicate opens the copy's page, a merge the item picked, and a delete the
item's location or Needs details.

An archived item's page has "Restore" and More, and a deleted one's "Restore"
alone. Each says since when.

**Task** (`/scan`). Full screen in the task frame, so nothing is tapped by
mistake. A scanned label opens `/l/{code}` as the phone's own camera does,
and the primary button swaps the scanner for a field to type the code. Close
goes back, or home when `/scan` was the first page.

**Settings** (`/settings` and, for an admin, `/settings/{part}`; signed in
only). One part to a page: its name and how it is now, one row of what can be
done, and a list section of mark rows. Beside the pane the part's name is the
title; under chips the title is "Settings" and how it is now stands under
them, without a count the chip has already. Who else has access is changed in
sheets, and an import's problems open one.

- **Account** (`/settings`): the person (Person lead), with their display name,
  username, password and role. A photo changes as soon as one is picked. Under
  it, each device they are signed in on, and signing one out at once. Signing out
  this one is on its row, and on a phone is the button the page ends on. For View
  and Edit this is the whole of Settings, and goes on with their own AI Agents
  and, for Edit, the insurance list. Opening an admin's page leads them here.
- **People**: everyone else's account, with its role and, when it can't sign
  in, why: invited, its invite expired, or disabled. Opening one changes its
  role or disables it at once, edits its profile, or makes a password link. Deleting it asks in
  a dialog first. Adding one ends on its invite link.
- **AI Agents**: each with whose it is, their role, and when it was last used,
  "Not connected yet" before that, or "Stopped" while its account is disabled.
  The last used is first. An admin has everyone's, with a chip for each person
  who has any, and adds only their own. Opening one says what it can and can't
  do, and revokes it, which asks in a dialog first. Adding one picks which
  agent it is, which names it, and says the role it will have. The same sheet
  then holds what connects it, to copy, with the address and the secret folded
  under it, or showing for an agent it has no setup for. At its foot "Not
  connected yet" becomes "Connected" once the agent reaches Binsight.
- **Backups**: a day grid, then the picked day's backups, each with its time
  and size. A new one shows as the newest with no toast, since there is nothing
  to undo. Restoring is done on the server, not in the app.
- **Label printer**: whether labelqueue answers, a label from the home as it
  prints, and its address, with "Print a test label", "Change" and "Remove",
  which offers Undo. Before that it is "Not set up", with "Set up" and a link
  to labelqueue. The form opens in place under the buttons, and the same button
  or Cancel closes it.
- **Data**: the insurance list, export and import. An import runs at once, with
  Undo. A file with rows that can't be imported imports nothing and lists each
  problem by its row.

**Print** (`/insurance`, `/locations/{id}/insurance`,
`/locations/{id}/sheet`, `/locations/{id}/labels`). A page made to be printed, outside the frame, with
only Close, its name and "Print" on screen above it. Its header is the one
that shows a path, and has no controls. Printed, the bar is left out, the
colors are the light ones even in dark mode, a row never splits across two
sheets, and a section's header stays with its first row.

The insurance list holds every item still owned, with each price times its
quantity and their total, and says how many have no price. The contents
sheet shows the location's label so the paper scans like the bin, and has a
section for the location and each one inside it, an empty one included. Both
leave out details not entered.

The label sheet lists the labels of a location and everything inside it, in
tree order, with its bins and boxes picked. Its counts say how many labels
and sheets will print, and its one button is "Clear", or "Select all" when
none is picked, which also leaves out Print. More opens it on a site, a room,
furniture or a shelf. "Print on paper" under a location's Label opens it with
only that label picked, on its parent's sheet when nothing is inside it, so its
neighbors can fill the paper.

**Print item row** (`PrintItem`). An item on a printed page, with its details
and photos. No controls.

**Gate** (`/login`, creating the first account on a new install, and
`/password`, where a password link opens). One
column in the gate frame. Opening any page while signed out leads to it, then
back to that page.

| Path              | Template | Lit navigation item |
| ----------------- | -------- | ------------------- |
| `/`               | Browse   | Home     |
| `/l/{code}`       | Location | Home     |
| `/locations/{id}` | Location | Home     |
| `/items/{id}`     | Record   | Home     |
| `/search`         | List     | None     |
| `/views`          | None, opens a view | Views |
| `/views/{view}`   | List     | Views    |
| `/views/category/{category}` | List | Views |
| `/scan`           | Task     | None     |
| `/settings`, `/settings/{people, agents, backups, label-printer, data}` | Settings | Settings |
| `/insurance`      | Print    | None     |
| `/locations/{id}/insurance` | Print | None |
| `/locations/{id}/sheet` | Print | None |
| `/locations/{id}/labels` | Print | None |
| `/login`          | Gate     | None     |
| `/password`       | Gate     | None     |

## States every page in the frame handles

| State | What shows |
| ----- | ---------- |
| First load | The frame at once, and it stays while the page inside it changes. What a list has already read of the page's thing shows at once. With nothing to show, the content area stays empty `surface` for 150ms, then holds loading shapes until the data arrives and fades in with no layout shift. A part of a page with no shapes of its own says "Still loading" after a second, with no button. No spinner. |
| Reload or return | What was there, updated in place. |
| Empty | The empty state, under the header. |
| Unknown address or code | An empty state stating the fact, with no header ("Nothing at this address"), and one button, inside the frame whenever possible. |
| Backend unreachable, nothing loaded | The unreachable screen, over the whole window, bars and toasts too: the bin mark, "Can't reach Binsight", where Binsight answers, and "Try again", the only button, with a countdown to the next try. It opens by itself. |
| Backend unreachable, page loaded | What was there, under the behind line. A part that was not loaded, such as an item's history, says so in its place. Changes already on screen roll back with a refusal toast. |
| App not open yet, backend unreachable | The unreachable page ([decision 0045](../decisions/0045-one-page-kept-for-no-connection.md)): the same screen, kept by the browser. |
| Unexpected error (500) | The empty state "Something went wrong" with a "Try again" button, caught inside the frame's error boundary so navigation stays usable. |
| Signed out | Every page sends to the Gate, then back to the address that was asked for. |
| Read-only | For a View account: every control that changes the home is left out, never shown disabled. Values read as plain text and empty ones are not shown. A location's Label, contents sheet and label sheet stay. Prices, serial numbers, order links, files, history and the insurance list are left out. |
| Long content | Names and paths wrap. A 60-character name and a six-segment path never push a row's controls off screen or overlap them. |

## Sheets and the keyboard

A sheet that holds a field keeps the field and its primary control fully
visible above the on-screen keyboard, in iOS Safari and Android Chrome and
when installed to the home screen. On a phone the sheet is placed in the
visual viewport, the part of the screen the keyboard leaves, since iOS Safari
scrolls the page under the keyboard instead of resizing it. A change to this
is checked on a real phone.

## Where things go on a page

1. Identity: the page header says what this is.
2. What is done to it: the row of controls under its name.
3. What it looks like: its photo.
4. Where it is, what is known of it, and what happened to it. A location's
   page says where it is under its name.

What a location holds is an area of its own, locations before items.

Actions on the page's subject live in the page header. Actions on one row
live on that row or on its page. Actions on many rows appear in the selection
bar while rows are selected. One short question opens under the button that
asks it, and a longer choice opens a sheet. Something that cannot be undone
opens a dialog. Everything else happens in place and reports with a toast.

## Adding to the layout

- A new page picks a template and adds a row here. If none fits,
  propose a new template here first.
- A new destination does not go in the bottom bar. It becomes a view, a
  section of settings, or an action in a page header.
- A new component is added here first, with its rules, built only from
  existing tokens.
- A new status, color meaning or text style is a change to this document,
  not to a page.
