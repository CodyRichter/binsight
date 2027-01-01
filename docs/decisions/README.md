# Decisions

One short file per decision that shapes the project and would be expensive
to reverse. Each says what was decided, why, and what it costs.

A decision here is settled. To change one, add a new decision that replaces
it and mark the old one as replaced. Do not quietly work around one.

| No.  | Decision                                                  | Status   |
| ---- | --------------------------------------------------------- | -------- |
| 0001 | [SQLite is the only database](0001-sqlite-only.md)        | Accepted |
| 0002 | [One backend process, with MCP inside it](0002-single-process.md) | Accepted |
| 0003 | [Code is organized by feature, with one service layer](0003-feature-folders.md) | Accepted |
| 0004 | [Label addresses and codes are permanent](0004-permanent-labels.md) | Accepted, amended by 0021 |
| 0005 | [Files live on disk, not in the database](0005-files-on-disk.md) | Accepted |
| 0006 | [Frontend types are generated from the backend](0006-generated-api-types.md) | Accepted |
| 0007 | [Rules are enforced by tools, not prose](0007-enforce-with-tools.md) | Accepted |
| 0008 | [The frontend is a client-only app served by the backend](0008-frontend-served-by-backend.md) | Accepted |
| 0009 | [One transaction per action, with history recorded inside it](0009-transactions-and-history.md) | Accepted, amended by 0051 |
| 0010 | [Claude reaches the MCP server from local clients](0010-mcp-access.md) | Accepted, amended by 0049 |
| 0011 | [The interface follows one design language](0011-design-language.md) | Accepted, amended by 0027, 0032, 0036 and 0048 |
| 0012 | [The frame has three widths and one column, and text starts at 14px](0012-three-width-frame.md) | Accepted, amended by 0023 and 0032 |
| 0013 to 0015 | The order version 1.0 was built in, in git history | Replaced by 0033 |
| 0016 | [Search scores names in Python, with no index](0016-search-in-python.md) | Accepted |
| 0017 | [The in-app scanner reads QR codes with the BarcodeDetector ponyfill](0017-scanning-in-the-browser.md) | Accepted |
| 0018 | [Deleting and merging locations are run from the locations folder, outside its service](0018-location-housekeeping-owner.md) | Accepted |
| 0019 | [A location's icon is a Tabler icon name, loaded when shown](0019-location-icons-from-tabler.md) | Accepted |
| 0020 | [Location contents are not checked](0020-no-checks.md) | Accepted |
| 0021 | [A location is known by its code](0021-location-codes.md) | Accepted |
| 0022 | [Accounts with three fixed roles, and reading without signing in](0022-accounts-and-roles.md) | Accepted, amended by 0035, 0048, 0049 and 0050 |
| 0023 | [Wide screens get a location pane, and a mouse gets denser controls](0023-desktop-panes-and-mouse-density.md) | Accepted, amended by 0027, 0028, 0032, 0043, 0044 and 0053 |
| 0024 | [The selection bar floats over the content column](0024-floating-selection-bar.md) | Accepted |
| 0025 | [Claude sends photos and files through an upload link](0025-mcp-uploads-by-link.md) | Accepted, amended by 0041 |
| 0026 | [Labels are 3x2 and print to a print address](0026-labels-print-to-a-print-address.md) | Accepted, amended by 0037 and 0038 |
| 0027 | [Sections sit on panels, controls have three weights, and a record shows only what it holds](0027-grouped-panels-and-quiet-controls.md) | Accepted, amended by 0032 |
| 0028 | [The tree lists items, the pane can be resized, and the navigation starts collapsed](0028-tree-lists-items-and-the-pane-resizes.md) | Accepted, amended by 0032 and 0053 |
| 0029 | [An item that has left its place is out, and one tap says so](0029-out-take-and-put-back.md) | Accepted, amended by 0036, 0042 and 0052 |
| 0030 | [No saved searches, links between items or return dates](0030-no-saved-searches-links-or-return-dates.md) | Accepted |
| 0031 | [Photos are served in three smaller sizes, kept on disk](0031-photo-sizes.md) | Accepted |
| 0032 | [The page is one surface, and photos lead](0032-one-surface-and-photos-lead.md) | Accepted, amended by 0040, 0043, 0046 and 0055 |
| 0033 | [A change ships both sides together, and a page is shown only as itself](0033-both-sides-ship-together.md) | Accepted, amended by 0034 |
| 0034 | [Components are seen on real pages, not on a page of their own](0034-no-design-page.md) | Accepted |
| 0035 | [Claude can also import, export and take backups](0035-what-claude-may-do.md) | Accepted, amended by 0049 and 0050 |
| 0036 | [The next step is the page's own button, not a tour](0036-next-step-is-a-button.md) | Accepted, amended by 0052 and 0055 |
| 0037 | [Labels show the name, and print ten to a sheet of paper](0037-labels-on-ordinary-paper.md) | Accepted, amended by 0038 |
| 0038 | [Label printers are reached through labelqueue](0038-label-printers-through-labelqueue.md) | Accepted |
| 0039 | [A location's photo and where it is sit with its name](0039-a-locations-photo-is-beside-its-name.md) | Replaced by 0040 |
| 0040 | [A location's page is two areas: what it is, and what is inside it](0040-a-location-is-two-areas.md) | Accepted, amended by 0054 and 0055 |
| 0041 | [An import can be a zip with a photo for each item](0041-import-a-zip-with-photos.md) | Accepted |
| 0042 | [Claude's tools answer in short, and more of them act at once](0042-short-answers-for-claude.md) | Accepted |
| 0043 | [A tree row is one row, and reordering is a mode](0043-one-tree-row-and-a-reorder-mode.md) | Accepted |
| 0044 | [The frame stays from page to page, and content fades in](0044-the-frame-stays-and-content-fades-in.md) | Accepted, amended by 0047 |
| 0045 | [The browser keeps one page, for when Binsight can't be reached](0045-one-page-kept-for-no-connection.md) | Accepted |
| 0046 | [A photo is shown whole, and tapping it opens a menu](0046-photos-are-shown-whole.md) | Accepted |
| 0047 | [A photo comes with a preview, and answers are compressed](0047-photos-come-with-a-preview.md) | Accepted |
| 0048 | [Accounts start with a password link, and can be disabled](0048-accounts-start-with-a-password-link.md) | Accepted |
| 0049 | [An MCP credential acts for a person, and use is noted](0049-a-credential-acts-for-a-person.md) | Accepted, amended by 0050 and 0051 |
| 0050 | [Nothing is shown without signing in, and View leaves out private details](0050-nothing-is-shown-without-signing-in.md) | Accepted |
| 0051 | [Old changes by Claude go to the only account there was](0051-old-changes-by-claude-get-a-person.md) | Accepted |
| 0052 | [An item's actions say what they do](0052-an-items-actions-say-what-they-do.md) | Accepted |
| 0053 | [The collapsed navigation keeps five icons](0053-the-collapsed-navigation-keeps-five-icons.md) | Accepted |
| 0054 | [A location's header is its name, its path from the room and its controls](0054-a-locations-header-is-its-name-and-room.md) | Accepted |
| 0055 | [One row above the tiles adds to a location](0055-one-row-adds-to-a-location.md) | Accepted |
