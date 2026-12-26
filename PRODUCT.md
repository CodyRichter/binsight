# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

The owner of one household, standing at a shelf with a phone in one hand and
a bin in the other. Their jobs are answering "do we own one?" and "where is
it?", and keeping the answer true by recording what went in, came out or
moved, in the moment it happens.

Claude, connected through MCP from Claude Code or Claude Desktop, is a second
actor that can do everything an account with the Edit role can, and also
import, export and take backups. Each person in the household has an account
with the View, Edit or Admin role, and anyone who can reach the app can browse
it signed out, read-only. Other self-hosters on GitHub are not a design
audience.

## Product Purpose

A self-hosted home inventory for durable household things and non-food
consumables. Scan a bin's QR label to see or change what is inside; search
for anything and get its full path, e.g. `Garage > Shelf 2 > Cables`.

Success is a record the owner trusts: updating is cheaper than not updating,
so the data does not go stale. The five flows in `docs/requirements.md`
("What the first version must nail") are the measure; everything else is
secondary.

## Positioning

Built for one household and the moment at the shelf, not for collectors or
businesses. Rough and right beats detailed and wrong: a bin with one photo
and a one-line summary is a complete record, and only a name is ever
required. Claude has full parity through MCP, and the owner keeps all data on
their own hardware.

## Operating Context

- Phone first, one-handed, often in a garage or storage space; installed to
  the home screen. Desktop use exists but is secondary.
- Physical QR labels with permanent, human-readable codes (`K7Q-4MZ`) that
  survive every upgrade.
- Reached over the home lab's access layer (Teleport or LAN). Never exposed
  directly to the internet; no offline use in the first version, but it says
  so when it can't be reached.
- Natural-language questions through Claude ("Put the new drill in K7Q-4MZ").

## Capabilities and Constraints

- What the app does and does not do is settled in `docs/requirements.md`,
  including its NON-GOALS and LATER lists. Behavior outside it is asked
  about, not built.
- Every name uses `docs/glossary.md`.
- How the interface looks, reads and is laid out is settled in
  `docs/design-language/` (decision 0011): tokens, text rules, frame, page
  templates and components.
- Stack: React + Mantine built by Vite, served by one FastAPI process with
  SQLite. See `docs/decisions/`.
- Fast at a few thousand items; dark mode; large touch targets.

## Brand Commitments

- The name is Binsight.
- The voice and visual world are those of `docs/design-language/`: black
  totes with yellow lids, white sticker labels, steel shelving; short,
  literal words, like labeling a bin.
- The logo and app icon are the bin mark, described under Side navigation and
  Installed in `docs/design-language/layout.md`. There is no tagline.

## Evidence on Hand

- No real inventory data, screenshots of use, testimonials or users beyond
  the owner. Do not fabricate any.

## Product Principles

1. Updating must be cheaper than not updating. Two taps for find, add, move
   and update; one to take or put back.
2. Only a name is required; never nag for the rest.
3. When in doubt, leave it out. A feature must make finding or updating
   faster.
4. The screen is the owner's data and the controls to change it, and almost
   nothing else.

## Accessibility & Inclusion

WCAG 2.1 AA. Works with the keyboard and screen readers. Text and controls
are read at arm's length, one-handed: tappable targets are at least 48px
(`touch-min`), and color never carries meaning alone.
