# 0052: An item's actions say what they do

Status: Accepted. Amends [0029](0029-out-take-and-put-back.md) and
[0036](0036-next-step-is-a-button.md).

## Context

The controls on an item's page could only be understood by someone who
already knew the app:

- "Take" was the strong button on an item that needed nothing done, and
  turned into "Put back" without saying back to where.
- "Out with…", "Sold", "Given away" and "Thrown away" named a state, not an
  action, and the last three archived the item in one tap.
- "Thrown away" and "Delete item" both showed a trash can, though one keeps
  the record.
- An item that was sold offered "Put back", as if it were only away.

## Decision

- The button says "Take out", at normal weight. "Put back" is strong, since
  it is what comes next. While an item is away, "Lives in" reads "Goes back
  in".
- Taking an item out for a person is "Lend to…", and the item reads "Lent to
  Sam". Its status is still `out`, and the name is still `out_with`.
- "No longer own it…" asks what happened to the item: sold, given away or
  thrown away.
- An archived item has "Restore" and More, with no Move and no stepper.
- The same words are used on bins, rows, tiles and the selection bar.
- The API, the MCP tools and stored data keep their names.

## Why

- Words people already use need no explanation beside them, which the design
  language does not allow anyway.
- One row for what is no longer owned sets it apart from missing, lent and
  deleted, and leaves six rows to read instead of eight.

## Cost

- Archiving an item takes one more tap.
- "No longer own it…" is the one menu row that does not start with a verb.
  "Archive" names where the item goes, not when to use it.
- "Lent" is on screen again, which 0029 had replaced with "out". It is said
  only when a person has the item.
