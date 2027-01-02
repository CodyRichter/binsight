# Glossary

One word per concept. Use these words, spelled this way, in code, the API,
MCP tools, the interface and documents. If a concept is missing, add it here
before naming it in code.

## Places

| Term              | Meaning                                                    |
| ----------------- | ---------------------------------------------------------- |
| **Location**      | Anything that can hold items or other locations. The only word for a place. |
| **Location type** | What kind of location it is: `site`, `room`, `furniture`, `shelf`, `bin`, `drawer`, `box`. A fixed list. |
| **Icon**          | The picture shown for a location in rows and on its page: one picked from the built-in set, or else its type's icon. |
| **Site**          | A location with no parent: the home, a storage unit, a car. |
| **Bin**           | A location of type `bin`. In prose, "bin" is also used loosely for any labeled container; in code it means only the type. |
| **Parent**        | The location that directly contains a location.            |
| **Path**          | A location's chain of names from its site down, e.g. `Garage > Shelf 2 > Cables`. |
| **Summary**       | An optional one-line description of a location's contents, for locations not worth itemizing. |
| **Move**          | Changing an item's home location, or a location's parent. A location moves with everything inside it. Moving an item that is out or missing also puts it in place. |
| **Recently used** | The last few locations things were moved to on this device, offered first when moving. |

## Labels

