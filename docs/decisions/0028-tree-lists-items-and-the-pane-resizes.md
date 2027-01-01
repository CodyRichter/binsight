# 0028: The tree lists items, the pane can be resized, and the navigation starts collapsed

Status: Accepted, amended by [0053](0053-the-collapsed-navigation-keeps-five-icons.md). Amends part of [0023](0023-desktop-panes-and-mouse-density.md).

## Context

On a desktop, location and item pages show the location pane beside the
page. In use it was the hard part of the screen:

- At 320px, with four levels of indent, a name such as "USB Cable Bundle"
  was cut to "USB Cable B…". Where something was had to be read from the
  page instead.
- The tree held only locations, so it never showed what was in what. From an
  item's page, the next item in the same bin was two pages away: back to the
  location, then down to the item.
- The side navigation started at full width, so on a laptop the navigation,
  the pane and the page crowded each other, and the button that narrowed it
  did not say which way it would go.

## Decision

- An open location in the tree, on `/` and in the pane, lists the items kept
  directly in it, after the locations inside it. A location with items and
  no locations inside can be expanded. The move and add sheets' trees still
  list only locations, since only a location can be picked there.
- On an item's page the pane lights the item, and opens its location so the
  items beside it show.
- The pane's edge can be dragged, or moved with the arrow keys, between
  240px and 560px. Each device remembers the width. The column beside it
  still ends at `frame-max`.
- Names in the pane wrap instead of being cut, and the pane indents each
  level by 16px instead of 24px.
- The side navigation starts collapsed to its icons. Its toggle is the last
  entry, a double chevron pointing the way it will go, with the word
  "Collapse" beside it while expanded.

## Why

- The tree is the map of the home. Showing items in it answers "what is in
  what" without leaving the page, and makes moving between neighbouring
  items one tap.
- Reading items only for open branches keeps the cost to what is on screen,
  and they share the location page's cached lists.
- No one width suits both a shallow home and a deep one, or both a laptop
  and a wide monitor. The owner picks it once per device.
- The icons alone are enough to move between the few destinations, and the
  room goes to the pane and the page.

## Cost

- An item row is a second kind of row in the tree, to keep in step with the
  location row.
- Each open location with items is one more request the first time it opens.
- One more stored preference per device, and one more thing to check by eye
  at each width.
