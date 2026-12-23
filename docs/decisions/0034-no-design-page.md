# 0034: Components are seen on real pages, not on a page of their own

Status: Accepted. Amends [0033](0033-both-sides-ship-together.md), which let
`/design` show tokens and components.

## Context

`/design` drew every token and component from sample data, in development
builds only. It came before the app's pages, to settle the look. Every page
is now built, and more than half of the frontend changes since 1.0 also had
to change the samples. It had about 1,000 lines, its own job in continuous
integration, and options on components that nothing else used.

## Decision

- There is no `/design` page and no sample copy of a component or a page.
- To look at a component, open a page that uses it, or picture it with
  `npm run look`.
- A test of how something looks or measures runs on a real page.

## Why

- A component changes in one place.
- What is looked at and tested is what is used, with real data.

## Cost

- No one page shows every component in every state. A state that is hard to
  reach, such as a refusal, has to be brought about to be seen.
- A new component can't be tried before a page uses it.
