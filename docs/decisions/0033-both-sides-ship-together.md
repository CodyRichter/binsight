# 0033: A change ships both sides together, and a page is shown only as itself

Status: Accepted. Replaces 0013, 0014 and 0015, which ordered the building
of version 1.0 and are in git history. Amended by
[0034](0034-no-design-page.md).

## Context

Three decisions set the order the first version was built in and when each
page's sample copy was deleted. That work is finished. What still applies is
how a change is split between the backend and the frontend, and what
`/design` may hold.

## Decision

- A change ships its service functions, routes, MCP tools, pages and tests
  together. If it is split into two pull requests, the backend lands first.
- A backend feature folder may exist before its frontend one. A frontend
  feature folder needs its backend one, except those that are frontend only.
- `/design` shows tokens and components, never a copy of a page. A new
  template may be drawn there from sample data first; the change that builds
  its real page deletes that copy, its route and its tests.

## Why

- The app and Claude never differ in what they can do.
- Pages are written against generated types that already exist.
- A copy of a page drifts from the real one and is still maintained.

## Cost

- A template can only be seen on its real page, with real data.
