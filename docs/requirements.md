BINSIGHT - REQUIREMENTS
=======================

Binsight is a self-hosted home inventory tracker built for one household.
It answers two questions: "do we own one?" and "where is it?"
This document covers what the app must do and have, not how to build it.


SCOPE
-----
- Tracks durable household things and where they are stored: tools, cables,
  electronics, documents, seasonal gear, spare parts, keepsakes.
- Also tracks non-food consumables (batteries, bulbs, filters, ink) as items
  with a count. Showing the count is supported; managing stock is not (see
  NON-GOALS).
- Food is not tracked. Grocy does that.
- One household, with an account for each person who uses it. See ACCESS.
- Open source on GitHub under AGPL-3.0, but designed for this household
  first. Features are not added just because other people might want them.


PRINCIPLES
----------
- Only a name is required. Every other field is optional and can be filled in
  later, and the app never nags for it.
- Phone first. Most use happens standing at a shelf holding a bin.
- Two taps for common actions: find, add, take, put back, update.
- Updating must be cheaper than not updating. If recording a change takes
  longer than making it, the data goes stale.
- Rough and right beats detailed and wrong. A bin with one photo and a
  one-line summary is a valid, complete record.
- Every item shows where it lives as a full path, e.g.
  Garage > Shelf 2 > Cables. An item's or a location's own page starts at
  the room, and at the site only when there is no room.
- You own the data: self-hosted, full export, nothing hidden in proprietary
  formats.
- When in doubt, leave it out. A new feature must make finding or updating
  faster, or it goes to NON-GOALS.


WHAT THE FIRST VERSION MUST NAIL
--------------------------------
Everything else in this document is secondary to these five flows:
1. Scan a bin label -> see what's in it.
2. Scan a bin label -> add things to it by name or photo.
3. Search for a thing -> see its full location path.
4. Take a thing or a whole bin, or put it back -> done in one tap from where
   it is listed. Move it -> two taps or two scans from its page.
5. Ask Claude any of the above through MCP.


PLACES
------
- Nested locations as deep as you need: Home > Room > Furniture/Zone > Shelf >
  Bin > Sub-bin.
- More than one top-level place: the home, a storage unit, a car, a relative's
  house. A new install starts with one named Home.
- A home with nothing stored in it yet offers common rooms, each added in one
  tap. After that they are offered where a location is added.
- The home page shows each room by photos of what is in it. On a computer the
  tree of every location sits beside it and beside each location and item;
  that is where locations are put in order.
- Location types (site, room, furniture, shelf, bin, drawer, box) with matching
  icons. A fixed built-in list, not user-defined. A new location's type is
  guessed from its name and can be picked before it is added, or changed
  later.
- Optional icon per location, picked from a built-in icon set, so a bakers
  rack can look like a rack. Without one, the type's icon shows.
- Drill-down pages for each location showing what's directly in it, what's in
  its children, and item counts.
- Tree view of the whole home with counts. Collapse or expand any branch;
  an open location lists the items kept in it.
- Moving a location moves everything inside it, e.g. moving a bin to another
  shelf. What is out stays out: only its home has moved.
- Taking a bin or a box takes everything inside it at once, e.g. a toolbox
  or a packed suitcase, and putting it back puts it all back, except what a
  person has.
- Optional photo per location, so "Shelf 2" is easy to recognize.
- Optional one-line contents summary per location ("spare network cables"),
  searchable, for bins not worth itemizing.
- Rename, merge or delete locations. Deleting asks where the contents
  should go.
- A location is not an item, but one worth tracking itself (a desk, a
  cabinet, an expensive toolbox) can have its own item, for its price,
  receipts, serial number and warranty. One tap makes it, named like the
  location and with a copy of its photo, or an item already made is used.
  It is shown on the location's page, not among its contents, and counts
  in the locations around it and in their insurance lists.


LABELS AND QR CODES
-------------------
- Every location has a label. Bins are the common case, but drawers,
  shelves and boxes work the same way.
- Every location has a short, readable code (e.g. K7Q-4MZ) from the moment
  it is made: six letters and digits, drawn at random. It is the location's
  address in the app, and is printed with its QR code so it can be read
  without scanning and typed into search, in any case and with or without
  the hyphen.
