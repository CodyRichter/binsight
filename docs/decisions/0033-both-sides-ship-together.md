# 0033: A change ships both sides together, and is seen on real pages

## Context

The app and Claude should never differ in what they can do, and pages should
be written against a backend that exists. Components were once drawn from
sample data on a page of their own, `/design`, which more than half of the
frontend changes then also had to keep up to date.

## Decision

- A change ships its service functions, routes, MCP tools, pages and tests
  together. If it is split into two pull requests, the backend lands first.
- A backend feature folder may exist before its frontend one. A frontend
  feature folder needs its backend one, except those that are frontend only.
- There is no page of samples, and no sample copy of a component or a page.
  To look at a component, open a page that uses it, or picture it with
  `npm run look`. A test of how something looks or measures runs on a real
  page.

## Why

- Pages are written against generated types that already exist.
- A component changes in one place, and what is looked at and tested is what
  is used. A copy drifts from the real one and is still maintained.

## Cost

- No one page shows every component in every state. A state that is hard to
  reach, such as a refusal, has to be brought about to be seen.
- A new component can't be tried before a page uses it.
