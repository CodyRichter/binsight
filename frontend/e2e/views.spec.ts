import { expect, test } from "@playwright/test";
import { addItem, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

test("an item that is out is in Out with who has it, and a sold one in the Archive", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const taken = uniqueName("Ladder");
  const sold = uniqueName("Bike");
  const person = uniqueName("Sam");
  const takenId = await addItem(page.request, taken, ids.bin);
  const soldId = await addItem(page.request, sold, ids.bin);
  const setStatus = (data: object) => page.request.post("/api/items/bulk/status", { data });
  await setStatus({ item_ids: [takenId], status: "out", out_with: person });
  await setStatus({ item_ids: [soldId], status: "sold" });
  await openAtPhoneWidth(page, "/views");
  const chips = page.getByRole("navigation", { name: "Views" });
  await chips.getByRole("link", { name: /^Out/ }).click();
  await expect(chips.getByRole("link", { name: /^Out/ })).toHaveAttribute("aria-current", "page");
  const row = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: taken }) });
  await expect(row).toContainText(`Lent to ${person}`);
  await page.goto("/views/archive");
  await expect(page.getByRole("link", { name: sold })).toBeVisible();
  await expect(page.getByRole("link", { name: taken })).toHaveCount(0);
});

test("the Views pane goes from a view to a category, and a narrower window has chips", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Tent");
  const category = uniqueName("Camping");
  const item = await addItem(page.request, name, ids.bin);
  await page.request.patch(`/api/items/${item}`, { data: { category } });
  await page.request.post("/api/items/bulk/status", { data: { item_ids: [item], status: "out" } });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/views/recently-added");
  const pane = page.getByRole("complementary", { name: "Views" });
  await pane.getByRole("link", { name: "Out", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Out" })).toBeVisible();
  await pane.getByRole("link", { name: category }).click();
  await expect(page.getByRole("heading", { level: 1, name: category })).toBeVisible();
  await expect(page.getByRole("link", { name, exact: true })).toBeVisible();
  await page.setViewportSize({ width: 1000, height: 900 });
  await expect(pane).toHaveCount(0);
  await expect(page.getByRole("checkbox", { name: category })).toBeChecked();
});

test("rows stand in two columns where they fit, and in one on a phone", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const names = [uniqueName("Saw"), uniqueName("Drill")];
  for (const name of names) await addItem(page.request, name, ids.bin);
  const tops = async () => {
    const rows = page.locator("#content").getByRole("listitem");
    await expect(rows.nth(1)).toBeVisible();
    return [(await rows.nth(0).boundingBox())?.y, (await rows.nth(1).boundingBox())?.y];
  };
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/views/recently-added");
  const [first, second] = await tops();
  expect(second).toBe(first);
  await openAtPhoneWidth(page, "/views/recently-added");
  const [above, below] = await tops();
  expect(below).toBeGreaterThan(above ?? 0);
});
