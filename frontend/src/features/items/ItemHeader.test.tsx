import { screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { ItemHeader } from "./ItemHeader";
import type { Item } from "./useItems";

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Answers every call, returning what each one asked for. */
function answering() {
  const fetched = vi.fn(() =>
    Promise.resolve(new Response(JSON.stringify({ items: [], history_entry_id: "entry" }))),
  );
  vi.stubGlobal("fetch", fetched);
  return () => {
    const [path, init] = fetched.mock.calls[0] as unknown as [string, RequestInit];
    return { path, body: JSON.parse(String(init.body)) as unknown };
  };
}

function sampleItem(overrides: Partial<Item> = {}): Item {
  return {
    id: "item-1",
    name: "BMC Roadmachine Bike",
    quantity: 1,
    home_location_id: "loc-2",
    own_item_of: null,
    status: "in_place",
    category: null,
    tags: [],
    notes: null,
    brand: null,
    model: null,
    serial_number: null,
    purchase_date: null,
    price_cents: null,
    order_link: null,
    warranty_ends: null,
    out_with: null,
    out_at: null,
    retired_at: null,
    path: [
      { id: "loc-1", name: "Den", type: "room" },
      { id: "loc-2", name: "Bike Rack", type: "furniture" },
    ],
    photo_url: null,
    created_at: "2026-01-01T00:00:00Z",
    deleted_at: null,
    ...overrides,
  };
}

function renderHeader(overrides: Partial<Item> = {}) {
  return renderWithTheme(<ItemHeader item={sampleItem(overrides)} onAttach={vi.fn()} />);
}

test("a live item renders the quantity stepper inside the header", () => {
  renderHeader({ quantity: 3 });
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("button", { name: "Quantity 3, type a number" })).toBeVisible();
  expect(within(header).getByRole("button", { name: "One more" })).toBeVisible();
});

test("an item without a photo has an Add photo thumbnail button wired to the photo input", async () => {
  const { user } = renderHeader({ photo_url: null });
  const input = screen.getByLabelText("Item photo");
  const clicked = vi.spyOn(input, "click");
  await user.click(screen.getByRole("button", { name: "Add photo" }));
  expect(clicked).toHaveBeenCalledOnce();
});

test("an item that already has a photo does not offer Add photo on its thumbnail", () => {
  renderHeader({ photo_url: "/api/attachments/photo-1/file" });
  expect(screen.queryByRole("button", { name: "Add photo" })).not.toBeInTheDocument();
  expect(screen.queryByLabelText("Item photo")).not.toBeInTheDocument();
});

test("an item's photo opens at its whole size from its thumbnail", async () => {
  const { user } = renderHeader({ photo_url: "/api/attachments/photo-1/file" });
  await user.click(screen.getByRole("button", { name: "View photo" }));
  const view = await screen.findByRole("dialog", { name: "BMC Roadmachine Bike" });
  expect(within(view).getByRole("img", { name: "BMC Roadmachine Bike" })).toHaveAttribute(
    "src",
    "/api/attachments/photo-1/file",
  );
});

test("a deleted item omits the quantity stepper, Add photo button, and More", () => {
  renderHeader({ deleted_at: "2026-01-02T00:00:00Z" });
  expect(screen.getByRole("button", { name: "Restore" })).toBeVisible();
  expect(screen.queryByRole("button", { name: /Quantity/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Add photo" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "More" })).not.toBeInTheDocument();
});

test("Take makes the item out in one tap", async () => {
  const sent = answering();
  const { user } = renderHeader();
  await user.click(screen.getByRole("button", { name: "Take" }));
  expect(sent()).toEqual({
    path: "/api/items/bulk/status",
    body: { item_ids: ["item-1"], status: "out" },
  });
});

test("Put back takes Take's place while the item is out, and Move stays", async () => {
  const sent = answering();
  const { user } = renderHeader({ status: "out", out_at: "2026-01-02T00:00:00Z" });
  expect(screen.queryByRole("button", { name: "Take" })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Put back" }));
  expect(sent().body).toEqual({ item_ids: ["item-1"], status: "in_place" });
});

test("More says who has it, by a typed name", async () => {
  const sent = answering();
  const { user } = renderHeader();
  await user.click(screen.getByRole("button", { name: "More" }));
  await user.click(await screen.findByRole("menuitem", { name: "Out with…" }));
  const sheet = await screen.findByRole("dialog", { name: "Out with" });
  await user.type(within(sheet).getByRole("textbox", { name: "Name" }), " Sam ");
  await user.click(within(sheet).getByRole("button", { name: "Take" }));
  expect(sent().body).toEqual({ item_ids: ["item-1"], status: "out", out_with: "Sam" });
});

test("More marks an item missing, and an archived one has no status to choose", async () => {
  const { user, unmount } = renderHeader();
  await user.click(screen.getByRole("button", { name: "More" }));
  expect(await screen.findByRole("menuitem", { name: "Mark missing" })).toBeVisible();
  unmount();
  renderHeader({ status: "sold", retired_at: "2026-01-02T00:00:00Z" });
  await user.click(screen.getByRole("button", { name: "More" }));
  expect(await screen.findByRole("menuitem", { name: "Duplicate" })).toBeVisible();
  expect(screen.queryByRole("menuitem", { name: "Mark missing" })).not.toBeInTheDocument();
});
