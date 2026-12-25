# Backend

A FastAPI app that runs as one process. It serves the web API, the MCP
server Claude uses, and the built frontend. Data is in one SQLite file,
through SQLAlchemy.

## Run it

You need [uv](https://docs.astral.sh/uv/) and Node 24 or newer. Run
`scripts/setup.sh` once from the root of the repository, then from
`backend/`:

```bash
BINSIGHT_APP_ADDRESS=http://localhost:5173 BINSIGHT_DATA_DIRECTORY=../data \
  uv run uvicorn app.main:create_app --factory --reload
```

It listens on port 8000. The API is under `/api`, documented at `/api/docs`,
and the MCP server is at `/mcp`. For the pages, start the
[frontend](../frontend/README.md) beside it.

After changing a route or schema, run `npm run generate:types` in `frontend/`
and commit the result.

## Features

Each folder in `app/features/` is one feature. The frontend uses the same
names, with hyphens.

- `attachments`: photos, files and links on items and locations
- `auth`: accounts, roles, sign-in and MCP credentials
- `backups`: the daily backup
- `history`: what changed, undo, and restoring deleted things
- `import_export`: CSV and zip import, full export, insurance list, contents sheets
- `items`: adding, editing, taking, putting back, bulk edits and the inbox
- `labels`: label images and printing
- `locations`: the tree of places and their codes
- `scan`: the in-app QR scanner, in the frontend only
- `search`: search and its filters
- `views`: built-in lists such as Out and Missing

A feature's `service.py` is the only file other code may call. Its
`routes.py` holds the web API, and the matching MCP tools are in `app/mcp/`.

`scripts/code_map.py items` lists where everything in a feature is.

## Migrations

After changing a table in `app/models/`, write the migration against a
scratch data directory:

```bash
export BINSIGHT_APP_ADDRESS=http://localhost:5173 BINSIGHT_DATA_DIRECTORY=$(mktemp -d)
uv run alembic upgrade head
uv run alembic revision --autogenerate -m "Add a column"
```

The app applies new migrations when it starts, after copying the database.