| Term            | Meaning                                                      |
| --------------- | ------------------------------------------------------------ |
| **Label**       | The physical sticker for a location: its QR code, its name and its code. |
| **Code**        | A location's short permanent identifier, e.g. `K7Q-4MZ`: six letters and digits drawn at random, shown in its address and on its label. Never reused. |
| **Blocklist**   | The words a code must never spell, so none is ever printed on a label. |
| **Label address** | The web address a QR code holds: the app's address plus `/l/` plus the code. |
| **Label printer** | A printer loaded with 3x2-inch stickers, which prints one label at a time. |
| **labelqueue**  | The print server in front of the label printer, a [program of its own](https://github.com/CodyRichter/labelqueue). Always lower case. |
| **Print address** | The web address where labelqueue is. Settings calls it "labelqueue address", since that is what to type. |
| **Label sheet** | A printable page of labels, ten to a sheet of paper, for a location and everything inside it. |
| **Scanner**     | The camera inside the app, at `/scan` and in the move sheet, reading labels' QR codes. |

## Items

| Term              | Meaning                                                    |
| ----------------- | ---------------------------------------------------------- |
| **Item**          | A thing being tracked.                                     |
| **Quantity**      | How many of an item there are. A plain count, possibly approximate. |
| **Home location** | The location an item lives in and returns to. An item keeps it while out or missing. |
| **Status**        | Where an item is in its life: `in_place`, `out`, `missing`, `sold`, `given_away`, `thrown_away`. |
| **Out**           | The status of an item away from its home location and coming back, since a moment: in use, on a trip or lent. |
| **Lend**          | Taking items out for a person, by name. The name is free text, stored as `out_with`; the item reads "Lent to {name}" and its status is `out`. |
| **Take**          | Making items out: one, several, or everything in a location with its own item. "Take out" on screen. |
| **Put back**      | Making items that are out or missing in place again, at their home location. |
| **Archive**       | Items whose status is `sold`, `given_away` or `thrown_away`: the ones no longer owned. Still searchable. |
| **Restore**       | Bringing back an item that is deleted or in the archive, or a deleted location. |
| **Needs details** | The view of items missing a name or a home location.      |
| **Add several**   | Adding several items at once by name, one per line, as one change. |
| **Add by photo**  | Adding an item with a photo. It takes the name already typed, or is named later. |
| **Likely duplicate** | An item already in the destination with the name being typed, ignoring case. |
| **Add to existing** | Raising a likely duplicate's quantity by one instead of adding a second item. |
| **Duplicate**     | Adding a copy of an item beside it, to record a similar thing: its name, category, tags and descriptive details, but not its serial number, attachments or status. |
| **Category**      | The one kind of thing an item is, e.g. cable, tool.        |
| **Tag**           | A keyword on an item. An item can have many.               |
| **Detail**        | One of an item's optional facts: notes, brand, model, serial number, purchase date, price, order link or warranty end. |
| **Price**         | What one of an item costs new: what was paid, or what it sells for. Not what a used one is worth. |
| **Own item**      | The item a location is itself, such as a desk, a cabinet or a toolbox, for its price, receipts and serial number. It lives in that location but is not among its contents. "Track as an item" makes one. |
| **Selection**     | The items ticked in one list, for a bulk edit.             |
| **Bulk edit**     | Moving, tagging, recategorizing or changing the status of a selection in one change. Claude can also update many items, each in its own way. |
| **Attachment**    | A photo, file or web link stored against an item or location. |
| **Photo**         | An attachment that is an image shown as the item's or location's picture. |
| **Photo preview** | A few blurred pixels of a photo, sent with its address and shown until the photo is read. |
| **Main photo**    | The first of an item's photos, shown for it in tiles, rows and search. |
| **File**          | An attachment that is a PDF or image kept as it was sent, such as a receipt or a manual. |
| **Web link**      | An attachment that is a web address, such as a manual's page. |
| **Upload**        | A photo or file Claude sent to a short-lived upload address, waiting to be attached by MCP tools; not yet an attachment. |

## Changes

| Term              | Meaning                                                    |
| ----------------- | ---------------------------------------------------------- |
| **History entry** | A record of one change: what changed, when, and by which actor. |
| **Actor**         | Who made a change: `app` (an account in the interface, kept by its username) or `mcp` (an AI Agent). |
| **Undo**          | Reversing a history entry.                                 |
| **Delete**        | Removing an item or location from view. Deleted things can be restored. Different from archive. |
| **Restore**       | Bringing a deleted item or location back into view, where it was. A restored location comes back empty. |
| **Merge**         | Folding one location into another: its items and the locations inside it move across, then it is deleted, keeping its own code. Folding one item into another, when it was recorded twice: its quantity is added, its tags joined, its details fill only what the other lacks, its attachments move across, then it is deleted. |
| **Reorder**       | Changing where a location comes among the locations beside it. |
| **Preview**       | What an MCP tool returns in place of acting, when the action deletes, merges, retires, imports or moves many. |
| **Confirmation**  | The single-use token returned with a preview, sent back to make the action happen. |

## Finding

| Term             | Meaning                                                     |
| ---------------- | ----------------------------------------------------------- |
| **Search**       | Finding items and locations across the whole home from typed words or a label code. |
| **Search result** | One item or location a search found, with the parts of its name that matched (its **marks**). |
| **Typo tolerance** | Search still matching a word typed with a letter wrong, missing, extra or swapped. |
| **Filter**       | A condition a search keeps items to: location (and everything inside it), category, tag, status or warranty. |
| **View**         | A built-in list across the whole home: Out, Missing, Warranty expiring soon, Recently added, Recently moved, Possible duplicates, Archive. |
| **Views pane**   | Every view and category with its count, shown beside a view's or a category's list on a wide screen. |
| **Possible duplicates** | Items sharing a name, ignoring case, anywhere in the home. An import's preview also counts those sharing a brand and model. |
| **Settings pane** | An admin's own account and everything they manage, shown beside each of those pages on a wide screen. |
| **Location pane** | The location tree shown beside the home page and a location's or item's page on a wide screen, with the current location lit. |
| **Reordering**   | Changing the order of the locations inside one location, in the location pane. Moving is putting one inside another. |
| **Tile**         | A location or item shown by its photos, with its name under them. |

## Access and running

| Term               | Meaning                                                   |
| ------------------ | --------------------------------------------------------- |
| **Owner**          | The household whose home it is; each person signs in with their own account. |
| **Account**        | One person's way in: a username, a password and a role. It is invited until its owner chooses a password, and can be disabled. |
| **Profile**        | An account's display name and photo. Both are optional. |
| **Display name**   | What a person is called wherever Binsight shows them, in place of their username. Stored as `name`. |
| **Password link**  | A single-use address an admin sends to one person, who chooses their account's password with it. Shown as "Invite link" for a new account. |
| **Role**           | What an account may do: `viewer` (shown as View), `editor` (Edit) or `admin` (Admin). Fixed; never user-defined. |
| **Private details** | What a View account does not see: price, serial number, order link, files, history and the insurance list. |
| **Login session**  | What keeps one device signed in: a secret in a cookie, ended by signing out. |
| **Device**         | One browser an account is signed in on, which has a login session. |
| **AI Agent**       | A program, such as Claude Code, that reaches the MCP server for one account and can do what that account can. Each has its own MCP credential. |
| **MCP credential** | The revocable secret one AI Agent uses to reach the MCP server. |
| **App address**    | The permanent web address of an install.                  |
| **Unreachable page** | The one page a browser keeps, shown when Binsight does not answer. It holds nothing from the home. |
| **Data directory** | The one folder holding the database, attachments and backups. |
| **Backup**         | A copy of the database and every stored file, taken daily into the data directory; the newest 14 are kept. Restoring one is done on the server, not in the app. |
| **Export**         | One zip of everything in the home: the data as JSON and CSV, with every photo and file. |
| **Import**         | Adding items, and the locations they name, from a CSV file, or a zip of one with the items' photos, as one change to undo. |
| **Insurance list** | A printable list of every item still owned, in the home or one location, with its photos, serial number, price and receipts, and their total. The requirements' "insurance export". |
| **Contents sheet** | A printable page of what a location holds, grouped by the location inside it each thing is kept in. |

## Words not to use

| Do not write                          | Write instead        | Why                         |
| ------------------------------------- | -------------------- | --------------------------- |
| container, storage, place, spot, area | location             | One word for a place.       |
| label (for a keyword)                 | tag                  | A label is the sticker.     |
| tag (for a sticker)                   | label                | A tag is a keyword.         |
| asset, product, thing, object, entry  | item                 | One word for a tracked thing. |
| stock, inventory level, count (of one item) | quantity       | Stock management is a non-goal. A count of records is still a count. |
| ID, number (for what is on a label)   | code                 | A location's code is its identifier; other records' identifiers are never shown. |
| user, member, login (for a person)    | account              | One word for who signed in. |
| remove (when it can be restored)      | delete, or archive   | They are different actions. |
| in use, borrowed, checked out         | out, or lent         | One status for a thing away from its place; lent when a person has it. |
| return, mark found                    | put back, or move    | Home again, or a new home.  |
