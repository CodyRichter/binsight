# 0040: A location's page is two areas: what it is, and what is inside it

Status: Accepted, amended by
[0054](0054-a-locations-header-is-its-name-and-room.md) and
[0055](0055-one-row-adds-to-a-location.md). Amends
[0032](0032-one-surface-and-photos-lead.md) and replaces
[0039](0039-a-locations-photo-is-beside-its-name.md).

## Context

With its photo at the top left and its details in a column at the far right,
past everything inside it, a location's page still read as separate pieces.
"Add location" stood among the buttons that act on the location itself.

## Decision

- What the location is sits together at the left: the name, where it is and
  its code, what is done to it, its photo, its details.
- The name keeps the top left, with a photo or without.
- What is inside sits at the right on `ground`, with its own heading and
  "Add location".
- On a narrow page the photo is small across from the name, and two tabs
  show Inside or Details, Inside first.
- An item's page is unchanged.

## Why

- Each area answers one question: what is this, and what is in it?
- A second background says which photo is the location's own, without a box.
- Read from the left, the location pane, the location and its contents go
  from where, to what, to what is in it.
- Tabs keep adding an item in sight after a scan, however many details there
  are.

## Cost

- On a phone the details are a tap away instead of further down.
- A location with no photo or details leaves the left area mostly empty.
- Attaching a file to a location takes one more tap, through "Add detail".
