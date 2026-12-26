import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { memoryStorage } from "@/lib/testing/memoryStorage";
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

const garage = { ...site, id: "garage", name: "Garage", path: [{ id: "garage", name: "Garage" }] };
const shelf = {
  ...bin,
  id: "shelf",
  name: "Shelf",
  type: "shelf",
  parent_id: "garage",
  path: [...garage.path, { id: "shelf", name: "Shelf" }],
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(0));
});

/** A window this many em wide: min-width queries up to it match, nothing else does. */
function matchingWidths(em: number) {
  return (query: string) => {
    const minimum = /min-width: ([\d.]+)em/.exec(query);
    return {
      matches: minimum !== null && Number(minimum[1]) <= em,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };
  };
}

function openWindow(em: number, address: string, bodies: Record<string, unknown> = {}) {
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(em));
  const fetched = stubPaths({
    "/api/locations": { locations: [site, bin, garage, shelf] },
    "/api/items": { items: [cable], next_cursor: null },
    "/api/items/hdmi": cable,
    "/api/items/hdmi/attachments": { items: [], next_cursor: null },
    "/api/history": { items: [], next_cursor: null },
    ...bodies,
  });
  return { ...renderRoutes(routes, address), fetched };
}

test("at the widest, a location's page lights it in the pane with its branch open", async () => {
  openWindow(90, "/locations/cables");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  const current = await within(pane).findByRole("link", { name: "Cables" });
  expect(current).toHaveAttribute("aria-current", "page");
  expect(within(pane).getByRole("button", { name: "Collapse Home" })).toBeVisible();
});

test("a pane row opens its location", async () => {
  openWindow(90, "/locations/cables");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  await userEvent.click(await within(pane).findByRole("link", { name: "Home" }));
  expect(await screen.findByRole("heading", { level: 1, name: "Home" })).toBeVisible();
});

test("branches opened in the pane stay open on the next page", async () => {
  const { router } = openWindow(90, "/locations/cables");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  await userEvent.click(await within(pane).findByRole("button", { name: "Expand Garage" }));
  await act(() => router.navigate("/items/hdmi"));
  await act(() => router.navigate("/locations/home"));
  const after = await screen.findByRole("complementary", { name: "Locations" });
  expect(await within(after).findByRole("link", { name: "Shelf" })).toBeVisible();
});

test("beside the home page the pane opens every site and lights none", async () => {
  openWindow(90, "/");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  expect(await within(pane).findByRole("button", { name: "Collapse Garage" })).toBeVisible();
  expect(within(pane).getByRole("button", { name: "Collapse Home" })).toBeVisible();
  expect(pane.querySelector("[aria-current]")).toBeNull();
});

test("below the widest arrangement the pane is not rendered", async () => {
  openWindow(70, "/locations/cables");
  expect(await screen.findByRole("heading", { level: 1, name: "Cables" })).toBeVisible();
  expect(screen.queryByRole("complementary", { name: "Locations" })).not.toBeInTheDocument();
});

test("the pane's rows are one tab stop, the lit one, and the arrow keys move, open and leave them", async () => {
  openWindow(90, "/locations/cables");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  const current = await within(pane).findByRole("link", { name: "Cables" });
  const stops = within(pane)
    .getAllByRole("link")
    .concat(within(pane).getAllByRole("button"))
    .filter((control) => control.tabIndex === 0);
  expect(stops).toEqual([current, within(pane).getByRole("button", { name: "Reorder" })]);
  current.focus();
  await userEvent.keyboard("{ArrowDown}");
  expect(within(pane).getByRole("link", { name: "Garage" })).toHaveFocus();
  await userEvent.keyboard("{ArrowRight}");
  const shelfRow = within(pane).getByRole("link", { name: "Shelf" });
  expect(shelfRow).toBeVisible();
  await userEvent.keyboard("{ArrowRight}");
  expect(shelfRow).toHaveFocus();
  await userEvent.keyboard("{ArrowLeft}");
  expect(within(pane).getByRole("link", { name: "Garage" })).toHaveFocus();
});

