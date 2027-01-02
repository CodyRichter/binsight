# Security

## Report a problem

Use **Report a vulnerability** in the repository's **Security** tab, not a
public issue. Say what you found, how to reproduce it, and which commit you
tested.

One person maintains Binsight in their spare time, and usually answers within
a week. There is no bug bounty. Fixes go to `main` and the image published
from it; older versions are not patched.

## How it is meant to be run

Binsight belongs behind something you already trust: your home network, a VPN,
or a proxy that asks for a login. It slows down password guessing, but has none
of the other protection a public site needs. Its own sign-in is a second layer.

## What counts

- Changing data without an MCP credential or an account whose role allows it
- Seeing anything in the home without signing in, apart from a label's image
- Seeing prices, serial numbers, order links, files, history or the insurance
  list with a View account
- An AI Agent seeing or doing something its owner's role doesn't allow
- Anyone but an admin seeing or revoking someone else's AI Agents, or anyone
  adding one for someone else
- Using an MCP credential after it was revoked, or while its account is
  disabled
- Using a password link twice or after it expired, or signing in to a disabled
  account
- Reading or writing files outside the data directory
- Running code or script through a name, note, attachment, import or QR code
- An MCP tool that should ask for confirmation acting without it
- Secrets in logs, exports, backups or error messages

## What doesn't

- Anything that needs the app to be open to the internet
- Anything that needs access to the host, the container or the data directory
- Private details that someone typed into an item's name or notes
- Harm done by someone with an Edit or Admin account
