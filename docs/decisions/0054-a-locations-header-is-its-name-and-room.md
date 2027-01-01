# 0054: A location's header is its name, its path from the room and its controls

Status: Accepted. Amends [0040](0040-a-location-is-two-areas.md).

## Context

The owner found a location's header cluttered. Under the name came a
sentence, "Lives in Shelf 2, Garage, Home", then the code as a chip, four
buttons with an icon over each word, and two buttons for adding details. The
path read nearest first, so it did not say which part was the room, while an
item's page reads from the room down.

## Decision

- Under the name is the path from the room down to the parent, with the
  room's icon and every step a link. It starts at the site when there is no
  room. A room and a site have none.
- The code is not in the header. The label under "Label" shows it. A deleted
  location has no "Label", so its code stays beside its name.
- The controls are words at every width, and More is its icon.
- "Track as an item" is only in More.

## Why

- A path reads the same way on an item's page and a location's.
- A code is for matching a sticker, and scanning the sticker already opens
  the page.
- The header is the same on a phone and a computer.

## Cost

- Seeing a location's code, and tracking it as an item, each take one more
  tap.
- Rooms of the same name in two sites look alike on their own pages.
