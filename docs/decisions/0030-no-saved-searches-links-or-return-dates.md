# 0030: No saved searches, links between items or return dates

Status: Accepted

## Context

A month after the first version, three features held nothing: no search had
been saved, no item was linked to another, and no item had a return date.
Each still had a place on screen, in the API, among the MCP tools and in the
export, and every other change had to keep working with it.

Warranty dates were empty too, but are worth keeping: they are entered once,
with a receipt, for a question that comes up years later.

## Decision

- Saved searches are removed: the button, their pages, pinning, the routes
  and tools, and the `saved_search` table.
- Links between items are removed: "Link an item", the Links section, the
  routes and tools, and the `item_link` table. A thing's other parts go in
  its notes or in the same bin. Web links attached to an item stay.
- Return dates are removed: `return_ends`, "Return by" and the Return window
  closing view. `warranty_ends`, its view and its filter stay.
- Migration 0022 drops the stored data, and takes it out of history. Merges
  of items stay in history and can still be undone.

## Why

- The requirements' own rule: a feature must make finding or updating
  faster, or it goes to NON-GOALS.
- Search is instant and takes filters in its address, so a search worth
  keeping can be bookmarked.
- Fewer tools make it easier for Claude to choose the right one.

## Cost

- Any saved searches, links and return dates an install does have are lost
  from the app. The copy taken before the upgrade still has them.
- A CSV file with a `return_ends` column is refused until the column is
  removed.
