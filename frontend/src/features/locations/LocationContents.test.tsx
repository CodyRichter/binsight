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
  vi.restoreAllMocks();
});

/** Gives the page room for its two areas side by side, as jsdom lays nothing out. */
function onAComputer() {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1000);
}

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
  onAComputer();
  openCables();
  expect(await screen.findByText("1 location, 1 item")).toBeVisible();
  expect(screen.getByRole("link", { name: "Pouch" })).toHaveAttribute("href", "/locations/pouch");
  await userEvent.click(screen.getByText("Everything inside"));
  const found = await screen.findByRole("link", { name: "Adapter" });
  expect(found.closest("li")).toHaveTextContent("AdapterPouch");
  expect(screen.queryByRole("link", { name: "Pouch" })).not.toBeInTheDocument();
});

test("with nothing in the locations inside there is no Everything inside", async () => {
  onAComputer();
  openCables({ item_count: 1 });
  expect(await screen.findByText("1 location, 1 item")).toBeVisible();
  expect(screen.queryByText("Everything inside")).not.toBeInTheDocument();
});

test("a location's tile shows the photos the backend picked for it", async () => {
  const photos = ["a", "b"].map((id) => ({ url: `/api/attachments/${id}/file`, preview: null }));
  stubPaths({
    "/api/locations": { locations: [site, bin, { ...pouch, tile_photos: photos }] },
    "/api/items": { items: [], next_cursor: null },
  });
  renderRoutes(routes, "/locations/cables");
  const tile = (await screen.findByRole("link", { name: "Pouch" })).closest("li");
  await waitFor(() => expect(tile?.querySelectorAll("img")).toHaveLength(2));
});

test("with room, what is inside and the details both show, with no tabs", async () => {
  onAComputer();
  openCables({ summary: "Spare network cables" });
  expect(await screen.findByRole("region", { name: "Inside" })).toBeVisible();
  expect(screen.getByRole("region", { name: "Details" })).toHaveTextContent("Spare network cables");
  expect(screen.queryByRole("tab")).not.toBeInTheDocument();
});

test("on a phone a location opens on what is inside, with its details one tap away", async () => {
  openCables({ summary: "Spare network cables" });
  expect(await screen.findByRole("tab", { name: "Inside 2" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(screen.getByRole("textbox", { name: "Add an item" })).toBeVisible();
  expect(screen.getByText("Spare network cables")).not.toBeVisible();
  await userEvent.click(screen.getByRole("tab", { name: "Details" }));
  expect(screen.getByRole("tabpanel", { name: "Details" })).toHaveTextContent(
    "Spare network cables",
  );
  expect(screen.queryByRole("textbox", { name: "Add an item" })).not.toBeInTheDocument();
});
