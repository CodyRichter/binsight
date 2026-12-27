# 0050: Nothing is shown without signing in, and View leaves out private details

Status: Accepted. Amends [0022](0022-accounts-and-roles.md),
[0035](0035-what-claude-may-do.md) and
[0049](0049-a-credential-acts-for-a-person.md).

## Context

Anyone who could open the address could browse the home: every location, item,
photo and note, and what was away from the house. Accounts took an admin
typing someone's password, so a scan had to work without one. An invite link
now takes a minute. Meanwhile a View account saw prices and receipts, which a
sitter or a guest has no need for, and an Edit account's Claude could export
everything when its owner could not.

## Decision

- Every route needs an account, except these: signing in and making the first
  admin, choosing a password with a password link, sending a file to an upload
  address, the health check, and a label's image. A signed-out page sends to
  the Gate, then back to the address asked for.
- View sees the home without its private details: prices, serial numbers,
  order links, files, history and the insurance list. Edit and Admin see them.
- A tool needs the role that the web route of the same name does. Claude is
  shown only the tools its owner's role allows, and refused the rest. View
  accounts still have no credentials.
- After five wrong passwords in a row for a username, it gets one try a
  minute. The count is kept in memory, and forgotten after 15 minutes without
  a wrong one or once the right one is given.
- The test that names each route's role also names the ones open to anyone, so
  a new route can't be left open by accident.

## Why

- An inventory with photos and places is a list of what to take. Being on the
  same network is too weak a reason to show it.
- A browser on the home network can be made to read an app that asks for no
  sign-in. One that needs a cookie gives it nothing.
- A label's image holds only what is printed on the label, needs its code, and
  is fetched by label printers that have no account.
- Counting by username, not address, still works behind a proxy, where every
  request comes from one address. Devices already signed in are not affected.

## Cost

- Everyone who scans a label needs an account. A login session lasts 400 days,
  so that is one sign-in for each device.
- A View account from before this no longer sees private details. An admin can
  give it Edit.
- Private details typed into an item's notes are still seen by View.
- Searching for an exact serial number still finds its item for View; it
  reveals only what was typed.
- Someone guessing at a username can make its owner wait to sign in on a new
  device. A password link always works.
- Importing with Claude, as when adding things from photos, needs an Admin
  account's credential.
