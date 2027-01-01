# 0004: A location's code and label address are permanent

## Context

Labels are printed and stuck on physical bins. Anything encoded on a label
cannot be updated later without reprinting and relabeling the house. A
location's page, its sticker and its identity should also not be three
different things to keep apart.

## Decision

- Every location is given a code when it is made: six characters from
  A–Z and 0–9, written with a hyphen after the third, such as `K7Q-4MZ`.
  It is drawn at random, so it says nothing about the location.
- The code is the location's identifier. It is the address of its page
  (`/locations/K7Q-4MZ`) and what its label prints.
- A QR code holds the app's address followed by `/l/` and the code, for
  example `https://binsight.example.com/l/K7Q-4MZ`. The `/l/{code}` path
  never changes, and opens the location's page.
- The app's address is set once per install and treated as permanent.
- A code is never given to another location. A deleted or merged location
  keeps its code, and its label opens it, marked deleted, with Restore.
- A code is never drawn if it spells a word on the blocklist
  (`backend/app/features/locations/blocked_words.txt`), read as written or
  with digits taken as the letters they look like (`0` as O, `5` as S...).
- Codes are typed in any case and with or without the hyphen.
- There are no blank labels. A label can be printed as soon as its location
  exists. Labels are not a table.

## Why

- A scan with the phone's own camera opens the right page with no app and
  no lookup step.
- One short code for the page, the sticker and search is easier to trust
  than several identifiers.
- Never reusing a code means an old label can never open the wrong bin.
- About 2.2 billion codes leave room for any household, and a random draw
  needs no counter.
- A code printed on a sticker cannot be recalled, so offensive ones are
  refused at the draw.

## Cost

- QR codes are specific to one install. Moving to a new address means
  reprinting labels, or keeping the old address redirecting forever. The
  address must be chosen before the first label is printed.
- The `/l/` path is frozen even if the rest of the app's addresses change.
- Labels cannot be printed ahead of time for locations that do not exist
  yet.
- Scanning a merged location's label opens it, deleted, not the one it was
  merged into.
- Undoing a location's creation removes its row, so a label printed for it
  in between opens nothing.
- Look-alike characters (0 and O, 1 and I) are all in the alphabet. The
  label's font tells them apart.
