# 0040: A location's page is two areas: what it is, and what is inside it

## Context

A location's page is mostly photos of what is inside it, and the location has
a photo, details and controls of its own. Mixed together, the owner could not
tell which photo and which details were the location's, and the ways to add
something stood in opposite corners, one looking like the things it stood
among.

## Decision

- What the location is sits together at the left: its name, the path to it,
  what is done to it, its photo, its details. What is inside sits at the right
  on `ground`, with its own heading.
- The name keeps the top left, with a photo or without. Under it is the path
  from the room down to the parent, every step a link. It starts at the site
  when there is no room. A room and a site have none.
- The controls are words at every width, and More is its icon. "Track as an
  item" is only in More.
- The code is not in the header. The label under "Label" shows it. A deleted
  location has no "Label", so its code stays beside its name.
- One row between the "Inside" heading and the tiles adds everything: a field
  for items with the camera in it, then "Add location" on the types that
  mostly hold locations. The tiles are only what is inside.
- A photo takes the name in the field. With none, its item is added at once
  and the field asks for its name. "Skip", or another photo, leaves it
  without one.
- A likely duplicate and a pasted list lie over the tiles. What was just added
  comes first among its kind.
- On a narrow page the photo is small across from the name, and two tabs
  show Inside or Details, Inside first.

## Why

- Each area answers one question: what is this, and what is in it? A second
  background says which photo is the location's own, without a box.
- Read from the left, the location pane, the location and its contents go
  from where, to what, to what is in it.
- A path reads the same way on an item's page and a location's.
- A code is for matching a sticker, and scanning the sticker already opens
  the page.
- Adding an item and adding a location are one question, asked in one place,
  and a photo and a name make one item, whichever comes first.
- Tabs keep adding an item in sight after a scan, however many details there
  are.

## Cost

- On a phone the details are a tap away instead of further down.
- A location with no photo or details leaves the left area mostly empty.
- Seeing a location's code, tracking it as an item and attaching a file to it
  each take one more tap.
- Rooms of the same name in two sites look alike on their own pages.
- "Add location" is hidden on a phone while a photo is being named, so the
  field has the whole width.
