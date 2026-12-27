# Data model

What Binsight stores and the rules that always hold. Terms are defined in the
[glossary](glossary.md). This is the shape of the data, not a database
schema; column types and indexes are decided when each table is built.

## Overview

```
Location ──parent──> Location          (a tree; sites have no parent)
Item ──home location──> Location       (optional; none means inbox)
Item ──own item of──> Location         (optional; at most one item per location)
Item ──0..1──> Category
Item <──many──> Tag
Attachment ──> Item or Location
HistoryEntry ──> any of the above
```

## Shared rules

- Every record has an identifier that is a random opaque string. Identifiers
  are never sequential and never reused, and only a location's is shown to
  the owner: it is the location's code.
- Every record has `created_at` and `updated_at`, stored in UTC.
- Items and locations are never physically removed. Deleting sets
  `deleted_at`; restoring clears it.
- Every create, update, move, delete and restore writes a history entry in
  the same transaction.

## Location

| Field        | Notes                                                       |
| ------------ | ----------------------------------------------------------- |
| `id`         | The location's code. See below.                             |
| `name`       | Required.                                                   |
| `type`       | One of the fixed location types. Required.                  |
| `parent`     | Another location, or none for a site.                       |
| `summary`    | Optional one line.                                          |
| `icon`       | Optional. The name of a built-in icon; none means the type's icon. |
| `position`   | Order among its siblings. A new location goes last.         |
| `deleted_at` | Set when deleted.                                           |

Rules:

- A location with no parent has type `site`, and only sites have no parent.
  So a site's type never changes, and no other location becomes a site.
- Changing a location's type or icon changes nothing beneath it.
- The tree has no cycles: a location cannot be moved into itself or anything
  beneath it.
- Moving a location changes only its `parent`. Everything beneath it moves
  with it and nothing beneath it is rewritten.
- Sibling names need not be unique. Paths are for people; identity is the
  identifier.
- Deleting a location requires choosing where its items and child locations
  go. A location is never deleted with contents still in it.
- Merging location A into B moves A's items and children to B, then
  deletes A. A keeps its code.
- Deleting or merging moves every item in the location that is not
  deleted, archived ones included. Deleted items stay with the deleted
  location, and are restored only once it is. Archived items in an empty
  location deleted without a destination keep it as their home, for the
  record.
- A deleted location is restored empty, under its old parent, and only
  while that parent is not deleted.

## Code

A location's identifier is its code. The label is that code printed with
its QR code and the location's name; it is not stored.

- A code is six characters from A–Z and 0–9, written with a hyphen after
  the third (`K7Q-4MZ`), drawn at random when the location is made.
- A code is drawn again if it spells a word on the blocklist, read as
  written or with digits taken as letters (`0` as O, `1` as I or L, `3` as
  E, `4` as A, `5` as S, `7` as T, `8` as B), or if a location already has
  it.
- A code is never reused, including after its location is deleted or
  merged; the label of a deleted location opens it, marked deleted.
- Codes are matched without regard to letter case or the hyphen, so typing
  `k7q4mz` finds `K7Q-4MZ`. Six letters typed as a name, such as `Garage`,
  are a code only where they name a location that exists.

## Item

| Field               | Notes                                                |
| ------------------- | ---------------------------------------------------- |
| `name`              | See the rule below.                                  |
| `quantity`          | Whole number, 1 by default, never negative.          |
| `home_location`     | A location, or none.                                 |
| `own_item_of`       | A location this item is itself (its own item), or none. Always its home location. |
| `status`            | `in_place` by default.                               |
| `out_with`          | Who has it: a name, or none. Only while status is `out`. |
| `out_at`            | When it was taken, or given to whoever has it. Only while status is `out`; none for what was in use before taking existed. |
| `category`          | At most one.                                         |
| `notes`             | Free text.                                           |
| `brand`, `model`, `serial_number` | Optional.                              |
| `purchase_date`, `price_cents`, `order_link` | Optional. Price is in the install's one currency; the link is http(s). |
| `warranty_ends`     | Optional date.                                       |
| `retired_at`        | When status became sold, given away or thrown away.  |
| `deleted_at`        | Set when deleted.                                    |

Rules:

- An item needs a name, or at least one photo standing in for the name until
  it is given one. Nothing else is ever required.