- A code never spells anything offensive; such codes are never drawn.
- Codes are permanent and never reused, even after a bin is deleted.
- The app's address is set once per install and treated as permanent. QR
  codes point at that address, so they are specific to each install.
- Scanning with the normal phone camera opens the location's page directly.
  No app install.
- Each label is a 3x2-inch landscape image (QR code, the location's name and
  the readable code), drawn light on ink so thermal label printers print it
  evenly. After a rename an old label still scans, and shows the old name
  until it is printed again. Emoji are left out of the name, and a name in
  letters the label's font lacks prints as "Binsight".
- The label sheet prints the labels of a location and everything inside it
  on ordinary paper, ten to a sheet at full size, to cut out and tape on.
  Bins and boxes are picked at first, and any label can be picked or left
  out. "Print on paper" under a location's label opens it with only that
  label picked.
- A label can also be printed on a label printer, one at a time, through
  labelqueue. An admin connects it in settings by its address, which is saved
  only if labelqueue answers there. Settings shows whether it answers now,
  and prints a test label.
- The page after a scan shows contents, quick add, "take out" and "put back"
  on every item, and "take out" and "move" for the bin itself.
- Scan-to-move from inside the app: pick an item or scan a bin, then scan
  the destination.
- Download a label's image again at any time to replace a damaged one. The
  code does not change.
- Items do not get their own labels. Items are found by search or by
  opening their bin.


ITEMS
-----
- Core fields: name, photos, location, quantity, category, tags, notes.
- Optional details: brand, model, serial number, purchase date, price,
  store/order link.
- Price is what one costs new: what was paid, or what it sells for. It is
  written once and never refreshed.
- Warranty: its end date and status.
- Attachments: receipts, manuals, warranty documents, links.
- Photos are taken straight from the phone camera in the add flow. A photo
  alone, with the name filled in afterwards, is an acceptable way to add.
- A photo is shown whole, whatever its shape. It can be replaced in one step,
  opened at full size and downloaded, and any of an item's photos can be made
  its main one. Its colors show, blurred, until it has loaded.
- Quantity or individually tracked: "12x AA batteries" vs. "Drill, serial
  123."
- Quantity is a plain count with one-tap +/- on the item and in lists. It may
  be approximate. Used for consumables as well as multiples.
- Tags and notes carry any extra detail (connector type, cable length,
  battery size). No custom fields in the first version.
- Status: in place, out, missing, sold, given away, thrown away. Items with
  an ended status move to an archive, not deleted.
- "Out" is one status for anything away from its place and coming back: in
  use, on a trip, or lent. It shows since when, and may name who has it.
- An item keeps its home location while it is out or missing, so it's clear
  where it goes back to.
- Duplicate an item to quickly add similar things.
- Item history: created, edited, every move, taken and put back. An item's page
  shows who added it and who changed it last, with their photo.


ADDING AND UPDATING QUICKLY
---------------------------
- Quick add from anywhere with just a name. It goes into the current bin, or
  with no location yet if there isn't one.
- Batch add: after scanning a bin, type, dictate or paste several item names
  one per line.
- Photo-only add: snap several photos in a row, each becomes an item in the
  current bin, named later. A name typed before or after a photo is that
  item's name.
- A "Needs details" view of items missing a name or location, with a count
  over Views while there are any. An unnamed item is named under its photo, one
  after another, and an unplaced one goes to the last place used in one tap.
  Missing photos, categories and other optional fields never put an item in
  it.
- Inline editing on lists and item pages. No separate edit forms.
- Bulk edit: select many items, then move, tag, change category or change
  status in one step.
- Undo for recent actions. Deleted items can be restored.
- Smart defaults: remember the last location and category used. Suggest tags
  and existing item names as you type, to avoid near-duplicates.
- Adding something that looks like an existing item offers "add to existing
  quantity" instead of creating a duplicate.


KEEPING IT TRUE
---------------
The features that stop the data going stale.
- "I've got it": from any list or search result, one tap takes an item, and
  one tap puts it back.
- The home page shows what is out and since when, so something forgotten
  shows itself. When nothing is out it shows nothing.
- "It's not there": an item's page marks it missing. Once it turns up, put
  it back, or move it to where it is now.
- No scheduled audits, streaks or nagging.


SEARCH
------
- One global search box on every page.
- Searches names, brand/model, serial numbers, notes, tags, the names of
  people who have an item, location names, location summaries and label
  codes.
