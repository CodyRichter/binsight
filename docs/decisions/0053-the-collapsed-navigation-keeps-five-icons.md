# 0053: The collapsed navigation keeps five icons

Status: Accepted. Amends [0023](0023-desktop-panes-and-mouse-density.md) and
[0028](0028-tree-lists-items-and-the-pane-resizes.md).

## Context

The side navigation starts collapsed, and showed an icon for every view with
something in it:

- It could reach twelve icons, and the owner found nine too many to take in.
- Few of the views' icons can be guessed. "Recently added" is a plus in a
  square, which looks like Add.
- Icons came and went as views filled and emptied, so none kept its place.
- The names were the browser's own `title`, which is slow to show and never
  shows for keyboard focus.

## Decision

- Collapsed, the navigation is always Home, Inbox, Views, Settings and the
  button that expands it. Views opens the list of every view with its count,
  and is lit on each view's page.
- Each icon has a hover label to its right.
- Expanded, the navigation still lists the views that have something in them.

## Why

- These are the destinations of the phone's bottom bar, so the app has one
  set to learn.
- A view is known by its name and count, and both the list of views and the
  expanded navigation show them.
- What is out is on the home page already.

## Cost

- While collapsed, one view is two clicks away instead of one.
