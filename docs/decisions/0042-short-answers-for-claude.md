# 0042: Claude's tools answer in short, and more of them act at once

Status: Accepted. Amends [0029](0029-out-take-and-put-back.md), which let
only taking, putting back and marking missing act without asking.

## Context

The tools answered with the API's full records. Claude rereads everything in
a conversation on each turn, so a long answer is paid for again and again. A
list of 40 items took 29,000 characters, a third of them empty fields, and
moving those 40 took 54,000, repeating records Claude had just read.

Changing many items in different ways took one call each. In the sessions
measured, `update_item` was two fifths of all calls.

## Decision

- Tools that give items or locations answer with shapes of their own, in
  `app/mcp/answers.py`. The API's records stay as they are.
- A list, a search or a change gives short rows: what the thing is, its path
  as one line, its location's code, and the few details that tell things
  apart. `get_item`, for up to 50 items, and `get_location` give the rest.
- A field left out of these shapes is empty.
- A bulk edit answers with how many items, the first 50 names and the
  `history_entry_id`. Its preview is as short.
- `search_home` gives 20 results unless asked for more, and counts them all.
- `update_items` changes up to 100 items, each in its own way, as one change
  to undo.
- Updating, tagging and recategorizing many items happen at once. Moving
  many, deleting, merging, retiring and importing still ask first.

## Why

- The same list takes under a third of the characters, and moving 40 items
  about a twentieth.
- One Undo reverses an update, a tag or a category exactly, as it does taking
  things. Asking before `tag_items` but not before `update_items`, which can
  set the same tags, would protect nothing.
- `backend/tests/mcp/test_answer_sizes.py` fails when answers grow, so this
  does not depend on anyone remembering it.

## Cost

- A new field on an item reaches the app by itself, but reaches Claude only
  once it is added to `answers.py`.
- Reading an item's tags, notes or price after a search takes a second call.