- Fuzzy and typo-tolerant, matching words in any order (e.g. "hdmi adapter"
  finds "USB-C to HDMI adapter").
- Results show the location path and a thumbnail, and you can act on them
  right there: take or put back in one tap, or select several to move, tag
  or change.
- Filters: location (including everything under it), category, tag, status,
  warranty status.
- Instant results as you type.
- A search with no results offers to add the item right there.


VIEWS ACROSS THE WHOLE HOME
---------------------------
- By category or tag regardless of location: all cables, all chargers, all
  tools, all documents.
- Built-in views:
    - Needs details
    - Out
    - Missing
    - Warranty expiring soon
    - Recently added
    - Recently moved
    - Possible duplicates
- Counts on every view, at a glance.


LIFE OF AN ITEM
---------------
- Take out: it's out and coming back. Lending is taking it out with the name
  of who has it. No due dates, no borrower records.
- Put back: it's home again. The Out view puts everything back at once,
  except what a person has.
- Move: it lives here now, even if it was out or missing.
- Past times out are in each item's history.
- Retire items no longer owned (sold, given away, thrown away) with a date.
  They stay searchable in the archive, and can be restored.


MCP
---
Claude should be able to do everything you can do, through tools:
- Find: search, "where is X," list a location's contents, run a view.
- Add: add an item, add several items, create a location or bin.
- Change: edit an item, edit several at once each in its own way, move an
  item, move a bin, change quantity, take things or a whole bin, put them
  back, change status.
- Organize: tag, recategorize, merge duplicates.
- Attach: attach a file or link to an item. Claude sends a photo or file to
  a short-lived upload address, not inside the tool call, so one upload can
  go on several items.
- Import: add many items with their details and photos from one upload,
  after a preview that says which may be in the home already. The
  `add-from-photos` skill does this from photos of a drawer or shelf, gives
  the locations it adds to a fitting icon if they have none, and gives items
  that are in the home already a cropped photo of their own.

Also:
- Answers include the full location path and the label code or link.
- Deleting, merging, retiring, importing and moving many items at once need
  confirmation. Taking things, putting them back, marking them missing, and
  updating, tagging or recategorizing many items happen at once, and can be
  undone.
- Answers are short: a list says what each thing is and where, and the rest
  is there when asked for.
- MCP access has its own credential that can be revoked without affecting
  the app login.
- Claude connects from Claude Code or Claude Desktop on a device that can
  already reach the app. Codex, Antigravity and any other AI Agent that can
  send a bearer token connect the same way.
- Adding an AI Agent gives what connects Claude Code, Codex or Antigravity,
  ready to paste, and the address and secret for any other. It shows when the
  AI Agent has connected.
- Each AI Agent, such as Claude Code, has its own MCP credential. It belongs
  to an account, so history says whose agent made a change. It stops working
  while the account is disabled, and shows when it was last used.
- Every account adds AI Agents for itself and no one else, an admin's
  included, and sees and revokes its own. An admin also sees and revokes
  everyone's.
- The history records who made each change: the account that made it in the
  app, or an AI Agent through MCP.
- An AI Agent sees and can do exactly what its account can, and Settings says
  what that is. A View account's changes nothing and is not told private
  details, and import, export and backups need an Admin's. It can't manage
  accounts or MCP credentials, or set the print address.
- Natural questions should work: "Do I already own a multimeter?", "What's in
  the garage bins?", "Put the new drill in K7Q-4MZ.", "How many AA
  batteries do we have?", "I'm packing the camera and both chargers.", "I'm home,
  everything's back."


IMPORT, EXPORT, REPORTS
-----------------------
- Export everything as CSV/JSON, with photos and attachments as a zip.
- Import from CSV, or from a zip of a CSV and a photo for each item.
- Scheduled backups, and a documented restore.
- Insurance export: a list of items with photos, serial numbers, prices and
  receipts, for the whole home or one location. Uses whatever has been
  entered; nothing is required for it.
- A printable contents sheet per location or bin.


ACCESS
------
- Each person has an account: a username and a password. No email, and
  nothing to verify. The first account, made on a new install's first visit,
  is an admin; admins make the others.
- An admin adds someone with a username and a role, and gets a password link
  to send them. They choose their own password with it. It works once, for up
  to 7 days. A forgotten password is reset with the same kind of link.
