# 0055: One row above the tiles adds to a location

Status: Accepted. Amends [0032](0032-one-surface-and-photos-lead.md),
[0036](0036-next-step-is-a-button.md) and
[0040](0040-a-location-is-two-areas.md).

## Context

The first tile on a location's page added items: a camera where a photo
would be, over a field where a name would be. It looked like one item, but
the two did not join. A name typed before taking a photo stayed in the field,
and the photo became an item with no name. "Add location" was a button in the
opposite corner, and the tile looked like the things it stood among.

## Decision

- One row between the "Inside" heading and the tiles adds everything: a field
  for items with the camera in it, then "Add location" where the location has
  that button.
- The tiles are only what is inside.
- A photo takes the name in the field. With none, its item is added at once
  and the field asks for its name. "Skip", or another photo, leaves it
  without one.
- A likely duplicate and a pasted list lie over the tiles.
- A location just added comes first among the locations, as an item does
  among the items.

## Why

- Adding an item and adding a location are one question, asked in one place.
- A photo and a name make one item, whichever comes first.
- Nothing moves while a name is typed.

## Cost

- The camera is a smaller thing to tap.
- "Add location" is hidden on a phone while a photo is being named, so the
  field has the whole width.
