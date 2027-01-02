# 0023: The frame stays from page to page, and wide screens add a pane

## Context

On a computer the phone's layout left more than half the screen empty, kept
every control as large as a thumb needs, and made moving between locations a
matter of going back and forth through pages. Once wide screens had a
navigation and a tree of their own, these were drawn again on every page,
which flashed and lost the tree's place, and both showed more than could be
taken in.

## Decision

The frame:

- It has four widths: under 48em, 48em to 62em, 62em to 75em, and 75em and
  up, as set out in [the design language](../design-language/layout.md#the-frame).
  The phone is designed first, and has a bottom bar. From 62em there is a side
  navigation.
- One frame holds every page that has the navigation. A page tells it what to
  light and what Back does; the frame outlives the page.
- A page opens with what a list has already read of its thing, and reads it
  again behind that. With nothing to show yet it shows loading shapes, once
  150ms have passed, and what replaces them fades in.
- Moving to another page reads again whatever is on screen, the frame's counts
  and tree included.

The location pane:

- From 75em, the home page and location and item pages show the tree of every
  location between the navigation and the page, the current one lit and its
  branch open. An open location lists the items kept directly in it.
- Its edge can be dragged, or moved with the arrow keys, between 240px and
  560px. Each device remembers the width. Names in it wrap instead of being
  cut.
- A row fills whole wherever it is pointed at. Its chevron is one size at
  every depth, and the rest of the row opens the location.
- Reordering is a mode of the pane, entered and left by one icon in its
  header. Handles show only then, and rows can be dragged only then.

The Views pane:

- From 75em, a view's page shows every view with its count, then every
  category, where the location pane is on other pages. It has the same width
  and edge.
- Narrower, the same choices are one row of chips above the list.
- There is no page that only lists the views. `/views` opens the first one with
  something in it, or Out.

The Settings pane:

- From 75em, an admin's pages of Settings show it where the location pane is on
  other pages: their own account, then People, AI Agents, Backups, Label
  printer and Data, each with how many it lists or how it is now.
- Narrower, the same pages are one row of chips. `/settings` is one's own
  account.
- Someone with View or Edit has one page with no pane or chips: their account,
  devices and AI Agents, and with Edit the insurance list.

The side navigation:

- It starts collapsed to four icons: Home, Views, Settings and the button that
  expands it. Expanded, it names the same three pages. Each device remembers
  the choice.
- Items missing a name or a location are the first view, Needs details, with
  no page of their own in the navigation. While there are any, their count is
  over Views in a red circle, and `/views` opens there. Nothing else is a
  circle or has a red count.
- On a phone Scan is in the bottom bar, after Add.
- An icon that stands alone, and a bare count, get a hover label.

Controls:

- From 62em, when the main pointer is a mouse (`hover: hover` and
  `pointer: fine`), controls take their smaller mouse sizes. Touch screens
  keep thumb sizes at every width.
- While rows are selected, the selection bar floats over the foot of the page
  at every width, drawn like a toast. It never covers the location pane or the
  side navigation, and on a phone the bottom bar stays under it.

## Why

- A tree beside the page lets the owner browse without losing their place, as
  a file manager does, and answers "what is in what".
- What does not change between two pages should not move, or the eye has to
  find its place again after every tap.
- Shapes that come at once would flash on every quick answer, so they wait
  until the wait can be felt.
- No one width suits both a shallow home and a deep one, or both a laptop
  and a wide monitor.
- Locations are put in order rarely and looked through constantly, so looking
  through them should not carry the controls for ordering them.
- The collapsed icons are the phone's own destinations, so the app has one set
  to learn. Few of the views' icons can be guessed; a view is known by its
  name and count, which the pane and the chips show.
- A page that listed only the views held seven numbers and was in the way each
  time someone went from one view to another.
- Settings as one long page gave a printer as much room as the people, and
  looked like nothing else in the app. One part to a page reads as Views does,
  and the pane says at a glance whether anything there needs looking at.
- A pane for the two or three things View and Edit have would be mostly empty.
- Most items are added with a name and a place, so a page for those without
  was nearly always empty, and a slot in the navigation for it was a slot for
  nothing. Red is for what waits to be done, and is gone once it is.
- A floating, dark bar is what a toolbar for a selection looks like elsewhere.
  As a footer it read as page chrome, and owners missed that it acted on the
  ticked rows.

## Cost

- Four arrangements to check by eye, and two sizes for every control, so a
  measurement test states which device it runs as.
- A phone has no folding tree and no reordering.
- Reordering takes one more click to start.
- From a page that is not a view, any view but the first is two clicks away.
- Each open location with items is one more request the first time it opens.
- What should be dropped on leaving a page, such as an open Add sheet, is
  dropped on purpose, since the frame does not start afresh.
- The loading shapes have to follow the layouts they stand for.