- An item is in the **inbox** when it has no name or no home location.
- An item is in the **archive** when its status is `sold`, `given_away` or
  `thrown_away`. Archived items keep their last home location for the record
  but do not count toward that location's contents.
- Taking an item sets status to `out` and `out_at` to that moment. Leaving
  `out` clears `out_with` and `out_at`. Naming someone for an item already
  out sets `out_at` again; taking it again without a name changes nothing.
- Entering the archive sets `retired_at` to the moment it happened; moving
  between archive statuses keeps it, and leaving the archive clears it.
- An archived item cannot be taken or marked missing; it is put back in
  place first.
- Changing status never clears `home_location`.
- Moving an item that is `out` or `missing` also sets it `in_place`, in the
  same change. It may be moved to the home it already has. Moving a
  location changes no item's status.
- Taking a location takes every item in it and beneath it that is
  `in_place`, its own item included. Putting a location back puts back every
  one that is `out` with no `out_with`: whatever a person has stays out.
- A location has at most one own item. Making one ("track as an item")
  adds an item named like the location, at home in it, with a copy of its
  photo, as one `item.created` entry. Making an existing item a location's
  own item moves it there in the same change; ending it leaves the item
  where it is.
- The own item is not among its location's contents: it is left out of
  the location's items and its count, but counts in every location around
  it, and in insurance lists.
- An item stops being its location's own item when it moves elsewhere
  (moved or bulk moved), is deleted or is merged
  into another item, in that same change, so Undo makes it so again.
  Archiving keeps it.
- Merging a location takes its own item along, as the other location's own
  item when that one has none. Deleting a location moves its own item with
  its contents, or, when nothing else moves, to the location around it (the
  inbox for a site), and it is no longer an own item.
- Individually tracked things (a drill with a serial number) are items with
  quantity 1. There is no separate kind of item.
- A duplicate is a new item with quantity 1 and the original's name, home,
  category, tags, brand, model, notes, purchase date, price, order link and
  warranty end. Its history entry is `item.created`.
- Merging an item into another adds its quantity to the other's, joins
  their tags, and copies each detail the other has empty; the other's own
  values win. Its attachments move to the other after the other's own. It is
  then deleted. All of it is one `item.merged` entry, undone in one step.

## Category and tag

- A category has a unique name, ignoring case. Setting an item's category
  by a new name makes it. Only categories that an item has are listed, so
  one nothing uses any more is not offered. Deleting one leaves its items
  with no category.
- A tag is just its name, lower-cased, stored as a row joining it to the
  item, with no identifier of its own. A tag exists while at least one item
  has it.

## Attachment

| Field          | Notes                                                         |
| -------------- | ------------------------------------------------------------- |
| `owner`        | Exactly one item or one location (`item_id` or `location_id`). |
| `kind`         | `photo`, `file` or `link` (a web link).                       |
| `path`         | For photos and files: where it sits in the data directory.    |
| `url`          | For web links, and only for them.                             |
| `filename`     | The original name, or a web link's name, for display.         |
| `content_type` | For photos and files: `image/jpeg`, `image/png`, `image/webp` or `application/pdf`. |
| `size`         | For photos and files: bytes on disk.                          |
| `preview`      | For photos: a few blurred pixels as a WebP `data:` address, shown until the photo is read. Not in history. |
| `position`     | Order among the owner's attachments. The first photo is the main one. |

- File bytes live on disk in the data directory, never in the database.
- A photo is stored as JPEG under `attachments/`, turned upright from its
  orientation tag, at most 2048 pixels on its longest edge, and without its
  metadata, so it never carries where it was taken. Copies 160, 640 and
  1280 pixels wide are made under `photo-sizes/` as they are first shown.
- A file is a PDF, JPEG, PNG or WebP, judged by its bytes, at most 50 MB,
  and stored exactly as sent. It has no type of its own: its filename says
  whether it is a receipt, a manual or a warranty document.
- Locations take one photo and nothing else; a new one takes the old one's
  place.
- Replacing an item's photo gives the new one its position. Making a photo the
  main one puts it before the others, so a position can be negative.
- Removing an attachment deletes its record but leaves its file on disk, so
  Undo can bring it back. An unnamed item's only photo can't be removed.

## History entry

