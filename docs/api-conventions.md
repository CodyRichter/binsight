# API conventions

The rules every route and MCP tool follows. For one action, see:

- `/api/docs` in a running app, for the fields a route takes and returns
- the tool's description in `backend/app/mcp/`, for what the action does and
  when it is refused
- the [data model](data-model.md), for what it does to the data

## Addresses

- The API is under `/api`, with no version, since the frontend and backend
  ship together. The MCP server is at `/mcp`. Every other path is the frontend.
- Paths are plural nouns in kebab-case, with no trailing slash:
  `/api/locations`.
- An action that is not a plain create, read, change or delete is a verb under
  the record: `POST /api/items/{id}/move`.

| Method | Use |
| --- | --- |
| `GET` | Read. Never changes anything. |
| `POST` | Create, or perform a named action. |
| `PATCH` | Change some fields. A field left out stays as it is, and `null` clears it. |
| `DELETE` | Delete. Items and locations can be restored; accounts can't. |

## Who may call a route

`ROUTERS_BY_ROLE` in `backend/app/main.py` puts each route in one group
([decision 0022](decisions/0022-accounts-and-roles.md)). Each
role can do everything the ones before it can.

- **Anyone:** signing in, choosing a password with a password link, sending a
  file to an upload address, and a label's image. The link and the address are
  secrets in themselves
- **Viewer:** reading the home without its private details, accounts' photos,
  and their own password, name, photo, devices and MCP credentials
- **Editor:** private details, files, history, the insurance list, every
  change to the home, undo, and printing a label or
  checking the label printer
- **Admin:** accounts, everyone's MCP credentials, backups, import, export and
  setting the print address

For someone not signed in, an item's `serial_number`, `price_cents` and
`order_link` are `null`, and its attachments are photos only.

The login session is a cookie the browser sends itself. A write sent from
another site is refused with 403 `cross_site_request`, and there is no CORS.

## Data

- JSON, with `snake_case` field names.
- Identifiers are opaque strings. Don't build, parse or sort them.
- Times are UTC, such as `2026-11-15T21:52:00Z`. Dates are `YYYY-MM-DD`.
- Money is a whole number of cents, in a field ending `_cents`.
- A missing value is `null`, never an empty string or a missing key.
- An item always comes with its `path`.

The frontend's types in `frontend/src/types/api.generated.ts` are generated
from the routes. Run `npm run generate:types` after changing one.

## Lists

A list takes `?limit=` (50 by default, 200 at most) and `?cursor=`, and answers
with `{"items": [...], "next_cursor": "..."}`. `next_cursor` is `null` on the
last page.

Four come whole: the location tree, the insurance list, a contents sheet and
the backups.

## Errors

```json
{
  "error": {
    "code": "location_has_contents",
    "message": "Move or reassign this location's contents before deleting it.",
    "details": {}
  }
}
```

The frontend and Claude act on `code`, so change both when you change one.
`message` is a sentence the owner can read. `details` holds anything specific
to the code, such as which fields failed.

| Status | Meaning |
| --- | --- |
| 400 | The page marker is not valid |
| 401 | Not signed in, or a wrong password or credential |
| 403 | The role doesn't allow it, or it came from another site |
| 404 | No such record |
| 409 | It conflicts with how things are now |
| 422 | A field or file is not valid |
| 429 | Too many wrong passwords in a row for a username |
| 502 | The label printer didn't take the label |

## Changes

- A change to the home answers with a `history_entry_id`. Accounts,
  credentials, backups, uploads and printing are not changes to the home and
  are not in history.
- History records who made a change from how they signed in, never from the
  request.
- A move, tag, category, status or reorder that would change nothing is
  refused with 409, such as `already_there`.
- A deleted item or location is left out of every list, count and search. Its
  own address still answers, with `deleted_at` set. Changing it is refused with
  `item_deleted` or `location_deleted`.
