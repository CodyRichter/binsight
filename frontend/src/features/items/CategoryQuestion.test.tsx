import { screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { memoryStorage } from "@/lib/testing/memoryStorage";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { CategoryQuestion } from "./CategoryQuestion";
import { rememberCategory } from "./recentCategories";

beforeEach(() => vi.stubGlobal("localStorage", memoryStorage()));

afterEach(() => vi.unstubAllGlobals());

const items = [
  { name: "Tools", item_count: 9 },
  { name: "Cables", item_count: 5 },
  { name: "Camping", item_count: 2 },
];

function stubCategories() {
  vi.stubGlobal(
    "fetch",
    vi.fn(() => Promise.resolve(new Response(JSON.stringify({ items }), { status: 200 }))),
  );
}

test("a category picked before on this device is listed first", async () => {
  rememberCategory("Camping");
  stubCategories();
  renderWithTheme(<CategoryQuestion opened current={null} onPick={vi.fn()} onClose={vi.fn()} />);
  const dialog = await screen.findByRole("dialog", { name: "Category" });
  await within(dialog).findByRole("option", { name: /Tools/ });
  const names = within(dialog)
    .getAllByRole("option")
    .map((each) => each.textContent);
  expect(names.map((name) => name?.replace(/\d+/, ""))).toEqual(["Camping", "Tools", "Cables"]);
});

test("Down marks a category and Enter picks it, or makes what is typed while none is", async () => {
  stubCategories();
  const onPick = vi.fn();
  const { user } = renderWithTheme(
    <CategoryQuestion opened current={null} onPick={onPick} onClose={vi.fn()} />,
  );
  const field = await screen.findByRole("combobox", { name: "Category" });
  await screen.findByRole("option", { name: /Cables/ });
  await user.type(field, "ca{ArrowDown}{ArrowDown}{Enter}");
  expect(onPick).toHaveBeenLastCalledWith("Cables");
  await user.type(field, "Cam{Enter}");
  expect(onPick).toHaveBeenLastCalledWith("Cam");
});

test("Escape in the search field closes the sheet", async () => {
  stubCategories();
  const onClose = vi.fn();
  const { user } = renderWithTheme(
    <CategoryQuestion opened current={null} onPick={vi.fn()} onClose={onClose} />,
  );
  await user.type(await screen.findByRole("combobox", { name: "Category" }), "{Escape}");
  expect(onClose).toHaveBeenCalledOnce();
});
