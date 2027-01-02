import { stubPaths } from "./routeTesting";

/** What every page of Settings asks for, with nothing in it. */
export const nothingElse = {
  "/api/auth/devices": { devices: [] },
  "/api/auth/mcp-credentials": { items: [], next_cursor: null },
  "/api/insurance-list": { item_count: 386 },
};

export const listed = (...items: object[]) => ({ items, next_cursor: null });
export const alex = {
  id: "alex",
  username: "alex",
  name: null,
  photo: null,
  role: "editor",
  state: "active",
  created_at: "2026-12-20T12:00:00Z",
};

export const sam = { ...alex, id: "sam", username: "sam", role: "admin" };
export const laptop = {
  id: "laptop",
  name: "Laptop",
  account_id: "alex",
  works: true,
  created_at: "2026-12-20T12:00:00Z",
  last_used_at: null,
};
/** One agent of sam's, and two of alex's. */
export const everyonesAgents = {
  "/api/auth/accounts": listed(sam, alex),
  "/api/auth/mcp-credentials": listed(
    {
      ...laptop,
      id: "own",
      name: "Own",
      account_id: "sam",
      last_used_at: new Date().toISOString(),
    },
    laptop,
    { ...laptop, id: "old", name: "Old", works: false },
  ),
};

/** Answers what an admin's pages of Settings ask for, and with the bodies given. */
export function stubSettings(bodies: Record<string, unknown> = {}) {
  return stubPaths({
    ...nothingElse,
    "/api/auth/accounts": listed(alex),
    "/api/auth/mcp-credentials": listed(),
    "/api/backups": { backups: [] },
    "/api/locations": { locations: [] },
    ...bodies,
  });
}
