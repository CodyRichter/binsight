import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { answer, bin, cable, renderRoutes, site, stubPaths } from "@/lib/testing/routeTesting";
import { matchingWidths } from "@/lib/testing/windowWidth";
import { routes } from "./routes";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(0));
});

const out = { view: "out", title: "Out", count: 1 };
const archive = { view: "archive", title: "Archive", count: 0 };
const outCable = { ...cable, status: "out", out_with: "Sam", out_at: "2026-11-16T12:00:00Z" };

test("/views opens the first view with something in it", async () => {
  stubPaths({
    "/api/views": {
      items: [
        { ...out, count: 0 },
        { ...archive, count: 1 },
      ],
      next_cursor: null,
    },
    "/api/views/archive": {
      items: [{ ...cable, status: "sold", retired_at: new Date().toISOString() }],
      next_cursor: null,
    },
  });
  const { router } = renderRoutes(routes, "/views");
  const row = (await screen.findByRole("link", { name: "HDMI cable" })).closest("li");
  expect(row).toHaveTextContent(/Soldtoday/);
  expect(router.state.location.pathname).toBe("/views/archive");
});

test("/views opens Out when every view is empty", async () => {
  stubPaths({ "/api/views": { items: [{ ...out, count: 0 }, archive], next_cursor: null } });
  const { router } = renderRoutes(routes, "/views");
  expect(await screen.findByText("Nothing is out")).toBeVisible();
  expect(router.state.location.pathname).toBe("/views/out");
});

test("a built-in view lists its items with their paths and who has them", async () => {
  stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
    "/api/views/out": { items: [outCable], next_cursor: null },
  });
  renderRoutes(routes, "/views/out");
  const row = (await screen.findByRole("link", { name: "HDMI cable" })).closest("li");
  expect(row).toHaveTextContent(/Cables.*Lent to Sam/);
  // What a person has is not put back with the rest.
  expect(screen.queryByRole("button", { name: "Put all back" })).not.toBeInTheDocument();
});

test("the Out view says since when, and leaves Out to its title", async () => {
  stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
    "/api/views/out": {
      items: [{ ...outCable, out_with: null, out_at: new Date().toISOString() }],
      next_cursor: null,
    },
  });
  renderRoutes(routes, "/views/out");
  const row = (await screen.findByRole("link", { name: "HDMI cable" })).closest("li");
  expect(row).toHaveTextContent(/today/);
  expect(row).not.toHaveTextContent(/Out/);
});

test("without the pane, chips go from one view to another, those with items first", async () => {
  stubPaths({
    "/api/views": { items: [archive, out], next_cursor: null },
    "/api/views/out": { items: [outCable], next_cursor: null },
    "/api/views/archive": { items: [], next_cursor: null },
  });
  renderRoutes(routes, "/views/out");
  const chips = await screen.findByRole("navigation", { name: "Views" });
  const names = () =>
    within(chips)
      .getAllByRole("link")
      .map((chip) => chip.textContent);
  await waitFor(() => expect(names()).toEqual(["Out1", "Archive0"]));
  await userEvent.click(within(chips).getByRole("link", { name: /^Archive/ }));
  expect(await screen.findByText("The archive is empty")).toBeVisible();
  const lit = screen.getByRole("navigation", { name: "Views" });
  expect(within(lit).getByRole("link", { current: "page" })).toHaveTextContent("Archive");
});

const cables = {
  "/api/categories": { items: [{ name: "Cables", item_count: 1 }], next_cursor: null },
  "/api/search": {
    results: [{ kind: "item", item: cable, marks: [] }],
    next_cursor: null,
    count: 1,
  },
};

test("without the pane, a chip picks a category and then leaves it", async () => {
  const fetched = stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
    ...cables,
  });
  const { router } = renderRoutes(routes, "/views/out");
  await userEvent.click(await screen.findByRole("checkbox", { name: "Category" }));
  await userEvent.click(await screen.findByRole("button", { name: "Cables" }));
  expect(await screen.findByRole("link", { name: "HDMI cable" })).toBeVisible();
  expect(router.state.location.pathname).toBe("/views/category/Cables");
  expect(fetched.mock.calls.map(([path]) => path)).toContain("/api/search?query=&category=Cables");
  await userEvent.click(screen.getByRole("checkbox", { name: "Cables" }));
  await waitFor(() => expect(router.state.location.pathname).toBe("/views/out"));
});

test("at the widest, the pane lists the views and categories and lights the one showing", async () => {
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(90));
  stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
    "/api/views/archive": { items: [], next_cursor: null },
    ...cables,
  });
  renderRoutes(routes, "/views/archive");
  const pane = await screen.findByRole("complementary", { name: "Views" });
  expect(await within(pane).findByRole("link", { current: "page" })).toHaveTextContent("Archive");
  await userEvent.click(await within(pane).findByRole("link", { name: "Cables" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Cables" })).toBeVisible();
  expect(await screen.findByText("1 item")).toBeVisible();
  expect(within(pane).getByRole("link", { current: "page" })).toHaveTextContent("Cables");
  expect(screen.queryByRole("navigation", { name: "Views" })).not.toBeInTheDocument();
});

test("the pane failing to read the categories leaves the view beside it", async () => {
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(90));
  stubPaths({
    "/api/views": { items: [out, archive], next_cursor: null },
    "/api/views/out": { items: [outCable], next_cursor: null },
    "/api/categories": answer(500, { error: { code: "internal", message: "Broken" } }),
  });
  renderRoutes(routes, "/views/out");
  expect(await screen.findByRole("link", { name: "HDMI cable" })).toBeVisible();
  expect(screen.queryByRole("heading", { name: "Categories" })).not.toBeInTheDocument();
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
  expect(await screen.findByText("Put 2 items back")).toBeVisible();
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
