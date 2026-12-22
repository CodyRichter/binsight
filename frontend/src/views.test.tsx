import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { bin, cable, renderRoutes, site, stubPaths } from "@/lib/testing/routeTesting";
import { routes } from "./routes";

afterEach(() => {
  vi.unstubAllGlobals();
});

const out = { view: "out", title: "Out", count: 1 };
const archive = { view: "archive", title: "Archive", count: 0 };
test("/views lists every view with its count", async () => {
  stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
  });
  renderRoutes(routes, "/views");
  expect(await screen.findByRole("heading", { level: 1, name: "Views" })).toBeVisible();
  expect((await screen.findAllByRole("link", { name: "Out" }))[0].closest("li")).toHaveTextContent(
    "Out1",
  );
});

test("a built-in view lists its items with their paths and who has them", async () => {
  stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
    "/api/views/out": {
      items: [{ ...cable, status: "out", out_with: "Sam", out_at: "2026-11-16T12:00:00Z" }],
      next_cursor: null,
    },
  });
  renderRoutes(routes, "/views/out");
  expect(await screen.findByRole("heading", { level: 1, name: "Out" })).toBeVisible();
  const row = (await screen.findByRole("link", { name: "HDMI cable" })).closest("li");
  expect(row).toHaveTextContent(/Out with Sam/);
  // What a person has is not put back with the rest.
  expect(screen.queryByRole("button", { name: "Put all back" })).not.toBeInTheDocument();
  expect(screen.getByText("1 item")).toBeVisible();
});

/** The bodies sent to change statuses, in order. */
function statusesSent(fetched: ReturnType<typeof stubPaths>): unknown[] {
  return fetched.mock.calls
    .filter(([path]) => path === "/api/items/bulk/status")
    .map(([, init]) => JSON.parse(String(init?.body)) as unknown);
}

test("Put all back puts back every page of the Out view, but not what a person has", async () => {
  const page = (id: string, out_with: string | null, next_cursor: string | null) => ({
    items: [{ ...cable, id, name: id, status: "out", out_with }],
    next_cursor,
  });
  const fetched = stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
    "/api/views/out": page("drill", null, "2"),
    "/api/views/out?cursor=2": page("ladder", "Sam", "3"),
    "/api/views/out?cursor=3": page("saw", null, null),
    "/api/items/bulk/status": { items: [cable, cable], history_entry_id: "entry" },
  });
  renderRoutes(routes, "/views/out");
  await userEvent.click(await screen.findByRole("button", { name: "Put all back" }));
  expect(await screen.findByText("Put back 2 items")).toBeVisible();
  expect(statusesSent(fetched)).toEqual([{ item_ids: ["drill", "saw"], status: "in_place" }]);
});

test("the home page lists what is out, with one tap to put it back", async () => {
  const fetched = stubPaths({
    "/api/locations": { locations: [site, bin] },
    "/api/views": { items: [out, archive], next_cursor: null },
    "/api/views/out": {
      items: [{ ...cable, status: "out", out_with: null, out_at: "2026-11-16T12:00:00Z" }],
      next_cursor: null,
    },
    "/api/items/bulk/status": { items: [cable], history_entry_id: "entry" },
  });
  renderRoutes(routes, "/");
  const strip = await screen.findByRole("region", { name: "Out" });
  expect(strip).toHaveTextContent(/from Cables, Home/);
  await userEvent.click(screen.getByRole("button", { name: "Put back HDMI cable" }));
  expect(statusesSent(fetched)).toEqual([{ item_ids: ["hdmi"], status: "in_place" }]);
});

test("the home page says nothing about Out while everything is home", async () => {
  stubPaths({ "/api/locations": { locations: [site, bin] } });
  renderRoutes(routes, "/");
  expect(await screen.findByRole("heading", { level: 1, name: "Home" })).toBeVisible();
  expect(screen.queryByRole("region", { name: "Out" })).not.toBeInTheDocument();
});

test("an empty view says what it would list", async () => {
  stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
    "/api/views/archive": { items: [], next_cursor: null },
  });
  renderRoutes(routes, "/views/archive");
  expect(await screen.findByText("The archive is empty")).toBeVisible();
});

test("picking a category filter keeps only that category, in the address", async () => {
  stubPaths({
    "/api/categories": { items: [{ name: "Cables", item_count: 2 }], next_cursor: null },
    "/api/search": { results: [], next_cursor: null, count: 0 },
  });
  const { router } = renderRoutes(routes, "/search?q=");
  await userEvent.click(await screen.findByRole("checkbox", { name: "Category" }));
  await userEvent.click(await screen.findByRole("button", { name: "Cables" }));
  expect(router.state.location.search).toBe("?q=&category=Cables");
  expect(await screen.findByRole("checkbox", { name: "Cables" })).toBeChecked();
});
