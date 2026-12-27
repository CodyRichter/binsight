# 0035: Claude can also import, export and take backups

Status: Accepted. Amends [0022](0022-accounts-and-roles.md), which said an
MCP credential acts as an editor. Amended by
[0049](0049-a-credential-acts-for-a-person.md) and
[0050](0050-nothing-is-shown-without-signing-in.md),
which leaves these to an Admin account's credential.

## Context

The MCP tools for import, export and backups were built and tested, but in
the app those need an admin. The tools check no role, so the documents and
the code disagreed.

## Decision

- An MCP credential can do everything an editor can, and also import items,
  export everything, and list and take backups.
- It can't manage accounts or MCP credentials, or set the print address. No
  tool does these.

## Why

- Claude is meant to do what the owner can. Only an admin can make a
  credential, so an admin has already agreed to it.
- An import asks before it adds anything and can be undone. An export and a
  backup change nothing in the home, and an export holds no passwords or
  credentials.

## Cost

- Whoever holds a credential can copy the whole home at once. Revoke one that
  is lost or no longer used.
