import { screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, expect, test, vi } from "vitest";
import { FrameAdditionsContext, type FrameAdditions } from "@/components/frameAdditions";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { ItemHeader } from "./ItemHeader";
import type { Item } from "./useItems";

afterEach(() => {
  vi.unstubAllGlobals();
});

const noAdditions: FrameAdditions = {
  useNeedsDetailsCount: () => undefined,
  useSettingStates: () => ({}),
  useKnownLocation: () => undefined,
};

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
    photo: null,
    created_at: "2026-01-01T00:00:00Z",
    deleted_at: null,
    ...overrides,
  };
}

const MoveQuestion = ({ target }: { target?: ReactNode }) => <>{target}</>;

function renderHeader(overrides: Partial<Item> = {}) {
  return renderWithTheme(
    <FrameAdditionsContext.Provider value={{ ...noAdditions, MoveQuestion }}>
      <ItemHeader item={sampleItem(overrides)} />
    </FrameAdditionsContext.Provider>,
  );
}

test("a live item renders the quantity stepper inside the header", () => {
  renderHeader({ quantity: 3 });
  const header = screen.getByRole("banner");
  expect(within(header).getByRole("button", { name: "Quantity 3, type a number" })).toBeVisible();
  expect(within(header).getByRole("button", { name: "One more" })).toBeVisible();
});

test("a deleted item has Restore alone", () => {
  renderHeader({ deleted_at: "2026-01-02T00:00:00Z" });
  expect(screen.getByRole("button", { name: "Restore" })).toBeVisible();
  expect(screen.queryByRole("button", { name: /Quantity/ })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "More" })).not.toBeInTheDocument();
});

test("Take out makes the item out in one tap, and is not the strong button", async () => {
  const sent = answering();
  const { user } = renderHeader();
  const take = screen.getByRole("button", { name: "Take out" });
  expect(take).toHaveAttribute("data-variant", "default");
  await user.click(take);
  expect(sent()).toEqual({
    path: "/api/items/bulk/status",
    body: { item_ids: ["item-1"], status: "out" },
  });
});

test("while the item is out, Put back is there instead, and is the strong button", async () => {
  const sent = answering();
  const { user } = renderHeader({ status: "out", out_at: "2026-01-02T00:00:00Z" });
  expect(screen.queryByRole("button", { name: "Take out" })).not.toBeInTheDocument();
  const putBack = screen.getByRole("button", { name: "Put back" });
  expect(putBack).toHaveAttribute("data-variant", "strong");
  await user.click(putBack);
  expect(sent().body).toEqual({ item_ids: ["item-1"], status: "in_place" });
});

test("an archived item is restored, and is neither moved nor counted until then", async () => {
  const sent = answering();
  const { user } = renderHeader({
    status: "sold",
    quantity: 3,
    retired_at: "2026-01-02T00:00:00Z",
  });
  expect(screen.queryByRole("button", { name: "Put back" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Move" })).not.toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /^Quantity/ })).not.toBeInTheDocument();
  expect(screen.getByText("Quantity 3")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Restore" }));
  expect(sent().body).toEqual({ item_ids: ["item-1"], status: "in_place" });
});

test("a status is said once, then since when", () => {
  const today = new Date().toISOString();
  renderHeader({ status: "sold", retired_at: today });
  expect(screen.getAllByText(/Sold/)).toHaveLength(1);
  expect(screen.getByText("today")).toBeVisible();
});

test("an item with no home asks for a location first, and for a name where it has none", () => {
  renderHeader({ name: null, home_location_id: null, path: [] });
  expect(screen.getByRole("button", { name: "Move" })).toHaveAttribute("data-variant", "strong");
  expect(screen.getByRole("button", { name: "Name: Add a name" })).toBeVisible();
});

test("More lends the item to a typed name", async () => {
  const sent = answering();
  const { user } = renderHeader();
  await user.click(screen.getByRole("button", { name: "More" }));
  await user.click(await screen.findByRole("menuitem", { name: "Lend to…" }));
  const question = await screen.findByRole("dialog", { name: "Lend to" });
  await user.type(within(question).getByRole("textbox", { name: "Name" }), " Sam ");
  await user.click(within(question).getByRole("button", { name: "Lend" }));
  expect(sent().body).toEqual({ item_ids: ["item-1"], status: "out", out_with: "Sam" });
});

test("More asks what happened to an item no longer owned before archiving it", async () => {
  const sent = answering();
  const { user } = renderHeader();
  await user.click(screen.getByRole("button", { name: "More" }));
  await user.click(await screen.findByRole("menuitem", { name: "No longer own it…" }));
  const question = await screen.findByRole("dialog", { name: "What happened to it?" });
  expect(within(question).getByText("What happened to it?")).toBeVisible();
  await user.click(within(question).getByRole("button", { name: "Given away" }));
  expect(sent().body).toEqual({ item_ids: ["item-1"], status: "given_away" });
});

test("More marks an item missing, and an archived one has no status to choose", async () => {
  const { user, unmount } = renderHeader();
  await user.click(screen.getByRole("button", { name: "More" }));
  expect(await screen.findByRole("menuitem", { name: "Mark as missing" })).toBeVisible();
  unmount();
  renderHeader({ status: "sold", retired_at: "2026-01-02T00:00:00Z" });
  await user.click(screen.getByRole("button", { name: "More" }));
  expect(await screen.findByRole("menuitem", { name: "Duplicate" })).toBeVisible();
  expect(screen.queryByRole("menuitem", { name: "Mark as missing" })).not.toBeInTheDocument();
});
