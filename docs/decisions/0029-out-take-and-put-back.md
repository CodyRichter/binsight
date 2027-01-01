# 0029: An item that has left its place is out, and one tap says so

## Context

An item could once leave its place in three ways the app kept apart: in use,
lent out and missing. Each had its own way in and its own way back, and the
quickest took three taps. In a month of use nothing was marked in any of
them. The app went on saying that everything was in its place, and a
confident wrong answer is worse than none.

## Decision

- There is one status for an item away from its place and coming back:
  `out`. An item that is out may say who has it (`out_with`), and says since
  when (`out_at`).
- Three actions cover where an item is:
  - **Take out**: it is out, and keeps its home location.
  - **Put back**: it is home again, from out or missing.
  - **Move**: it lives here now. Moving an item that is out or missing also
    puts it in place, so this is also how a missing item found elsewhere is
    recorded.
- An item's row ends in one button: Take out, or Put back when the item is
  out or missing. A list of things to do is the exception
  ([0036](0036-next-step-is-a-button.md)).
- A bin's or a box's page has Take out, for everything inside it and its own
  item. Putting a location back leaves out whatever a person has.
- The home page lists what is out and since when, while anything is.
- "Lend to…" takes an item out for a person, and the item reads "Lent to
  Sam". "No longer own it…" asks what happened: sold, given away or thrown
  away. An archived item has "Restore" and More, with no Move.
- The same words are used on pages, bins, rows, tiles and the selection bar.
  The API, the MCP tools and stored data keep `out` and `out_with`.
- One route and one tool, `change_items_status`, sets every status, for
  items by identifier or for everything in a location.

## Why

- Recording that a thing left has to cost less than taking it. A search and
  one tap does; a sheet behind a menu did not.
- "Out" is true of a drill on the bench, a charger in a suitcase and a ladder
  at a friend's house. Which of them it is was never needed to answer "where
  is it?": it is not here, it belongs there, it has been gone since Friday.
- Data that is old should look old. A date beside every item that is out
  lets a forgotten one show itself, with no reminders.
- Words people already use need no explanation beside them, which the design
  language does not allow anyway. "Take" alone, and menu rows that named a
  state, such as "Sold", were only clear to someone who knew the app.

## Cost

- Moving an item from a list means opening it or selecting it first. Things
  leave and return far more often than they get a new home.
- Archiving an item takes one more tap, to say what happened to it.
- "No longer own it…" is the one menu row that does not start with a verb.
  "Archive" names where the item goes, not when to use it.
- Taking one of several (a quantity of 3) marks them all out.
- Someone can still forget to tap Take out. The app cannot know that.
