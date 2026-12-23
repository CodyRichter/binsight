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

test("/ in a new install says there are no locations and adds the first site", async () => {
  const fetched = stubPaths({ "/api/locations": { locations: [] } });
  renderRoutes(routes, "/");
  expect(await screen.findByText("No locations")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Add site" }));
  await userEvent.type(await screen.findByRole("textbox", { name: "New site" }), "Home{Enter}");
  expect(fetched).toHaveBeenCalledWith(
    "/api/locations",
    expect.objectContaining({
      body: JSON.stringify({ name: "Home", type: "site", parent_id: null }),
    }),
  );
});
