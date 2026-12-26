# 0047: A photo comes with a preview, and answers are compressed

Status: Accepted. Amends [0044](0044-the-frame-stays-and-content-fades-in.md).

## Context

Away from home, over a VPN, a round trip takes 70 to 270ms. A location's page
showed its items' names, then a grid of empty tiles for up to two seconds
while their photos came one by one, each a request of its own. Only the large
photo on a page had something in its place, its smallest size, which was
another request.

The app's code and styles, 1.3 MB, were sent uncompressed.

## Decision

- A photo has a preview: at most 14 pixels on its longest edge, as WebP, about
  80 bytes. It is made when the photo is stored, and kept in the database.
- The app is given a photo as its address and its preview together, so the
  preview comes with the list that names the photo. It shows softened until
  the photo is read, which fades in over it.
- A photo the browser already has shows at once, with neither.
- History leaves the preview out. Undo makes it again from the photo's file.
- Claude is not sent previews.
- The server compresses everything but photos, fonts and other files that
  already are.

## Why

- With the list there is nothing more to wait for. The 160 pixel photos would
  each have been another request, so the empty tiles would have stayed.
- A preview has the photo's own shape, so a page makes the right room for it
  before it is read.
- An address and a preview in one value can't be passed on apart.
- Waiting for every photo and showing them together would make the first as
  late as the last.

## Cost

- The upgrade reads every photo once, some tens of milliseconds each.
- A list is longer by some 110 characters for each photo in it.
- A preview says nothing of what a thing is, only its colors.
