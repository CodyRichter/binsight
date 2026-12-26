# 0048: Accounts start with a password link, and can be disabled

Status: Accepted. Amends [0022](0022-accounts-and-roles.md) and
[0011](0011-design-language.md).

## Context

An admin typed the first password of every account and had to tell its owner,
who had no reason to change it. A forgotten password went the same way. An
account could only be deleted, not stopped for a while. An install whose only
admin forgot their password had no way back in.

## Decision

- An admin adds an account with a username and a role. Binsight answers with
  a password link, which the admin sends however they like.
- Opening the link shows the username and asks for a password. Saving it
  signs that device in and every other one out.
- A link works until a password is saved with it, for at most 7 days. An
  account has one at a time: a new one ends the last. Opening it uses
  nothing up.
- "Reset password" makes the same link for an account that has a password.
  The old password works until the new one is saved.
- An account can be disabled. It is signed out everywhere, its link ends, and
  it can't sign in until it is enabled.
- There is always an admin who can sign in. An admin who is disabled, or has
  not chosen a password yet, does not count.
- A command on the server prints a password link for any account
  ([deploy/README.md](../../deploy/README.md#get-back-in)).
- There is still no email. Binsight sends nothing itself.
- In Settings, whatever concerns who has access opens in a sheet, which may
  hold a short form.

## Why

- Nobody but its owner ever knows an account's password.
- Sending email needs a mail server or a cloud service, which an install must
  not require. In a household, a message with the link does the same.
- Chat apps open links to preview them, and people close tabs. A link used up
  by being opened would lock its owner out.
- The secret is after the `#` of the address, which browsers don't send, so
  it reaches neither the server's log nor a chat app's preview.

## Cost

- Whoever has the link before it is used can take the account. It is sent
  over a channel the admin picks, and expires.
- The link only opens where Binsight can be reached.
- Whoever can run commands on the server can take any account, which they
  could already do by changing the database.
