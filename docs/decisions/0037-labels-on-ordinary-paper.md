# 0037: Labels show the name, and print ten to a sheet of paper

Status: Accepted, amended by [0038](0038-label-printers-through-labelqueue.md).
Amends [0026](0026-labels-print-to-a-print-address.md).

## Context

Most homes have no label printer. Each label was a separate image to
download, size and print, so twenty bins meant doing that twenty times. A
label showed only its code, so identical bins could not be told apart
without scanning, and nor could labels cut from one sheet.

## Decision

- A label shows its location's name in place of the Binsight mark. Its
  size, its QR code and its address do not change.
- The label sheet is a print page, laid out by the browser: two labels
  across and five down, 3x2 inches each, sharing the lines they are cut
  along.
- There is no paper size to choose. Those ten fit both Letter and A4.
- Bins and boxes are picked at first. A single label opens beside its
  neighbors, so the rest of the paper can be used.
- Which labels have been printed is not recorded.

## Why

- Paper, scissors and tape are in every home.
- Cutting by hand forgives a printer's margins and scaling. Sticker sheets
  do not, so they stay under LATER.
- A page needs no new route or tool: it uses the label images there already
  are.

## Cost

- Renaming a location leaves the old name on its label until it is printed
  again.
- The label's font has no emoji and few letters outside Western European
  languages. Emoji are left out, and a name it cannot write prints the
  Binsight mark instead.
- A browser may scale the page, so a label can come out slightly off 3x2.
