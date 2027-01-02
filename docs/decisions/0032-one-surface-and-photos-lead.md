# 0032: The page is one surface, and photos lead

## Context

The app has been drawn three ways. Rows apart only by hairlines made where a
group started and ended something to count out. Bordered panels in a centered
column put buttons a long way from the words they acted on, and made every
box, outline and color ask for attention at once. In both, the photos, which
are how the owner recognizes things, were the size of a stamp.

## Decision

- **One surface.** A page is one `surface` from the navigation to the right
  edge of the window. The navigation and the location pane sit on `ground`.
  There are no panels, no centered column and few lines: space groups
  things. Rows stop at `list-max`, so what ends a row stays near its name.
- **Name first.** Every page starts with its name at the top left, a few
  quiet words beside it, and one row of controls under it that act on that
  thing and nothing else.
- **A control sits with what it acts on.** Beside or under its words, never
  across the page from them.
- **Filled, not outlined.** A button is a soft fill, or quiet, with no fill
  until hovered. Only a field has an outline. The page's main action is
  strong, ink on the page's surface. Yellow is Add in the bars and nothing
  else.
- **Photos lead.** Locations and their contents are tiles of photos, and so
  is the home page at every width. An item's page gives its photo the larger
  half. Rows stay where words are compared: search, views and the tree.
  Needs details shows unnamed items as tiles, since a photo is all there is to
  tell them by.
- **A photo is shown whole**, on `fill` where its shape leaves room. Tiles
  are square, the home page's 3:2. An item's page shows its photo in the
  photo's own shape, up to 3:4. Only a tile's two or three photos, and the
  small ones in the tree, fill their place.
- **Tapping a photo opens a menu**: replace, use as main, open at full size,
  download, remove. Replacing keeps the old photo's position and is one
  change to undo.
- **A record shows only what it holds.** An item's details list what has a
  value, and one quiet "Add detail" offers the rest. Names are never heavier
  than their values.
- **Asked under the button.** A short question, such as where to move
  something or who has it, opens in a popover under the button that asks.
  Sheets stay for longer lists and for bulk edit.

## Why

- Fewer kinds of box, line and color leave the owner's things as the most
  visible part of the page.
- People find a tote by what it looks like before they read its name.
- Most of the owner's photos are portrait, and ones cropped tightly around a
  thing are any shape. Cropping them again to fill a tile lost almost half.
- A square leaves the least empty room around a mix of portrait and landscape.
- A control beside its subject needs no line or box to say what it is for.
- An item is opened to answer "what is it and where is it". Empty details
  answer neither, and listing them made the filled ones hard to find.

## Rejected

- A blurred copy of each photo behind it, to fill its tile. Plain `fill` stays
  quieter in a full grid.
- A dialog to show a photo large. The page shows the whole photo already, and
  the browser's own tab zooms better.

## Cost

- Tiles show fewer things per screen than rows, so a full bin takes more
  scrolling. Search and the tree are the quick way to one thing.
- Pages depend on photos arriving fast, which
  [0031](0031-photo-sizes-and-previews.md) makes true.
- A long thin thing is small in its tile.
- Filling a detail not yet shown takes one more tap.
- What downloads is the stored photo, at most 2048 pixels, not the original.
