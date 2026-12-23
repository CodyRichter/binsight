import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { bin, renderRoutes, site, stubPaths } from "@/lib/testing/routeTesting";
import { routes } from "./routes";

afterEach(() => {
  vi.unstubAllGlobals();
});

const garage = { ...bin, id: "garage", name: "Garage", type: "room", item_count: 3 };
const shelf = { ...bin, id: "shelf", name: "Shelf", type: "shelf", parent_id: "garage" };
const cabin = { ...site, id: "cabin", name: "Cabin", item_count: 0 };

test("/ shows each room with what stands in it, then what lies loose in the room", async () => {
  const loose = { ...garage, direct_item_count: 2 };
  stubPaths({ "/api/locations": { locations: [site, loose, shelf, bin, cabin] } });
  renderRoutes(routes, "/");
  const home = await screen.findByRole("heading", { level: 1, name: "Home" });
  expect(within(home).getByRole("link")).toHaveAttribute("href", "/locations/home");
  const room = screen.getByRole("region", { name: "Garage" });
  expect(
    within(room)
      .getAllByRole("listitem")
      .map((tile) => tile.textContent),
  ).toEqual(["Shelf1 itemshelf", "In the room2 items"]);
  expect(within(room).queryByRole("link", { name: "Cables" })).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Cables" })).toBeVisible();
  expect(screen.getByRole("heading", { level: 2, name: "Cabin" })).toBeVisible();
});

const newHome = { ...site, item_count: 0 };
const emptyGarage = { ...garage, item_count: 0 };

/** What was sent to add locations, in order. */
function created(fetched: ReturnType<typeof stubPaths>) {
  return fetched.mock.calls
    .filter(([path, init]) => path === "/api/locations" && init?.method === "POST")
    .map(([, init]) => JSON.parse(String(init?.body)) as unknown);
}

test("/ in a new home offers the rooms it does not have, each added by one tap", async () => {
  const fetched = stubPaths({ "/api/locations": { locations: [newHome, emptyGarage] } });
  renderRoutes(routes, "/");
  const rooms = within(await screen.findByRole("region", { name: "Add a room" }));
  expect(rooms.queryByRole("button", { name: "Garage" })).not.toBeInTheDocument();
  await userEvent.click(rooms.getByRole("button", { name: "Kitchen" }));
  await userEvent.click(rooms.getByRole("button", { name: "Office" }));
  expect(created(fetched)).toEqual([
    { name: "Kitchen", type: "room", parent_id: "home" },
    { name: "Office", type: "room", parent_id: "home" },
  ]);
});

test("/ once something is stored offers rooms only under Add location", async () => {
  const fetched = stubPaths({ "/api/locations": { locations: [site, garage, shelf] } });
  renderRoutes(routes, "/");
  await userEvent.click(await screen.findByRole("button", { name: "Add location" }));
  expect(screen.queryByRole("region", { name: "Add a room" })).not.toBeInTheDocument();
  const question = within(await screen.findByRole("dialog", { name: "Add location" }));
  await userEvent.click(question.getByRole("button", { name: "Attic" }));
  expect(created(fetched)).toEqual([{ name: "Attic", type: "room", parent_id: "home" }]);
});

test("/ with every site deleted says there are no locations and adds a site", async () => {
  const fetched = stubPaths({ "/api/locations": { locations: [] } });
  renderRoutes(routes, "/");
  expect(await screen.findByText("No locations")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Add site" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "New site" }), "Home{Enter}");
  expect(created(fetched)).toEqual([{ name: "Home", type: "site", parent_id: null }]);
});
