# 0031: Photos are served in three smaller sizes, and come with a preview

## Context

A stored photo is at most 2048 pixels on its longest edge and around 400 KB.
A tree row draws it 20 pixels wide and a list row 48, so reading whole photos
took tens of megabytes for one location's page. Away from home, over a VPN, a
round trip takes 70 to 270ms, so even small photos came one by one into a
grid of empty tiles.

The backend's rules say no caches.

## Decision

- `GET /api/attachments/{id}/file` takes an optional `width`: 160 for rows,
  640 for tiles, 1280 for a page. The photo keeps its shape, and one already
  narrower is served as it is.
- A size is made the first time it is asked for and kept under
  `photo-sizes/` in the data directory, outside `attachments/`. Backups and
  the export leave it out, and deleting the folder is always safe. This is
  the one exception to "no caches".
- A photo also has a preview: at most 14 pixels on its longest edge, as WebP,
  about 80 bytes. It is made when the photo is stored, and kept in the
  database.
- The app is given a photo as its address and its preview together, so the
  preview comes with the list that names the photo. It shows softened until
  the photo is read, which fades in over it. A photo the browser already has
  shows at once.
- History leaves the preview out. Undo makes it again from the photo's file.
  Claude is not sent previews.
- The server compresses everything but photos, fonts and other files that
  already are.

## Why

- A 160 pixel photo is about 12 KB, some thirty times smaller.
- Making a size when it is first shown needs no migration and no background
  worker.
- A stored photo never changes, so its sizes never go stale, which is what
  usually makes a cache hard to trust.
- Three fixed widths keep anyone from filling the disk by asking for others.
- A preview needs no request of its own, and has the photo's own shape, so a
  page makes the right room for it before the photo is read.
- An address and a preview in one value can't be passed on apart.
- Waiting for every photo and showing them together would make the first as
  late as the last.

## Cost

- The first person to open a page waits while its new photos are resized,
  some tens of milliseconds each.
- The sizes take up to a third more disk space than the photos alone.
- A list is longer by some 110 characters for each photo in it.
- A preview says nothing of what a thing is, only its colors.
