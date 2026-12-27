# 0051: Old changes by Claude go to the only account there was

Status: Accepted. Amends [0009](0009-transactions-and-history.md) and
[0049](0049-a-credential-acts-for-a-person.md).

## Context

An item's page shows who added it and who changed it last. Changes Claude
made before credentials belonged to accounts name nobody, and on an install
filled in with Claude that is most of its items. History is append-only, so
nothing would ever fill them in.

## Decision

- One migration writes a username on those entries, once: the account that was
  the only one when the change was made.
- An entry made while there were several accounts, or none, still says
  "Claude".
- Nothing else about an entry changes, and history stays append-only
  otherwise.

## Why

- Only an admin could make a credential, so with one account it was theirs.
  That is known, not guessed.
- Going by the accounts at the time, not today's, still works when people are
  invited before the upgrade.

## Cost

- An account that was deleted since is not counted, so an entry from while it
  existed can be credited to the one that stayed.
