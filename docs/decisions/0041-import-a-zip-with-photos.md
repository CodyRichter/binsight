# 0041: An import can be a zip with a photo for each item

Status: Accepted. Amends [0025](0025-mcp-uploads-by-link.md), whose uploads
held one photo or file each.

## Context

Claude adds a drawer's worth of things from a photo of it, each with its own
cropped picture. With one upload and one tool call per photo, 50 items took
103 tool calls: two to import the details, one to look up the new items, and
two for each photo. The details and the photos were also separate changes,
so a run that stopped halfway left items without pictures.

## Decision

- An import is a CSV file, as before, or a zip of at most 50 MB with
  `items.csv` at its top level and photos beside it. A `photo` column names
  each row's photo in the zip.
- `import_items` takes the CSV as text, or the `upload_id` of either kind of
  file. The app's import takes either kind too.
- Items, photos and locations are added as one change, or not at all.
- The preview lists possible duplicates: items already in the home with a
  row's name, or its brand and model.
- The export's `items.csv` has no `photo` column.

## Why

- Any number of items takes one upload and two calls, and the details are
  sent once instead of twice.
- One Undo takes back everything the import added.
- Checking for duplicates in the preview saves a search for every item.
- An exported `items.csv` that named photos could not be imported without
  the rest of the zip.

## Cost

- Importing with photos needs a client that can make a zip and send it, as
  uploads already did.
- A home's whole export is often larger than 50 MB, and its photos are not
  named in its `items.csv`, so importing one does not bring photos back. A
  backup does.
