import { screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { answer, cable } from "@/lib/testing/routeTesting";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { LocationHeader } from "./LocationHeader";
import { LocationShownHeader } from "./LocationShownHeader";
import type { Location } from "./useLocations";

function sampleLocation(overrides: Partial<Location> = {}): Location {
  return {
    id: "K7Q-4MZ",
    name: "Spare cables",
    type: "bin",
    icon: null,
    own_item_id: null,
    parent_id: "H4P-2RN",
    summary: null,
    path: [
      { id: "H4P-2RN", name: "Garage", type: "site" },
      { id: "K7Q-4MZ", name: "Spare cables", type: "bin" },
    ],
    direct_item_count: 3,
    item_count: 3,
    photo_url: null,
    deleted_at: null,
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Answers the list of everything inside with items of these statuses, and any change. */
function holding(...items: { status: string; out_with?: string }[]) {
  const listed = items.map((item, index) => ({ ...cable, id: String(index), ...item }));
  const fetched = vi.fn((path: string, init?: RequestInit) =>
    Promise.resolve(
      init?.method !== "POST" && path.startsWith("/api/items?")
        ? answer(200, { items: listed, next_cursor: null })
        : answer(200, { items: listed, history_entry_id: "entry" }),
    ),
  );
  vi.stubGlobal("fetch", fetched);
  const sent = () => {
    const call = fetched.mock.calls.find(([path]) => path === "/api/items/bulk/status");
    return JSON.parse(String(call?.[1]?.body)) as unknown;
  };
  return { sent, fetched };
}

test("Take on a bin takes everything inside it", async () => {
  const { sent } = holding({ status: "in_place" }, { status: "in_place" });
  const { user } = renderWithTheme(
    <LocationHeader location={sampleLocation()} hasChildren={false} />,
  );
  await user.click(await screen.findByRole("button", { name: "Take" }));
  expect(sent()).toEqual({ location_id: "K7Q-4MZ", status: "out" });
  await user.click(screen.getByRole("button", { name: "More" }));
  expect(await screen.findByRole("menuitem", { name: "Contents sheet" })).toBeVisible();
});

test("once nothing in a bin is in its place, the button puts it all back", async () => {
  const { sent } = holding({ status: "out" }, { status: "out", out_with: "Sam" });
  const { user } = renderWithTheme(
    <LocationHeader location={sampleLocation()} hasChildren={false} />,
  );
  await user.click(await screen.findByRole("button", { name: "Put back" }));
  expect(sent()).toEqual({ location_id: "K7Q-4MZ", status: "in_place" });
});

test("a bin with some things out offers Take, and putting them back in More", async () => {
  const { sent } = holding({ status: "in_place" }, { status: "out" });
  const { user } = renderWithTheme(
    <LocationHeader location={sampleLocation()} hasChildren={false} />,
  );
  expect(await screen.findByRole("button", { name: "Take" })).toBeVisible();
  await user.click(screen.getByRole("button", { name: "More" }));
  await user.click(await screen.findByRole("menuitem", { name: "Put everything back" }));
  expect(sent()).toEqual({ location_id: "K7Q-4MZ", status: "in_place" });
});

test("a room is not taken whole", () => {
  const { fetched } = holding({ status: "in_place" });
  renderWithTheme(<LocationHeader location={sampleLocation({ type: "room" })} hasChildren />);
  expect(screen.getByRole("button", { name: "Move" })).toBeVisible();
  expect(screen.queryByRole("button", { name: "Take" })).not.toBeInTheDocument();
  const asked = fetched.mock.calls.map(([path]) => path);
  expect(asked.some((path) => path.startsWith("/api/items"))).toBe(false);
});

test("LocationHeader opens the label sheet from the code chip without a separate Label button", async () => {
  const { user } = renderWithTheme(
    <LocationHeader location={sampleLocation()} hasChildren={false} />,
  );
  expect(screen.queryByRole("button", { name: "Label" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Label K7Q-4MZ" }));
  const dialog = await screen.findByRole("dialog", { name: "Label" });
  expect(dialog).toBeVisible();
  expect(screen.getByRole("img", { name: "Label K7Q-4MZ" })).toHaveAttribute(
    "src",
    "/api/labels/K7Q-4MZ/image",
  );
});

test("LocationShownHeader opens the label sheet from the code chip without a separate Label button", async () => {
  const { user } = renderWithTheme(<LocationShownHeader location={sampleLocation()} />);
  expect(screen.queryByRole("button", { name: "Label" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Label K7Q-4MZ" }));
  expect(await screen.findByRole("dialog", { name: "Label" })).toBeVisible();
});

test("the picture opens one sheet for the photo, the icon and the type", async () => {
  const { user } = renderWithTheme(
    <LocationHeader location={sampleLocation()} hasChildren={false} />,
  );
  await user.click(screen.getByRole("button", { name: "Change photo and icon" }));
  const sheet = await screen.findByRole("dialog", { name: "Photo and icon" });
  expect(within(sheet).getByRole("button", { name: "Add photo" })).toBeVisible();
  expect(within(sheet).queryByRole("button", { name: "Remove photo" })).not.toBeInTheDocument();
  expect(within(sheet).getByRole("textbox", { name: "Search icons" })).toBeVisible();
  expect(within(sheet).getByRole("button", { name: "Drawer" })).toBeVisible();
});

test("with a photo, the sheet offers to replace or remove it", async () => {
  const { user } = renderWithTheme(
    <LocationHeader
      location={sampleLocation({ photo_url: "/api/attachments/1/file" })}
      hasChildren={false}
    />,
  );
  await user.click(screen.getByRole("button", { name: "Change photo and icon" }));
  const sheet = await screen.findByRole("dialog", { name: "Photo and icon" });
  expect(within(sheet).getByRole("button", { name: "Replace photo" })).toBeVisible();
  expect(within(sheet).getByRole("button", { name: "Remove photo" })).toBeVisible();
});

test("the More menu has one entry for the picture", async () => {
  const { user } = renderWithTheme(
    <LocationHeader location={sampleLocation()} hasChildren={false} />,
  );
  await user.click(screen.getByRole("button", { name: "More" }));
  expect(await screen.findByRole("menuitem", { name: "Photo and icon…" })).toBeVisible();
  expect(screen.queryByRole("menuitem", { name: "Add photo" })).not.toBeInTheDocument();
  expect(screen.queryByRole("menuitem", { name: "Type and icon…" })).not.toBeInTheDocument();
});
