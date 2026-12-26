# 0046: A photo is shown whole, and tapping it opens a menu

Status: Accepted. Amends [0032](0032-one-surface-and-photos-lead.md).

## Context

Every photo was cropped to fill a 4:3 tile or a square. Most of the owner's
are portrait, and crops made by the `add-from-photos` skill are any shape, so
half of them lost 44% or more. A screwdriver's tile showed only its shaft.

Tapping a photo opened it whole in a dialog, where it could only be removed.
Replacing one meant removing it and adding another.

## Decision

- A photo on its own is shown whole, on `fill` where its shape leaves room.
- Tiles are square. The home page's stay 3:2.
- An item's page shows its photo in the photo's own shape, up to 3:4.
- A tile's two or three photos, and the 20px ones in the tree, still fill.
- Tapping a photo opens a menu: replace, use as main, open at full size,
  download, remove. The dialog is gone.
- Replacing keeps the old photo's position and is one change to undo.

## Why

- Cropping tightly around a thing, as the skill does, is wasted if the tile
  crops it again.
- A square leaves the least empty room around a mix of portrait and landscape.
- Plain `fill` stays quiet in a full grid. A blurred copy of each photo behind
  it was tried and was not.
- With the whole photo on the page, a dialog showing it again adds nothing.
  The browser's own tab zooms better.

## Cost

- Square tiles are a third taller, so a full bin takes more scrolling.
- A long thin thing is small in its tile.
- A photo's shape is not known until it is read once, so opening an item's
  page by its address can shift what is under the photo.
- What downloads is the stored photo, at most 2048 pixels, not the original.
