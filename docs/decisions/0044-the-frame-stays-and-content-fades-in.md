# 0044: The frame stays from page to page, and content fades in

Status: Accepted, amended by [0047](0047-photos-come-with-a-preview.md). Amends
[0023](0023-desktop-panes-and-mouse-density.md).

## Context

The owner saw the whole page flash on opening something for the first time:

- An item's page did not know the item's location until the item had been
  read, so the location pane left, the page slid across into its room, and
  both came back when the answer did.
- Every page drew its own navigation, top bar and pane, so going from a
  location to an item built them again and lost the pane's scroll position.
- The wait was mostly for something already read: the lists behind the pane
  and the location pages carry whole items.
- Photos appeared in strips as they were read.

## Decision

- One frame holds every page that has the navigation. A page tells it what to
  light and what Back does; the frame outlives the page.
- The location pane stays while an item is read, and leaves only for a page
  that has none.
- A page opens with what a list has already read of its thing, and reads it
  again behind that.
- A page with nothing to show yet shows loading shapes, its own layout in
  plain fills, once 150ms have passed. What replaces them fades in.
- Photos fade in. A large photo starts as its smallest size, softened.
- Moving to another page reads again whatever is on screen, the frame's
  counts and tree included.

## Why

- What does not change between two pages should not move, or the eye has to
  find its place again after every tap.
- A list and an item's own address answer with the same fields, so showing
  the first is not a guess.
- Shapes that come at once would flash on every quick answer, so they wait
  until the wait can be felt.

## Cost

- What a page says of itself reaches the frame a render later, before
  anything is painted.
- The frame no longer starts afresh on each page, so what should be dropped on
  leaving one, such as an open Add sheet, is dropped on purpose.
- The loading shapes have to follow the layouts they stand for.
