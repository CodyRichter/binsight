# Testing

| Tests | Where | What they cover |
| --- | --- | --- |
| Backend | `backend/tests/features/` | Each feature's rules, through its service, and its routes |
| MCP | `backend/tests/mcp/` | Each tool, that destructive ones ask first, and what each role's AI Agent is given and told |
| Skill | `backend/tests/skills/` | The `add-from-photos` script, up to importing what it packs and sending crops for items that exist |
| Migrations | `backend/tests/test_migrations.py` | The migrations match the models and keep existing rows |
| Frontend | `frontend/src/` | Components, hooks and pages with logic of their own |
| Browser | `frontend/e2e/` | The [five main flows](acceptance.md), each page, and using the app by keyboard. `accessibility.spec.ts` checks WCAG 2.1 AA in light and dark. |

`scripts/check.sh` runs everything but the browser tests. Continuous
integration also runs those, against the container image.

## Writing a test

- Most tests belong in the backend, through a feature's service functions.
  Test a route only for what the route adds, such as validation and roles.
- A component gets a test when it has logic worth testing by itself.
- Backend tests get a fresh database. `backend/tests/builders.py` makes
  locations and items for them.
- Browser tests share one home, so each adds what it needs under names nothing
  else uses, with `frontend/e2e/homeData.ts`.
- Pass the time in. Don't read the clock.
- No test may need the internet.
- Name a test for what it proves:
  `test_a_location_cannot_move_into_itself_or_anything_inside_it`.
- Start a bug fix with a test that fails because of the bug.

## What we don't use

- Coverage targets, since tests that check nothing also meet them.
- Mocked databases, since SQLite is fast enough to use for real.
- Snapshots of pages. They fail on every visual change and get approved
  without a look.
