import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { cable, bin, renderRoutes, site, stubPaths } from "@/lib/testing/routeTesting";
import { routes } from "@/routes";

const pouch = {
  ...bin,
  id: "pouch",
  name: "Pouch",
  parent_id: "cables",
  path: [...bin.path, { id: "pouch", name: "Pouch", type: "bin" }],
};
const adapter = { ...cable, id: "adapter", name: "Adapter", home_location_id: "pouch" };

afterEach(() => {
  vi.unstubAllGlobals();
});

function openCables(changes: object = {}) {
  stubPaths({
    "/api/locations": { locations: [site, { ...bin, item_count: 2, ...changes }, pouch] },
    "/api/items": { items: [cable], next_cursor: null },
    "/api/items?location_id=cables&everything_inside=true&limit=200": {
      items: [cable, { ...adapter, path: pouch.path }],
      next_cursor: null,
    },
  });
  renderRoutes(routes, "/locations/cables");
}

test("what is inside is counted, and Everything inside says where each thing is", async () => {
  openCables();
  expect(await screen.findByText("1 location, 1 item")).toBeVisible();
  expect(screen.getByRole("link", { name: "Pouch" })).toHaveAttribute("href", "/locations/pouch");
  await userEvent.click(screen.getByText("Everything inside"));
  const found = await screen.findByRole("link", { name: "Adapter" });
  expect(found.closest("li")).toHaveTextContent("AdapterPouch");
  expect(screen.queryByRole("link", { name: "Pouch" })).not.toBeInTheDocument();
});

test("with nothing in the locations inside there is no Everything inside", async () => {
  openCables({ item_count: 1 });
  expect(await screen.findByText("1 location, 1 item")).toBeVisible();
  expect(screen.queryByText("Everything inside")).not.toBeInTheDocument();
});

test("a location's tile shows the photos the backend picked for it", async () => {
  const urls = ["/api/attachments/a/file", "/api/attachments/b/file"];
  stubPaths({
    "/api/locations": { locations: [site, bin, { ...pouch, tile_photo_urls: urls }] },
    "/api/items": { items: [], next_cursor: null },
  });
  renderRoutes(routes, "/locations/cables");
  const tile = (await screen.findByRole("link", { name: "Pouch" })).closest("li");
  await waitFor(() => expect(tile?.querySelectorAll("img")).toHaveLength(2));
});
