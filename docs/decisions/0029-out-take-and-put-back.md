# 0029: An item that has left its place is out, and one tap says so

Status: Accepted, amended by [0036](0036-next-step-is-a-button.md) and
[0052](0052-an-items-actions-say-what-they-do.md)

## Context

An item could leave its place in three ways the app kept apart: in use, lent
out and missing. Each had its own way in and its own way back:

- "In use" was in a sheet behind More, three taps from an item's page and
  four from a search result. Requirements called it optional.
- "Lent to" needed a name, so there was nothing to choose for a thing taken
  on a trip.
- "Mark returned", "Back in place" and "Mark found" were three words for "it
  is home again", and moving an item that was in use or missing left it so.
- A bin taken along could not be recorded at all, except item by item.
- Claude had to ask before marking several things in use, so saying "I'm
  packing these" took two turns.

In a month of use nothing was marked in use, lent or missing. The app went on
saying that everything was in its place, and a confident wrong answer is
worse than none.

## Decision

- There is one status for an item away from its place and coming back:
  `out`. It replaces `in_use` and `lent_out`. An item that is out may say
  who has it (`out_with`), and says since when (`out_at`).
- Three actions cover where an item is:
  - **Take**: it is out, and keeps its home location.
  - **Put back**: it is home again, from out or missing.
  - **Move**: it lives here now. Moving an item that is out or missing also
    puts it in place, so this is also how a missing item found elsewhere is
    recorded.
- An item's row ends in one button: Take, or Put back when the item is out
  or missing. It replaces the row's Move button.
- A bin's or a box's page has Take, for everything inside it and its own
  item. Putting a location back leaves out whatever a person has.
- The home page lists what is out and since when, while anything is.
- One route and one tool, `change_items_status`, sets every status, for
  items by identifier or for everything in a location. Over MCP, taking,
  putting back and marking missing act at once, since Undo reverses them;
  retiring items still asks first.

## Why

- Recording that a thing left has to cost less than taking it. A search and
  one tap does; a sheet behind a menu did not.
- "Out" is true of a drill on the bench, a charger in a suitcase and a ladder
  at a friend's house. Which of them it is was never needed to answer "where
  is it?": it is not here, it belongs there, it has been gone since Friday.
- Data that is old should look old. A date beside every item that is out
  lets a forgotten one show itself, with no reminders.

## Cost

- Moving an item from a list takes three taps where it took two: open it,
  Move, then the destination. Things leave and return far more often than
  they get a new home. Selecting it and choosing Move still works.
- Taking one of several (a quantity of 3) marks them all out.
- What was in use before this has no date for when it was taken.
- The names things were lent to before are no longer offered when typing one.
- Someone can still forget to tap Take. The app cannot know that.
