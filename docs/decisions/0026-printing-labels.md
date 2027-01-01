# 0026: Labels are 3x2, and print on paper or through labelqueue

## Context

Most homes have no label printer, and downloading, sizing and printing one
image for each of twenty bins is twenty chores. Where there is a thermal
label printer, wide black areas come out faded and patchy at any speed or
darkness. "Any print server" as a setting could not be named, explained or
checked: nothing showed whether it worked until a label did or did not come
out.

## Decision

- A label is a 3x2-inch landscape PNG at 300 dpi: the QR code, the
  location's name and its code. Its only solid fills are narrow.
- On paper, labels print from the label sheet, a print page laid out by the
  browser: two across and five down, sharing the lines they are cut along.
  Those ten fit both Letter and A4, so there is no paper size to choose.
- Bins and boxes are picked at first. A single label opens beside its
  neighbors, so the rest of the paper can be used.
- Binsight prints to a label printer only through
  [labelqueue](https://github.com/CodyRichter/labelqueue). The print address
  is where labelqueue is, such as `http://192.168.1.20:8000`. Binsight knows
  its routes and the options a label needs, and nothing about printers.
- An address is saved only after labelqueue has answered there. Settings
  asks again each time it is opened. "Print a test label" is the check of the
  printer itself, which labelqueue cannot see reliably.
- The backend sends the request, not the browser. A label printer gets one
  label at a time.
- Printing needs an editor, because it uses up a label. Setting the print
  address is admin-only and has no MCP tool, because it chooses where the
  server sends requests.
- Which labels have been printed is not recorded.

## Why

- Paper, scissors and tape are in every home. Cutting by hand forgives a
  printer's margins and scaling; sticker sheets do not, so they stay under
  LATER.
- The name tells identical bins apart without scanning, and so it does
  labels cut from one sheet.
- One supported print server can be named, linked to, checked and explained
  by its own errors.
- Sending from the backend lets a print server on plain `http` inside the
  home work from the app on `https`, and the app keeps no CORS.

## Rejected

- A thin rule all round the label: it printed too faint to read as a border.

## Cost

- Renaming a location leaves the old name on its label until it is printed
  again.
- The label's font has no emoji and few letters outside Western European
  languages. Emoji are left out, and a name it cannot write prints the
  Binsight mark instead.
- A browser may scale the page, so a label can come out slightly off 3x2.
- Another print server works only if it answers `GET /api/status` and
  `POST /api/print/image` as labelqueue does.
- "Connected" does not mean the printer is on or has labels in it.
