# 0038: Label printers are reached through labelqueue

Status: Accepted. Amends [0026](0026-labels-print-to-a-print-address.md) and
[0037](0037-labels-on-ordinary-paper.md).

## Context

Setting up a label printer meant filling an empty "Print address" box with
the full web address of some print server's image route, options included.
Nothing said what kind of server that was, and nothing showed whether it
worked until a label did or did not come out. Once set, "Direct Print"
replaced printing on paper, and its name did not say where the label went.

## Decision

- Binsight prints to a label printer only through
  [labelqueue](https://github.com/CodyRichter/labelqueue). Settings names it
  and links to it.
- The print address is where labelqueue is, such as
  `http://192.168.1.20:8000`. Binsight knows its routes and the options a
  label needs.
- An address is saved only after labelqueue has answered there. Settings
  asks again each time it is opened. "Print a test label" is the check of the
  printer itself, which labelqueue cannot see reliably.
- A location's Label panel offers "Print to label printer", "Print on paper"
  and "Download image" together, one to a line.
- A label printer gets one label at a time. The label sheet is for paper.

## Why

- One supported way can be named, linked to, checked and explained by its
  own errors. "Any server that takes a PNG" could be none of these.

## Cost

- Another print server works only if it answers `GET /api/status` and
  `POST /api/print/image` as labelqueue does. One already set up is kept, but
  shows as not answering.
- "Connected" does not mean the printer is on or has labels in it.