test("reordering lists locations that open nothing, until Done or Escape", async () => {
  const { router } = openWindow(90, "/items/hdmi");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  await within(pane).findByRole("link", { name: "HDMI cable" });
  await userEvent.click(within(pane).getByRole("button", { name: "Reorder" }));
  expect(within(pane).queryAllByRole("link")).toEqual([]);
  expect(within(pane).queryByText("HDMI cable")).not.toBeInTheDocument();
  await userEvent.click(within(pane).getByRole("button", { name: "Garage" }));
  expect(router.state.location.pathname).toBe("/items/hdmi");
  await userEvent.click(within(pane).getByRole("button", { name: "Done" }));
  expect(within(pane).getByRole("link", { name: "HDMI cable" })).toBeVisible();
  await userEvent.click(within(pane).getByRole("button", { name: "Reorder" }));
  await userEvent.keyboard("{Escape}");
  expect(within(pane).getByRole("link", { name: "Garage" })).toBeVisible();
});

test("Reorder is there only for someone who may, with something to put in order", async () => {
  openWindow(90, "/", { "/api/auth/status": signedInAs("viewer") });
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  await within(pane).findByRole("link", { name: "Garage" });
  expect(within(pane).queryByRole("button", { name: "Reorder" })).not.toBeInTheDocument();
});

test("the pane names its rows without their codes", async () => {
  openWindow(90, "/locations/cables");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  await within(pane).findByRole("link", { name: "Cables" });
  expect(within(pane).queryByText("cables")).not.toBeInTheDocument();
});

test("the navigation starts collapsed to its icons, keeping their names, and stays expanded once opened", async () => {
  vi.stubGlobal("localStorage", memoryStorage());
  const { unmount } = openWindow(70, "/");
  const expand = await screen.findByRole("button", { name: "Expand navigation" });
  expect(expand).toHaveAttribute("aria-expanded", "false");
  const navigation = screen.getByRole("navigation", { name: "Main" });
  expect(within(navigation).getByRole("link", { name: "Home" })).toBeInTheDocument();
  await userEvent.click(expand);
  unmount();
  openWindow(70, "/");
  const collapse = await screen.findByRole("button", { name: "Collapse navigation" });
  expect(collapse).toHaveAttribute("aria-expanded", "true");
});

test("on an item's page the pane lights the item among its location's items", async () => {
  openWindow(90, "/items/hdmi");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  const current = await within(pane).findByRole("link", { name: "HDMI cable" });
  expect(current).toHaveAttribute("aria-current", "page");
  expect(within(pane).getByRole("link", { name: "Cables" })).not.toHaveAttribute("aria-current");
  expect(within(pane).getByRole("button", { name: "Collapse Cables" })).toBeVisible();
});

test("the pane's edge widens it from the keyboard, and the width is kept", async () => {
  vi.stubGlobal("localStorage", memoryStorage());
  const { unmount } = openWindow(90, "/locations/cables");
  const edge = await screen.findByRole("separator", { name: "Resize locations" });
  expect(edge).toHaveAttribute("aria-valuenow", "288");
  edge.focus();
  await userEvent.keyboard("{ArrowRight}{ArrowRight}");
  expect(edge).toHaveAttribute("aria-valuenow", "320");
  unmount();
  openWindow(90, "/locations/cables");
  const after = await screen.findByRole("separator", { name: "Resize locations" });
  expect(after).toHaveAttribute("aria-valuenow", "320");
  expect(document.documentElement.style.getPropertyValue("--bs-pane-width")).toBe("320px");
});

/** Holds back what the backend answers at one path until it is let go. */
function holdBack(fetched: ReturnType<typeof stubPaths>, path: string) {
  const answers = fetched.getMockImplementation() as typeof fetched;
  let letGo = () => {};
  const held = new Promise<void>((resolve) => (letGo = resolve));
  fetched.mockImplementation(async (asked, init) => {
    if (asked === path) await held;
    return answers(asked, init);
  });
  return () => act(async () => letGo());
}

