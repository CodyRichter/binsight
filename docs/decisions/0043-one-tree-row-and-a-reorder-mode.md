# 0043: A tree row is one row, and reordering is a mode

Status: Accepted. Amends [0023](0023-desktop-panes-and-mouse-density.md) and
[0032](0032-one-surface-and-photos-lead.md).

## Context

The owner found the location pane clunky to use:

- A row was two parts that filled apart. The part that folds the branch took
  in the indent, so its fill was 28px wide on a site and 92px four levels
  down.
- Pointing at a row swapped its count for a drag handle, on some rows and not
  others, and a click there did nothing.
- Nothing said what the counts were.
- The navigation and the pane shared one background with nothing between them.
- In dark mode the row pointed at was brighter than the current one.
- Dragging an open location left what was inside it behind, under the row
  above.

## Decision

- A tree row fills whole wherever it is pointed at. Its chevron is one size
  at every depth, and the rest of the row opens the location.
- Reordering is a mode of the pane, entered and left by one icon in its
  header. Handles show only then, and rows can be dragged only then.
- The pane has a header and a line at each side.
- An icon that stands alone, and a bare count, get a hover label.
- Branches open and close in 150ms when their chevron is pressed.

## Why

- A highlight that changes width with depth reads as a fault, however exactly
  it marks what a click does.
- Locations are put in order rarely and looked through constantly, so looking
  through them should not carry the controls for ordering them.
- The two backgrounds are too close to `surface` for a third to be told apart
  between them, so a line does it.

## Cost

- Reordering takes one more click to start.
- The header takes one row's height from the tree.
- One more state for the pane, and a rule against tooltips that now has an
  exception to keep narrow.
