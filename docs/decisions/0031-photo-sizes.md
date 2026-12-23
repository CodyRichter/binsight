# 0031: Photos are served in three smaller sizes, kept on disk

Status: Accepted

## Context

Every place that showed a photo read the whole stored one, at most 2048
pixels on its longest edge and around 400 KB. A tree row draws it 20 pixels
wide and a list row 48, so one location's page could read tens of megabytes
to draw thumbnails, and the pictures arrived late and out of order.

The backend's rules say no caches.

## Decision

- `GET /api/attachments/{id}/file` takes an optional `width`: 160 for rows,
  640 for tiles, 1280 for a page. The photo keeps its shape, and one already
  narrower is served as it is.
- A size is made the first time it is asked for and kept under
  `photo-sizes/` in the data directory, outside `attachments/`.
- Backups and the export leave `photo-sizes/` out. Deleting the folder is
  always safe.
- This is the one exception to "no caches".

## Why

- A 160 pixel photo is about 12 KB, some thirty times smaller.
- Making a size when it is first shown covers the photos an install already
  has, with no migration and no background worker.
- A stored photo never changes, so its sizes never go stale, which is what
  usually makes a cache hard to trust.
- Three fixed widths keep anyone from filling the disk by asking for others.

## Cost

- The first person to open a page after an upgrade waits while its photos
  are resized, some tens of milliseconds each.
- The sizes take up to a third more disk space than the photos alone.
