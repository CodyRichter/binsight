# 0022: Everyone signs in, with one of three fixed roles

## Context

A household shares the app, and only some people should change things. An
inventory with photos and places is also a list of what to take, so being on
the same network is too weak a reason to show it. Accounts have to be quick
to hand out, since everyone who scans a label needs one, and an install must
not need a mail server.

## Decision

Roles:

- Each person has an account: a username and a password. There is no email.
  The first visit to a new install makes the first account, an admin; admins
  make the rest.
- Roles are fixed: `viewer`, `editor`, `admin`, each allowed everything the
  one before it is. There are no custom roles and no per-location rights.
- View sees the home without its private details: prices, serial numbers,
  order links, files, history and the insurance list. Photos are not
  private: a bin is recognized by them.
- The role is read from the database on every request, not kept in the
  cookie, so a change takes effect at once.
- History keeps the username of the account that made a change, as text.

Signing in:

- Every route needs an account, except these: signing in and making the first
  admin, choosing a password with a password link, sending a file to an upload
  address, the health check, and a label's image. A signed-out page sends to
  the Gate, then back to the address asked for.
- Which role a route needs is set where `main.py` includes its router. A test
  names each route's role and the ones open to anyone, so a new route can't be
  left open by accident.
- After five wrong passwords in a row for a username, it gets one try a
  minute. The count is kept in memory, and forgotten after 15 minutes without
  a wrong one or once the right one is given.

Password links:

- An admin adds an account with a username and a role. Binsight answers with
  a password link, which the admin sends however they like. "Reset password"
  makes the same link; the old password works until the new one is saved.
- Opening the link shows the username and asks for a password. Saving it
  signs that device in and every other one out.
- A link works until a password is saved with it, for at most 7 days. An
  account has one at a time. Opening it uses nothing up.
- An account can be disabled. It is signed out everywhere, its link ends, and
  it can't sign in until it is enabled.
- There is always an admin who can sign in. An admin who is disabled, or has
  not chosen a password yet, does not count.
- A command on the server prints a password link for any account
  ([deploy/README.md](../../deploy/README.md#get-back-in)).

## Why

- Three fixed roles cover a household. Anything finer is a settings page
  nobody maintains.
- A browser on the home network can be made to read an app that asks for no
  sign-in. One that needs a cookie gives it nothing.
- A label's image holds only what is printed on the label, needs its code, and
  is fetched by label printers that have no account.
- Nobody but its owner ever knows an account's password.
- Chat apps open links to preview them, and people close tabs. A link used up
  by being opened would lock its owner out.
- The link's secret is after the `#` of the address, which browsers don't
  send, so it reaches neither the server's log nor a chat app's preview.
- Counting wrong passwords by username, not address, still works behind a
  proxy, where every request comes from one address.

## Cost

- Everyone who scans a label needs an account. A login session lasts 400 days,
  so that is one sign-in for each device.
- Private details typed into an item's notes are still seen by View, and
  searching for an exact serial number still finds its item; it reveals only
  what was typed.
- Someone guessing at a username can make its owner wait to sign in on a new
  device. A password link always works.
- Whoever has a link before it is used can take the account. It only opens
  where Binsight can be reached.
- Whoever can run commands on the server can take any account, which they
  could already do by changing the database.
- A deleted account leaves its username in history.
