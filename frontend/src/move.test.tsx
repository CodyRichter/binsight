import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { answer, bin, cable, renderRoutes, signedIn, site } from "@/lib/testing/routeTesting";
import { routes } from "./routes";
import { memoryStorage } from "@/lib/testing/memoryStorage";

const detect = vi.fn<() => Promise<{ rawValue: string }[]>>();
vi.mock("@/features/scan/detector", () => ({ qrDetector: () => ({ detect }) }));

const tools = {
  ...bin,
  id: "K7Q-4MZ",
  name: "Tools",
  path: [...site.path, { id: "K7Q-4MZ", name: "Tools", type: "bin" }],
};
const box = {
  ...bin,
  id: "B0X-016",
  name: "Small box",
  parent_id: "cables",
  path: [...bin.path, { id: "B0X-016", name: "Small box", type: "bin" }],
};
const charger = { ...cable, id: "charger", name: "USB-C charger", quantity: 1 };

/** The rest of the browser's navigator stays as it is, since hover labels read it. */
function stubCamera(getUserMedia: () => Promise<unknown>) {
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
}

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryStorage());
  stubCamera(() => Promise.resolve({ getTracks: () => [] }));
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, "readyState", "get").mockReturnValue(4);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function home(moved = vi.fn(), answered = true) {
  const fetchStub = vi.fn((path: string, init?: RequestInit) => {
    const route = String(path).split("?")[0];
    if (init?.method === "POST") moved(route, init.body);
    if (init?.method === "POST" && !answered) return new Promise<Response>(() => undefined);
    const answers: Record<string, unknown> = {
      "/api/auth/status": signedIn,
      "/api/items/inbox/count": { count: 0 },
      "/api/labels/print-address": { print_address: null },
      "/api/locations": { locations: [site, bin, tools, box] },
      "/api/items": { items: [cable, charger], next_cursor: null },
      "/api/locations/cables/move": { ...bin, parent_id: "K7Q-4MZ", history_entry_id: "e2" },
    };
    return Promise.resolve(answer(200, answers[route]));
  });
  vi.stubGlobal("fetch", fetchStub);
  return moved;
}

test("moving a selected item it off its location's list before the answer comes", async () => {
  const moved = home(vi.fn(), false);
  renderRoutes(routes, "/locations/cables");
  await userEvent.click(await screen.findByRole("checkbox", { name: "Select USB-C charger" }));
  const bar = screen.getByRole("group", { name: "Selected rows" });
  await userEvent.click(within(bar).getByRole("button", { name: "Move" }));
  const sheet = await screen.findByRole("dialog", { name: "Move 1 item to" });
  expect(within(sheet).queryByRole("option", { name: /^Cables/ })).toBeNull();
  await userEvent.click(within(sheet).getByRole("option", { name: /^Tools/ }));
  await waitFor(() => expect(screen.queryByRole("link", { name: "USB-C charger" })).toBeNull());
  expect(screen.getByRole("link", { name: "HDMI cable" })).toBeVisible();
  expect(moved).toHaveBeenCalledWith(
    "/api/items/bulk/move",
    '{"item_ids":["charger"],"location_id":"K7Q-4MZ"}',
  );
});

test("taking an item from a list says it is out before the answer comes", async () => {
  const sent = home(vi.fn(), false);
  renderRoutes(routes, "/locations/cables");
  await userEvent.click(await screen.findByRole("button", { name: "Take out USB-C charger" }));
  const row = screen.getByRole("link", { name: "USB-C charger" }).closest("li");
  expect(row).toHaveTextContent("Out");
  expect(screen.getByRole("button", { name: "Put back USB-C charger" })).toBeVisible();
  expect(sent).toHaveBeenCalledWith(
    "/api/items/bulk/status",
    '{"item_ids":["charger"],"status":"out"}',
  );
});

test("a bin's Move leaves out what is inside it, and a scanned label moves it there", async () => {
  const moved = home();
  renderRoutes(routes, "/locations/cables");
  await userEvent.click(await screen.findByRole("button", { name: "Move" }));
  const sheet = await screen.findByRole("dialog", { name: "Move to" });
  const offered = await within(sheet).findByRole("option", { name: /^Tools/ });
  await waitFor(() => expect(offered).toBeVisible());
  expect(within(sheet).queryByRole("option", { name: /^Small box/ })).toBeNull();
  detect.mockResolvedValue([{ rawValue: "https://binsight.example/l/B0X-016" }]);
  await userEvent.click(within(sheet).getByRole("button", { name: "Scan destination" }));
  expect(await within(sheet).findByText("Can't move into Small box")).toBeVisible();
  detect.mockResolvedValue([{ rawValue: "https://binsight.example/l/K7Q-4MZ" }]);
  expect(await screen.findByText("Moved to Tools")).toBeVisible();
  expect(moved).toHaveBeenCalledWith("/api/locations/cables/move", '{"parent_id":"K7Q-4MZ"}');
});

test("in Move, Enter goes to the first location that matches what is typed", async () => {
  const moved = home();
  renderRoutes(routes, "/locations/cables");
  await userEvent.click(await screen.findByRole("button", { name: "Move" }));
  const question = await screen.findByRole("dialog", { name: "Move to" });
  const field = within(question).getByRole("combobox", { name: "Search locations" });
  await within(question).findByRole("option", { name: /^Tools/ });
  await userEvent.type(field, "{Enter}");
  expect(moved).not.toHaveBeenCalled();
  await userEvent.type(field, "too{Enter}");
  expect(await screen.findByText("Moved to Tools")).toBeVisible();
  expect(moved).toHaveBeenCalledWith("/api/locations/cables/move", '{"parent_id":"K7Q-4MZ"}');
});

test("/scan opens a scanned label's page, and a typed code does the same", async () => {
  home();
  detect.mockResolvedValue([{ rawValue: "a shopping list" }]);
  const { router } = renderRoutes(routes, "/scan");
  expect(await screen.findByText("That isn't a Binsight label")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Type the code" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Code" }), "k7q4mz{Enter}");
  await waitFor(() => expect(router.state.location.pathname).toBe("/locations/K7Q-4MZ"));
});

test("/scan says how to allow the camera when it is refused", async () => {
  home();
  stubCamera(() => Promise.reject(new Error("NotAllowedError")));
  renderRoutes(routes, "/scan");
  expect(await screen.findByText(/Allow the camera/)).toBeVisible();
});