- The bulk routes take 1 to 500 `item_ids` and make one history entry. An
  unknown or deleted item refuses the whole batch, and `details.item_id` says
  which. Items that are already as asked are skipped. `update_items` instead
  takes 1 to 100 `items`, each an `item_id` with `changes` of its own.
- An item's history gives each entry with only the changes to that item and
  its attachments, though the entry may have changed other things too. `name`
  and `photo_url` are the account's as they are now, and null once it is gone.

`POST /api/history/{entry_id}/undo` reverses a change. It covers everything
except another undo. It is refused with `already_undone`, or with
`changed_since` when something it would put back has changed again, or a
location it would remove has something in it.

## Files

| | Types | Largest |
| --- | --- | --- |
| Photo | JPEG, PNG, WebP | 20 MB |
| File | PDF, JPEG, PNG, WebP | 50 MB |
| Import | CSV in UTF-8 | 5 MB |
| Import with photos | Zip | 50 MB |

A photo's or file's type is judged from its bytes, not its name. All of them
are sent as `multipart/form-data`.

An import needs a header row and a `name` column. The other columns are
`quantity`, `location`, `category`, `tags` (separated by `;`), `notes`,
`brand`, `model`, `serial_number`, `purchase_date`, `price` (such as `12.50`),
`order_link`, `warranty_ends`, `status`, `out_with` and `photo`. A `location`
is a path such as `Garage > Shelf 3 > Bin 7`, and any part that doesn't exist
is made.
Any other column, or one bad row, refuses the whole file, and `details.rows`
lists the rows to fix.

To import photos, send a zip with the CSV as `items.csv` at its top level.
`photo` is a photo's name in that zip, such as `photos/07.jpg`, and rows may
share one ([decision 0041](decisions/0041-import-a-zip-with-photos.md)).

An export is a zip with `binsight.json`, which holds everything, `items.csv`
in the import's columns but `photo`, `locations.csv`, and every photo and
file. Items with no name are only in `binsight.json`, since an import would
refuse them.

## MCP tools

- Each user action has one tool, with the same `verb_noun` name as its route's
  operation, calling the same service function. `test_parity.py` checks this
  and lists the routes that have no tool, such as signing in and accounts.
- A client sends an MCP credential as a bearer token
  ([decision 0010](decisions/0010-mcp-access.md)). Without a current one, it
  gets 401 `invalid_mcp_credential`. There is no OAuth, so a client that looks
  for it under `/.well-known/` gets 404.
- A credential works only while its account is enabled, and its answers leave
  out what that account can't see
  ([decision 0010](decisions/0010-mcp-access.md)). A tool
  needs the role that the route of the same name does, so import, export and
  backups need an Admin account's credential
  ([decision 0022](decisions/0022-accounts-and-roles.md)).
- Tools use the API's field names and error codes. A location can be given by
  its code, in any case and with or without the hyphen.
- Items and locations are answered in short, in the shapes in
  `app/mcp/answers.py`: `path` is one line, such as `Garage > Shelf 3`, and a
  field left out is empty. A photo is its address alone, as `photo_url`,
  without the preview the app gets with it
  ([decision 0042](decisions/0042-short-answers-for-claude.md),
  [decision 0031](decisions/0031-photo-sizes-and-previews.md)).
- To send a photo or file, Claude calls `create_upload`, sends the file to the
  address it gets, and passes the `upload_id` to the next tool
  ([decision 0025](decisions/0025-mcp-uploads-by-link.md)).
- Tools that delete, merge, import, retire items or move many at once ask
  first. The first call changes nothing and returns a preview with a
  `confirmation_token`. The second call sends the same inputs with the token,
  which works once, for ten minutes.
- Taking things, putting them back, marking them missing, and adding,
  updating, tagging or recategorizing several happen at once, since undo
  reverses them ([decision 0029](decisions/0029-out-take-and-put-back.md),
  [decision 0042](decisions/0042-short-answers-for-claude.md)).
