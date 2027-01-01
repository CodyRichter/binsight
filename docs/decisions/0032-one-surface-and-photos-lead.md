# 0032: The page is one surface, and photos lead

Status: Accepted, amended by [0040](0040-a-location-is-two-areas.md),
[0043](0043-one-tree-row-and-a-reorder-mode.md),
[0046](0046-photos-are-shown-whole.md) and
[0055](0055-one-row-adds-to-a-location.md)

Amends [0011](0011-design-language.md), [0012](0012-three-width-frame.md),
[0023](0023-desktop-panes-and-mouse-density.md),
[0027](0027-grouped-panels-and-quiet-controls.md) and
[0028](0028-tree-lists-items-and-the-pane-resizes.md).

## Context

The owner found the app clunky. Every page was a stack of bordered boxes in a
centered column. A button sat at the far end of its row, a long way from the
words it acted on. An item's page mixed the item with where it is kept, so
it was not clear which of the two a button moved. Yellow, olive, paper-white
chips and outlines all asked for attention at once. The photos, which are
how the owner recognizes things, were the size of a stamp.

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
- **Filled, not outlined.** A button is a soft fill. Only a field has an
  outline. The page's main action is `strong`, ink on the page's surface.
  Yellow is Add in the bars and nothing else.
- **Photos lead.** Locations and their contents are tiles of photos. An item's page
  gives its photo the larger half. Rows stay where words are compared:
  search, views, the inbox and the tree.
- **Asked under the button.** A short question, such as where to move
  something or who has it, opens in a popover under the button that asks.
  Sheets stay for longer lists and for bulk edit.
- **Quiet codes and marks.** A code is muted mono text. The current row is a
  plain fill with a bold name. Matched text is bold.
- **Tiles on a phone, a tree beside the page on a computer.** Home shows
  tiles at every width. The folding tree is the location pane, from 75em,
  now beside Home too, and that is where locations are put in order.

## Why

- Fewer kinds of box, line and color leave the owner's things as the most
  visible part of the page.
- People find a tote by what it looks like before they read its name.
- A control beside its subject needs no line or box to say what it is for.

## Cost

- Tiles show fewer things per screen than rows, so a full bin takes more
  scrolling. Search and the tree are the quick way to one thing.
- Pages depend on photos arriving fast, which decision 0031 makes true.
- A phone no longer has the folding tree or reordering.
