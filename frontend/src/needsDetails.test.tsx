import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import {
  answer,
  bin,
  cable,
  renderRoutes,
  signedInAs,
  site,
  stubPaths,
} from "@/lib/testing/routeTesting";
import { routes } from "./routes";

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

const photo = { url: "/api/attachments/a1/file", preview: null };
const inBin = { ...cable, id: "in-bin", name: null, quantity: 1, photo };
const nowhere = { ...inBin, id: "nowhere", home_location_id: null, path: [] };
const tape = { ...nowhere, id: "tape", name: "Tape", photo: null };

/** The view's page with these items in it, and the home's locations. */
function openNeedsDetails(items: unknown[], more: Record<string, unknown> = {}) {
  const summary = { view: "needs-details", title: "Needs details", count: items.length };
  const fetched = stubPaths({
    "/api/views": { items: [summary], next_cursor: null },
    "/api/views/needs-details": { items, next_cursor: null },
    "/api/locations": { locations: [site, bin] },
    ...more,
  });
  return { fetched, ...renderRoutes(routes, "/views") };
}

function sent(fetched: ReturnType<typeof stubPaths>, method: string) {
  return fetched.mock.calls
    .filter(([, init]) => init?.method === method)
    .map(([path, init]) => [path, JSON.parse(String(init?.body))]);
}

test("Views opens what needs details: unnamed photos first, then what has no location", async () => {
  openNeedsDetails([inBin, nowhere, tape]);
  const unnamed = await screen.findByRole("region", { name: "No name" });
  const tiles = within(unnamed).getAllByRole("listitem");
  expect(tiles.map((tile) => tile.textContent)).toEqual(["HomeCables", "No location"]);
  expect(within(tiles[0]).getByRole("link", { name: "Unnamed" })).toHaveAttribute(
    "href",
    "/items/in-bin",
  );
  expect(screen.getByRole("heading", { level: 2, name: "No location1" })).toBeVisible();
  const row = screen.getByRole("link", { name: "Tape" }).closest("li");
  expect(row).toHaveTextContent(/^TapeAdded .+Move$/);
  expect(screen.getByRole("link", { name: "Views: 3 need details" })).toBeInTheDocument();
});

test("Enter names an item and goes on to the next one's field", async () => {
  const { fetched } = openNeedsDetails([inBin, nowhere], {
    "/api/items/in-bin": { history_entry_id: "entry" },
  });
  const [first, second] = await screen.findAllByRole("textbox", { name: "Name this item" });
  await userEvent.type(first, "Multimeter{Enter}");
  expect(second).toHaveFocus();
  expect(sent(fetched, "PATCH")).toEqual([["/api/items/in-bin", { name: "Multimeter" }]]);
  expect(await screen.findByText("Named Multimeter")).toBeVisible();
});

test("Escape, and leaving a field empty, name nothing", async () => {
  const { fetched } = openNeedsDetails([inBin, nowhere]);
  const [first, second] = await screen.findAllByRole("textbox", { name: "Name this item" });
  await userEvent.type(first, "Mult{Escape}");
  expect(first).toHaveValue("");
  await userEvent.click(second);
  await userEvent.tab();
  expect(sent(fetched, "PATCH")).toEqual([]);
});

test("a refused name brings the photo back with Retry", async () => {
  openNeedsDetails([inBin], {
    "/api/items/in-bin": answer(422, { error: { code: "invalid", message: "Too long." } }),
  });
  const field = await screen.findByRole("textbox", { name: "Name this item" });
  await userEvent.type(field, "Multimeter{Enter}");
  expect(await screen.findByText("Too long.")).toBeVisible();
  expect(await screen.findByRole("textbox", { name: "Name this item" })).toBeVisible();
});

test("the last place something was moved to is offered in one tap", async () => {
  localStorage.setItem("binsight.recent-destinations", JSON.stringify(["gone", "cables"]));
  const { fetched } = openNeedsDetails([tape], {
    "/api/items/tape/move": { history_entry_id: "entry" },
  });
  expect(await screen.findByRole("button", { name: "Elsewhere" })).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Move to Cables" }));
  expect(sent(fetched, "POST")).toEqual([["/api/items/tape/move", { location_id: "cables" }]]);
  expect(await screen.findByText("Moved to Cables")).toBeVisible();
});

test("someone who may only look sees what needs details, with nothing to change", async () => {
  openNeedsDetails([inBin, tape], { "/api/auth/status": signedInAs("viewer") });
  expect(await screen.findByText("Unnamed")).toBeVisible();
  expect(screen.getByRole("link", { name: "Tape" })).toBeVisible();
  await waitFor(() => expect(screen.queryByRole("textbox", { name: /Name/ })).toBeNull());
  expect(screen.queryByRole("button", { name: "Move" })).not.toBeInTheDocument();
});

test("with nothing in it, the view says what shows there", async () => {
  stubPaths({ "/api/views/needs-details": { items: [], next_cursor: null } });
  renderRoutes(routes, "/views/needs-details");
  expect(await screen.findByText("Nothing needs details")).toBeVisible();
  expect(screen.getByText("Items with no name or no location show here")).toBeVisible();
});
