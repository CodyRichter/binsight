# Running Binsight

Binsight is one container with one data directory. It needs no other
services and no internet access once built.

## Install

From the root of the repository:

```bash
cp deploy/.env.example deploy/.env    # then set BINSIGHT_APP_ADDRESS in it
docker compose -f deploy/compose.yml up --build -d
```

On Linux, make the data directory first. The container runs as uid 1000 and
has to be able to write to it:

```bash
mkdir -p deploy/data && sudo chown 1000:1000 deploy/data
```

The app listens on port 8000. The first visit creates the admin account.
Admins add everyone else in Settings, and send each person the link it gives.

Nothing in the home is shown without signing in, but Binsight isn't built to
face the internet. Keep it on your home network or behind a VPN or a proxy
that asks for a login.

To put it on a phone, open it there and choose "Add to Home Screen". On an
iPhone the installed app has its own sign-in, separate from Safari's.

## Settings

These go in `deploy/.env`.

| Variable | Default | |
| --- | --- | --- |
| `BINSIGHT_APP_ADDRESS` | none | The address you open the app at, such as `https://binsight.example.com`. It is printed on every label, so changing it later breaks them. If it starts with `https`, signing in only works over `https`. |
| `BINSIGHT_DATA_DIRECTORY` | `./data` | Where data is kept, relative to `deploy/`. Use a local disk: SQLite can corrupt on a network share. |

## Get back in

An admin can reset anyone's password in Settings. If no admin can sign in,
print a link that sets a new password, with the account's username in place
of `sam`:

```bash
docker compose -f deploy/compose.yml exec binsight python -m app.print_password_link sam
```

A username that doesn't exist is answered with the admins' usernames.

## Connect a label printer

Labels print on ordinary paper with nothing to set up. To print them on a
Bluetooth label printer, install
[labelqueue](https://github.com/CodyRichter/labelqueue#install-debian-13) and
load 3x2-inch labels. Then choose "Set up" under Label printer in Settings
and give labelqueue's address, such as `http://192.168.1.20:8000`.

Binsight's container calls that address itself, so `localhost` won't work.

## Connect an AI Agent

Each person adds their own under AI Agents in Settings. It shows what to paste to connect Claude
Code, Codex or Antigravity, and an address and a secret for any other. The secret is shown once. The
agent can see and do what that person can.

It has to run on a device that can reach the app, so claude.ai and the
phone app can't connect.

## Upgrade

```bash
git pull
docker compose -f deploy/compose.yml up --build -d
```

The database is copied into `backups/` before it is changed.

### Use the published image

Every commit on `main` that passes its tests is published as
`ghcr.io/codyrichter/binsight:main`, and as `:sha-<commit>` to stay on one
version. It is built for Intel and AMD machines only; on ARM, build it as
above.

In your own copy of `compose.yml`, replace the `build` section and the `image`
line with:

```yaml
image: ghcr.io/codyrichter/binsight:main
```

Upgrade with `docker compose pull`, then `docker compose up -d`.

## Backups

Everything is in the data directory:

```
binsight.db      the database
attachments/     photos and files
backups/         a folder for each daily backup, and a copy from before each upgrade
photo-sizes/     smaller copies of photos, made again when missing
uploads/         files Claude has sent and not yet attached
```

Binsight backs up the database and attachments when it starts and once a day,
and keeps the newest 14. "Back up now" in Settings takes one at once. Copies
from before upgrades, `backups/before-upgrade-*.db`, stay until you delete
them.

These backups are on the same disk as the originals, so copy the data
directory to another machine too. Stop the app first, because copying a
database in use can break the copy. On Linux, copy with `sudo cp -a`, which
keeps file owners and saves space.

## Restore

Restoring replaces everything with the backup. Changes made since then are
lost.

1. Stop the app: `docker compose -f deploy/compose.yml down`.
2. In the data directory, move `binsight.db` and `attachments/` into a new
   folder such as `replaced/`. Delete `binsight.db-wal` and `binsight.db-shm`
   if they are there, since they would damage the restored database.
3. Still in the data directory, copy the backup in, with its folder name in
   place of `{time}`:
   `sudo cp -a backups/{time}/binsight.db backups/{time}/attachments .`
   A home with no photos or files has no `attachments` folder to move or copy.
4. Start the app: `docker compose -f deploy/compose.yml up -d`.
5. Sign in and check it, then delete the folder from step 2.

To restore a data directory you copied to another machine, stop the app, put
the whole directory back and start it.
