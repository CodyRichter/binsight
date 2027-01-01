# Decisions

One short file per topic, for choices that shape the project and would be
expensive to reverse. Each says what is true now, why, and what it costs.

A decision here is settled: do not quietly work around one. To change one,
get the owner's yes, then edit its file in the same change as the code, so
that nothing in it is out of date. Git has what it said before.

- Add a file only for a topic none of these covers, with the next number after
  the highest ever used, 0055. Numbers are never reused.
- How a page looks or reads goes in the
  [design language](../design-language/README.md) alone, unless it would be
  expensive to reverse.
- Keep a reason or a rejected option for as long as someone could otherwise
  undo the choice by mistake.

## How it is built

- [0001](0001-sqlite-only.md): SQLite is the only database
- [0002](0002-single-process.md): One backend process, with MCP inside it
- [0003](0003-feature-folders.md): Code is organized by feature, with one service layer
- [0005](0005-files-on-disk.md): Files live on disk, not in the database
- [0006](0006-generated-api-types.md): Frontend types are generated from the backend
- [0007](0007-enforce-with-tools.md): Rules are enforced by tools, not prose
- [0008](0008-frontend-served-by-backend.md): The frontend is a client-only app served by the backend
- [0009](0009-transactions-and-history.md): One transaction per action, with history recorded inside it
- [0033](0033-both-sides-ship-together.md): A change ships both sides together, and is seen on real pages

## Labels

- [0004](0004-permanent-labels.md): A location's code and label address are permanent
- [0026](0026-printing-labels.md): Labels are 3x2, and print on paper or through labelqueue

## Accounts and Claude

- [0022](0022-accounts-and-roles.md): Everyone signs in, with one of three fixed roles
- [0010](0010-mcp-access.md): Claude connects from local clients, and acts for a person
- [0025](0025-mcp-uploads-by-link.md): Claude sends photos and files through an upload link
- [0041](0041-import-a-zip-with-photos.md): An import can be a zip with a photo for each item
- [0042](0042-short-answers-for-claude.md): Claude's tools answer in short, and more of them act at once

## Items, and what was left out

- [0029](0029-out-take-and-put-back.md): An item that has left its place is out, and one tap says so
- [0020](0020-no-checks.md): Location contents are not checked
- [0030](0030-no-saved-searches-links-or-return-dates.md): No saved searches, links between items or return dates

## Finding, photos and connection

- [0016](0016-search-in-python.md): Search scores names in Python, with no index
- [0017](0017-scanning-in-the-browser.md): The in-app scanner reads QR codes with the BarcodeDetector ponyfill
- [0019](0019-location-icons-from-tabler.md): A location's icon is a Tabler icon name, loaded when shown
- [0031](0031-photo-sizes-and-previews.md): Photos are served in three smaller sizes, and come with a preview
- [0045](0045-one-page-kept-for-no-connection.md): The browser keeps one page, for when Binsight can't be reached

## Interface

- [0011](0011-design-language.md): The interface follows one design language
- [0032](0032-one-surface-and-photos-lead.md): The page is one surface, and photos lead
- [0023](0023-the-frame.md): The frame stays from page to page, and wide screens add a location pane
- [0040](0040-a-location-is-two-areas.md): A location's page is two areas: what it is, and what is inside it
- [0036](0036-next-step-is-a-button.md): The next step is the page's own button, not a tour

## Numbers no longer used

Merged migrations and old commits still name these. What still holds is in:

| Was | Now |
| --- | --- |
| 0012, 0024, 0028, 0043, 0044, 0053 | 0023 |
| 0013, 0014, 0015 | Nowhere: the order version 1.0 was built in |
| 0018 | 0003 |
| 0021 | 0004 |
| 0027, 0046 | 0032 |
| 0034 | 0033 |
| 0035, 0049 | 0010 |
| 0037, 0038 | 0026 |
| 0039, 0054, 0055 | 0040 |
| 0047 | 0031 |
| 0048, 0050 | 0022 |
| 0051 | 0009 |
| 0052 | 0029 |