| Field       | Notes                                                        |
| ----------- | ------------------------------------------------------------ |
| `at`        | When.                                                        |
| `actor`     | `app` or `mcp`.                                              |
| `username`  | The account that made the change or, for `mcp`, whose Claude did, kept as text so it outlives the account. Null for `mcp` from before credentials belonged to accounts, where there was more than one account to choose from ([decision 0051](decisions/0051-old-changes-by-claude-get-a-person.md)). |
| `action`    | What happened, e.g. `item.moved`, `location.merged`.         |
| `changes`   | One per record changed: the record, and its changed fields' values before and after. |
| `undone_by` | The history entry that reversed this one, if any.            |

- History is append-only. Undo adds a new entry; it never edits or removes
  an old one.
- One user action is one history entry, even when it touches many records
  (a bulk move), so it can be undone in one step.
- When undo is allowed and when it is refused is in
  [decision 0009](decisions/0009-transactions-and-history.md).

## Export

- The export holds every stored row of the home's tables, and leaves out
  accounts, login sessions, password links, MCP credentials, confirmations and
  uploads: they are secrets for signing in, not the household's things.
- An import only adds: it makes items and the locations they name, never
  changes or removes what is there.

## Accounts and access

| Field           | Notes                                                    |
| --------------- | -------------------------------------------------------- |
| `username`      | Required, unique, 1 to 40 letters, digits, `.`, `_` or `-`. Stored lower-cased, so signing in ignores case. |
| `name`          | Optional, 1 to 80 characters. What the person is called wherever they are shown; the username where there is none. |
| `photo_id`      | Optional. Names the photo's JPEG in `attachments/`, so backups hold it. Every new photo gets a new one. |
| `photo_preview` | Of the photo, as an attachment's `preview`.              |
| `password_hash` | scrypt, with its salt and cost. Null until its owner chooses a password. |
| `role`          | `viewer`, `editor` or `admin`.                           |
| `disabled_at`   | When an admin disabled it. Null while it can be used.    |

- The first account is made on the first visit to a new install, and is an
  admin. The site Home is made with it. Admins make every other account.
- There is always at least one admin who can sign in, so has a password and
  is not disabled: the last one can be neither demoted, disabled nor deleted.
- A name or a photo is changed by the account's owner or an admin, and is not
  in history. Replacing or removing a photo, or deleting the account, deletes
  the file.
- Deleting or disabling an account ends its login sessions and its password
  link. Setting its password ends both too, but for the login session of the
  device that set it.
  The role is read on every request, so a change takes effect at once.
- A password link belongs to one account, which has one at most. It is a
  random secret stored as a hash, and expires 7 days after it is made. It is
  deleted when a password is set
  ([decision 0048](decisions/0048-accounts-start-with-a-password-link.md)).
- A login session belongs to one account. It is a random secret held in a
  cookie and stored as a hash.
  Nothing is signed, so an install has no session secret to configure.
- A login session keeps the name of its device, such as "Safari on iPhone",
  and when it was last used, noted at most once an hour.
- An MCP credential belongs to one account, and works only while that account
  is enabled and is an editor or admin
  ([decision 0049](decisions/0049-a-credential-acts-for-a-person.md)).
  Deleting the account deletes it.
- It has a required name, such as "Claude Desktop", so it
  can be told apart when revoking it, and when it was last used. Its secret is stored as a hash with a
  created time and a revoked time, and is shown once, when created.

## Install settings

One row of settings an admin keeps for the whole install.

| Field           | Notes                                                    |
| --------------- | -------------------------------------------------------- |
| `print_address` | Optional. The `http` or `https` address, at most 500 characters, where labelqueue is ([decision 0038](decisions/0038-label-printers-through-labelqueue.md)). |

## Confirmation

- Stored when an MCP tool returns a preview: the tool, its exact inputs, a
  token stored as a hash, and when it expires (ten minutes after it is
  made).
- A confirmation is used once, and only for the same tool with the same
  inputs.

## Upload

- Stored when `create_upload` hands out an upload address: a token stored as
  a hash, when it expires (an hour after it is made), and, once the file is
  sent, its path under `uploads/` in the data directory and its size
  ([decision 0025](decisions/0025-mcp-uploads-by-link.md)).
- A file is sent to an upload once; the upload is then used by any number
  of tool calls until it expires. Expired uploads and their files are
  deleted when the next one is created.
