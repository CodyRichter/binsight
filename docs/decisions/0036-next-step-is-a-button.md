# 0036: The next step is the page's own button, not a tour

Status: Accepted, amended by [0052](0052-an-items-actions-say-what-they-do.md)
and [0055](0055-one-row-adds-to-a-location.md).
Amends [0011](0011-design-language.md) and
[0029](0029-out-take-and-put-back.md).

## Context

Someone new to Binsight saw "Home", "Add site" and "No locations". Adding a
bin to a room was hidden in More. The inbox and Possible duplicates listed
things to settle, but their rows only offered Take. The design language bans
welcome text and tours, which keeps daily use clean.

## Decision

- A new install starts with a site named Home, made with the first account.
- While nothing is stored anywhere, the home page offers common rooms as
  buttons. This is the one empty page with more than one button. The same
  names stay in Home's "Add location".
- The strong button is what the page needs next: "Add location" in an empty
  room, Move on an item with no home.
- A list of things to do ends each row in what settles it, not in Take.

## Why

- A button that does the next step needs no words to explain it.
- The same controls serve a full home, so nothing is learned once and then
  goes away.

## Cost

- Take is one tap further away for an item in the inbox or among duplicates.
- An import that names its own top site leaves an empty Home to delete.
- The common rooms are a list in the code, in English.
