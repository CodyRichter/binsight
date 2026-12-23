# Binsight

A self-hosted home inventory. Put a QR label on a bin, scan it with your
phone, and see or change what's inside. Search for anything to find out where
it is: `Garage > Shelf 2 > Cables`.

<img src="docs/images/phone.png" width="640" alt="A bin's page on a phone, showing what is inside, and search results showing where each item is">

- Add things by name or photo
- Mark things as out when you take them, and put them back in one tap
- Print labels on ordinary paper, or send them straight to a label printer
- Ask Claude where something is, or have it update things, over MCP

## Run it

You need Docker.

```bash
git clone https://github.com/CodyRichter/binsight.git
cd binsight
cp deploy/.env.example deploy/.env    # then set BINSIGHT_APP_ADDRESS in it
docker compose -f deploy/compose.yml up --build -d
```

`BINSIGHT_APP_ADDRESS` is the address you'll open the app at. It's printed on
every label, so pick one you'll keep. The app listens on port 8000, and the
first visit creates the admin account.

On Linux, [make the data directory](deploy/README.md#install) before starting
it.

Keep it on your home network or behind a VPN. It isn't built to face the
internet.

## More

- [Install, upgrade, back up and restore](deploy/README.md)
- [Backend](backend/README.md) and [frontend](frontend/README.md) development
- [How it works and why](docs/README.md)
- [Report a security problem](SECURITY.md)

[AGPL-3.0](LICENSE)
