import { expect, test, type Page } from "@playwright/test";
import { addItem, addPhotoItem, siteRoomBin, uniqueName } from "./homeData";

const pane = (page: Page) => page.getByRole("complementary", { name: "Locations" });

/** Makes the backend slow to answer at one address, as over a weak connection. */
async function slowDown(page: Page, address: string) {
  await page.route(address, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    await route.continue();
  });
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 420 });
});

test("opening an item from the tree moves neither the tree nor the page, however slow the backend", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const names = Array.from({ length: 12 }, () => uniqueName("Cable"));
  for (const name of names) await addItem(page.request, name, ids.bin);
  await page.goto(`/items/${await addItem(page.request, uniqueName("Drill"), ids.bin)}`);
  const row = pane(page).getByRole("link", { name: names[8] });
  await row.scrollIntoViewIfNeeded();
  const before = await row.boundingBox();
  const weight = await row.evaluate((name) => getComputedStyle(name).fontWeight);
  await slowDown(page, "**/api/items/*");
  await row.click();
  const title = page.getByRole("heading", { level: 1, name: names[8] });
  await expect(title).toBeVisible({ timeout: 400 });
  await expect(row).toHaveAttribute("aria-current", "page");
  expect(await row.boundingBox()).toEqual(before);
  // Only some names are long enough to wrap when heavier, so the box alone would miss it.
  await expect(row).toHaveCSS("font-weight", weight);
});

test("an item opened by its address shows loading shapes beside the pane, then the item", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Drill");
  const item = await addItem(page.request, name, ids.bin);
  await slowDown(page, `**/api/items/${item}`);
  await page.goto(`/items/${item}`);
  const shapes = page.getByRole("main").getByRole("status");
  await expect(shapes).toBeVisible();
  const left = (await shapes.boundingBox())?.x;
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(shapes).toHaveCount(0);
  expect((await page.getByRole("main").locator("header").boundingBox())?.x).toBe(left);
});

test("a tile shows its photo's preview until the photo is read, then the photo alone", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  await addPhotoItem(page.request, ids.bin);
  await slowDown(page, "**/api/attachments/*/file?width=640");
  await page.goto(`/locations/${ids.bin}`);
  const inside = page.getByRole("region", { name: "Inside" });
  const preview = inside.locator('img[src^="data:"]');
  const photo = inside.locator('img[src^="/api/attachments/"]');
  await expect(preview).toBeVisible();
  await expect(photo).toBeHidden();
  await expect(photo).toBeVisible();
  await expect(preview).toHaveCount(0);
});