- An account can have a display name and a photo, which history and Settings show in
  place of the username. Its owner sets them, and so can an admin. Neither is
  required.
- Admins can disable an account, which signs it out and keeps it out until it
  is enabled, and delete one for good. There is always an admin who can sign
  in.
- Everyone can see the devices they are signed in on, and sign one out.
- An admin who is locked out can get a password link from the server.
- Every account has one of three fixed roles:
    - View: sees what is in the home and where, but changes nothing. Prices,
      serial numbers, order links, files, history and the insurance list are
      left out.
    - Edit: also sees those, and adds, changes, moves and deletes things in the home.
    - Admin: also manages accounts, backups, import and export, and can revoke
      anyone's AI Agents.
- Nothing in the home is shown without signing in. Scanning a label signed
  out asks for an account, then opens the bin.
- After several wrong passwords in a row, a username gets one try a minute.
- Login session that stays signed in on your phone, so you aren't logging in
  every scan.
- Works behind the home lab's existing access layer (Teleport or LAN). The
  app is not designed to be exposed directly to the internet.


EXPERIENCE AND QUALITY
----------------------
- Installable on your phone's home screen, with shortcuts to Scan, Add and
  Search, and fast on mobile.
- Dark mode.
- Large touch targets for one-handed use at a shelf.
- Works over Teleport or the LAN. It needs a connection to the home lab;
  there is no offline use (see LATER). Without one, opening Binsight or
  scanning a label says that it can't be reached, and opens what was asked for
  once it can. A page already open keeps what it has loaded, and says so.
- Fast at a few thousand items: pages and search feel instant.
- Accessible: works with the keyboard and screen readers.
- Simple to run: one service, one place where all data lives, no required
  cloud services or internet access, sensible defaults with little
  configuration.
- Upgrades never lose data or invalidate printed labels.


NON-GOALS
---------
Things Binsight deliberately does not do.
- Food, pantry, recipes, meal planning, expiry dates. That's Grocy.
- Stock management: low-stock alerts, minimum quantities, shopping lists,
  consumption logs, reorder links. Counts are shown, not managed.
- Maintenance scheduling and recurring reminders (replace the filter, test
  the smoke detector). That's Grocy chores or Home Assistant.
- Financial tracking: current value, depreciation, value totals by location
  or category, value over time, "most valuable" views. An item's price is
  what one costs new, not what a used one is worth.
- Multi-household, multi-tenant, public sign-up. Custom roles, or
  permissions per location or per item.
- Public or read-only share links. Access goes through the home lab's access
  layer; to share a bin's contents, print or export its contents sheet.
- A native mobile app. The installable web app is the only client.
- Barcode/UPC scanning with product lookup. Most household things have no
  useful barcode by the time they are stored.
- Floor plans, maps, 3D or visual room layouts. The tree and paths are
  enough.
- User-defined location types, workflows, statuses or dashboards.
- Hand-maintained synonym lists. Fuzzy search and Claude cover this.
- Tracking where an item that is out is right now. Out says it left, when,
  and maybe who has it; taking and putting back stay optional and manual.
- Trips, packing lists and places outside the home. What is out is the list.
- Saved searches and links between items. Nobody used them (decision 0030).
- Return windows and return dates.
- Per-item labels and asset tags.
- Lending management: due dates, overdue tracking, borrower pages.
- Gamification, streaks, audit schedules or completeness scores.
- Confirming a location's contents: "contents checked", check mode and
  last-checked dates. Nobody does it unprompted (decision 0020).
- Importers for other inventory apps. CSV, alone or zipped with photos, is
  the one import path.


LATER
-----
Not ruled out, but not part of the first version.
- Vision in the app itself: photo -> named item, and bin/shelf photos that
  show what changed.
- Searching the text inside attachments.
- Order-email import.
- Fetching manuals and warranty terms automatically.
- NFC tags as an alternative to QR codes.
- Home Assistant hooks.
- Keyboard shortcuts and a command palette on desktop.
- Notifications: a periodic digest of warranties about to end. Until then the
  built-in view shows the same information.
- Label-printer sizes other than 3x2, and sticker-sheet templates.
- Custom fields per category.
- Working without a connection: recently viewed bins stay readable, and
  changes are saved and sent when the connection comes back.
- Asking Claude from the phone app or claude.ai, which needs the MCP server
  to be reachable from the internet.