test("the frame and the pane stay as they are while an item no list holds is read", async () => {
  const tape = { ...cable, id: "tape", name: "Tape" };
  const { router, fetched } = openWindow(90, "/locations/cables", { "/api/items/tape": tape });
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  const navigation = screen.getByRole("navigation", { name: "Main" });
  await within(pane).findByRole("link", { name: "Cables" });
  const letGo = holdBack(fetched, "/api/items/tape");
  await act(() => router.navigate("/items/tape"));
  expect(await screen.findByText("Loading")).toBeInTheDocument();
  expect(screen.getByRole("complementary", { name: "Locations" })).toBe(pane);
  expect(within(pane).getByRole("link", { name: "Cables" })).toBeVisible();
  await letGo();
  const title = await screen.findByRole("heading", { level: 1, name: "Tape" });
  await vi.waitFor(() => expect(title).toHaveFocus());
  expect(screen.getByRole("complementary", { name: "Locations" })).toBe(pane);
  expect(screen.getByRole("navigation", { name: "Main" })).toBe(navigation);
});

test("an item a list holds opens at once, before its own answer comes", async () => {
  const { fetched } = openWindow(90, "/locations/cables");
  const tile = await within(await screen.findByRole("main")).findByRole("link", {
    name: "HDMI cable",
  });
  const letGo = holdBack(fetched, "/api/items/hdmi");
  await userEvent.click(tile);
  expect(await screen.findByRole("heading", { level: 1, name: "HDMI cable" })).toBeVisible();
  expect(screen.queryByText("Loading")).not.toBeInTheDocument();
  await letGo();
});

test("the pane stays when part of the page fails", async () => {
  const consoleError = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const failed = answer(500, { error: { code: "internal", message: "Failed.", details: {} } });
  openWindow(90, "/items/hdmi", { "/api/history": failed });
  expect(
    await screen.findByRole("heading", { level: 1, name: "Something went wrong" }),
  ).toBeVisible();
  expect(screen.getByRole("complementary", { name: "Locations" })).toBeVisible();
  consoleError.mockRestore();
});

test("a location deleted elsewhere while the pane reads it leaves the page standing", async () => {
  const gone = { code: "location_not_found", message: "That location does not exist." };
  const { fetched } = openWindow(90, "/", {
    "/api/locations": { locations: [{ ...site, direct_item_count: 1 }, bin] },
    "/api/items": answer(404, { error: { ...gone, details: {} } }),
  });
  await vi.waitFor(() =>
    expect(fetched.mock.calls.some(([path]) => path.startsWith("/api/items?"))).toBe(true),
  );
  await act(() => new Promise((resolve) => setTimeout(resolve)));
  expect(await screen.findByRole("heading", { level: 1, name: "Home" })).toBeVisible();
  expect(screen.queryByText(gone.message)).not.toBeInTheDocument();
});

test("an item in the inbox has no pane beside it", async () => {
  openWindow(90, "/items/hdmi", { "/api/items/hdmi": { ...cable, home_location_id: null } });
  expect(await screen.findByRole("heading", { level: 1, name: "HDMI cable" })).toBeVisible();
  expect(screen.queryByRole("complementary", { name: "Locations" })).not.toBeInTheDocument();
});

test("the pane's row comes into view once its branch has been read", async () => {
  const scrolled = vi.spyOn(Element.prototype, "scrollIntoView");
  openWindow(90, "/items/hdmi");
  const pane = await screen.findByRole("complementary", { name: "Locations" });
  const row = await within(pane).findByRole("link", { name: "HDMI cable" });
  await vi.waitFor(() => expect(scrolled.mock.contexts).toContain(row));
  scrolled.mockRestore();
});

test("moving to another page reads the tree and the inbox count again", async () => {
  const { fetched } = openWindow(90, "/locations/cables");
  await userEvent.click(await screen.findByRole("link", { name: "HDMI cable", current: false }));
  await screen.findByRole("heading", { level: 1, name: "HDMI cable" });
  const asked = fetched.mock.calls.map(([path]) => path);
  for (const path of ["/api/locations", "/api/items/inbox/count"]) {
    expect(asked.filter((each) => each === path).length).toBeGreaterThan(1);
  }
});
