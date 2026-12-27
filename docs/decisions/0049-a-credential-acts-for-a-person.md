# 0049: An MCP credential acts for a person, and use is noted

Status: Accepted. Amends [0010](0010-mcp-access.md),
[0022](0022-accounts-and-roles.md) and [0035](0035-what-claude-may-do.md).
Amended by [0050](0050-nothing-is-shown-without-signing-in.md) and
[0051](0051-old-changes-by-claude-get-a-person.md).

## Context

Every change Claude made was recorded as "Claude", whoever had asked for it.
Disabling an account left the credentials its owner used working. Nothing said
which credentials and devices were still in use, so revoking one was a guess,
and a lost phone stayed signed in until its owner changed their password.

## Decision

- An MCP credential belongs to an account. An admin picks whose when making
  it, and history says whose Claude made a change.
- It works only while that account is enabled and has Edit or Admin, checked
  on every request. Deleting the account deletes it.
- What a credential may do has not changed: everything in
  [0035](0035-what-claude-may-do.md), whichever of the two roles it is.
- A login session keeps the name of its device, read from the browser's user
  agent. Everyone sees where they are signed in and can sign a device out.
- The last use of a credential or a device is noted at most once an hour, in
  a transaction of its own after the request is answered.

## Why

- A household asks who moved something. "Claude" is not an answer once more
  than one person uses it.
- Stopping an account should stop everything that acts for it.
- Noting use after the answer keeps reads from waiting for the write lock, and
  a failure to note it can't fail the read.

## Cost

- Credentials from before this go to the install's first admin, since who
  made them was not kept. Ones on an install with no accounts are deleted.
- History from before this still says "Claude".
- A user agent is a guess: an iPad's browser says it is a Mac.
