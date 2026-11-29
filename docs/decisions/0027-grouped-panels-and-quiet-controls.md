# 0027: Sections sit on panels, controls have three weights, and a record shows only what it holds

Status: Accepted. Amends [0011](0011-design-language.md)'s design language
and part of [0023](0023-desktop-panes-and-mouse-density.md).

## Context

The design language was written before there was an app to look at. With
every page built, the owner found it clunky to use and hard to read:

- Grouping was done only with lines. "Rows, not cards" left every page a
  stack of hairlines on one gray, with a black rule under each section
  header and a hairline after the last row leading to nothing. Where a group
  started and ended had to be counted out.
- Every section paid the same overhead, so Settings spent about 1,150px on
  eleven rows, and its group label sat above its section headers in smaller
  type than them.
- Every control was the same outlined rectangle (search, Scan, Move, More,
  the stepper, filter chips, Sign out), while lesser actions came in two
  more looks: bold underlined text and a muted "Add".
- An item's page listed all eleven details, each empty one as "Add", with
  the names bolder than the values. The page read as a form to fill, not as
  the thing, which went against the language's own "optional fields are
  invisible until wanted".
- With a mouse, an item row's select box kept an empty column of its own,
  so rows and the headers above them started at different edges.

## Decision

- A list section's rows sit together on a **panel**: `surface`, a hairline
  border, `radius-md`, no shadow, held to the gutter. The section header is
  a plain heading above it, with no rule. Rows in a panel have hairlines
  between them, none after the last. Sheets, the location pane and print
  pages keep bare rows.
- Settings has two tiers, its title and its sections, and no settings
  groups. Sections that held one row fold into a neighbor.
- Controls come in three weights: primary (`accent`), default (outlined)
  and quiet (no border or fill until hovered). Quiet replaces the
  underlined subtle button and the bordered More and Scan.
- An item's Details shows Category, Tags and Notes, then only the details
  that have a value, and one quiet "Add detail" that lists the rest. Names
  are `muted`; values are `ink`. Where the item is reads under its title,
  at body size.
- From 62em with a mouse, the select box sits over the thumbnail as it
  does on a touch screen, and an item row's Move stays visible, `muted`.
  The location row's drag handle and add button stay hover-only.
- From 62em the content column fills the window up to `frame-max`
  (1280px), the location pane included, so every page and the top bar end
  at one right edge. It replaces `content-max-wide`.

## Why

- A panel makes a group visible at a glance, which is what the lines were
  failing to do; one bordered block per section is less ink than a rule
  plus a hairline per row.
- Fewer heading tiers and less fixed space per section let a short section
  cost what it holds.
- Three weights let the page say which actions matter. Quiet controls stop
  every rarely used action from looking like a button to press.
- An item is opened to answer "what is it and where is it". Empty details
  answer neither, and listing them made the filled ones hard to find.
- A control hidden until hover, or a column reserved for one, costs a
  mouse user the same discoverability and room the phone never loses.
- A column capped short of the window left a strip on some pages and not
  others, so the right edge moved as you went between them.

## Cost

- "Rows, not cards" was one of the four rules that gave the app its look.
  Panels move it toward a familiar settings-list look, kept apart by the
  yellow, the code chips and the tote-black dark mode.
- The gutter rule gains a second edge: a panel sits at the gutter and its
  rows keep `space-md` inside it.
- Every measurement test and specimen that pins a row or section height
  changes with it.
- Filling a detail not yet shown takes one more tap: "Add detail", then the
  detail.
