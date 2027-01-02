# 0010: AI Agents connect from local clients, and act for a person

## Context

Binsight sits behind a home lab's access layer and is not exposed to the
internet. Claude clients that run in the cloud, such as claude.ai and the
phone app, connect to MCP servers from the internet and expect OAuth. More
than one person in a household may use an AI Agent, and not every one is
Claude, so what it may do, and whose change it was, has to follow from who is
asking.

## Decision

- The supported clients are Claude Code, Claude Desktop, Codex and
  Antigravity, on a device that can already reach the app. Another AI Agent
  that can send a bearer token connects the same way.
- Settings gives Claude Code's and Antigravity's own command. Codex's takes a
  secret only by the name of an environment variable, which its desktop app may
  not see, so Codex gets a part of its settings file instead.
- The MCP server speaks streamable HTTP at `/mcp`.
- A client authenticates by sending an MCP credential as a bearer token.
  There is no OAuth. A request with a session cookie and no bearer token is
  refused at `/mcp`.
- An MCP credential belongs to the account that made it, in Settings. Every
  role can make one, only for itself, and an admin is no exception. History
  says whose AI Agent made a change.
- Each account sees and revokes its own. An admin sees and revokes everyone's.
- It works only while that account is enabled, checked on every request.
  Deleting the account deletes it.
- A tool needs the role that the web route of the same name does, so import,
  export and backups need an Admin account's credential. An AI Agent is shown
  only the tools its owner's role allows, and refused the rest. What it is told
  when it connects names only those tools.
- What a tool answers leaves out what its owner can't see: a View account's AI
  Agent is given no serial number, price, order link or file.
- No tool manages accounts or MCP credentials, or sets the print address.
- The last use of a credential, or of a signed-in device, is noted at most
  once an hour, in a transaction of its own after the request is answered.

## Why

- Nothing new is exposed, so the security stance in
  [SECURITY.md](../../SECURITY.md) holds without exceptions.
- A bearer token is the simplest credential both clients accept, and
  revoking it takes effect at once.
- A household asks who moved something. "Claude" is not an answer once more
  than one person uses it.
- An AI Agent sees and can do what its owner can, no more and no less.
  Stopping an account stops everything that acts for it.
- An admin who could make a credential for someone else could make changes
  that history puts down to them. Helping someone is resetting their password
  or sitting with them, not acting as them.
- Knowing what is still in use keeps revoking from being a guess. Noting it
  after the answer keeps reads from waiting for the write lock, and a failure
  to note it can't fail the read.

## Cost

- Claude cannot be asked from the phone app or claude.ai. That is listed
  under LATER in the requirements, and would change this decision.
- The credential is a long-lived secret on each client device. Whoever holds
  an Admin account's can copy the whole home at once.
- Importing with Claude, as when adding things from photos, needs an Admin
  account's credential.
- A device's name is read from its browser's user agent, which is a guess: an
  iPad's browser says it is a Mac.
