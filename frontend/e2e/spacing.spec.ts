import { expect, test } from "@playwright/test";
import { addItem, addLocation, addPhotoItem, siteRoomBin, uniqueName } from "./homeData";
import type { Locator } from "@playwright/test";
import { box, open, settled } from "./measure";

/** A sheet's rows have a hairline between them, so measure without it. */
async function heightWithoutHairline(row: Locator) {
  const hairline = await row.evaluate((element) =>
    parseFloat(getComputedStyle(element).borderBottomWidth),
  );
  return (await box(row)).height - hairline;
}

const gutter = 16;

test("an item row with a path is row-min", async ({ page }) => {
  const shed = uniqueName("Shed");
  await addPhotoItem(page.request, await addLocation(page.request, shed, "site"));
  await open(page, "/inbox");
  const row = page.locator("#content li").filter({ hasText: shed });
  expect(await heightWithoutHairline(row)).toBe(64);
});

test("a search result row with a path is row-min", async ({ page }) => {
  const shed = uniqueName("Shed");
  const shedId = await addLocation(page.request, shed, "site");
  const item = await addPhotoItem(page.request, shedId);
  const name = uniqueName("Torch");
  await page.request.patch(`/api/items/${item}`, { data: { name } });
  await open(page, `/search?q=${encodeURIComponent(name)}`);
  const row = page.locator("#content li").filter({ hasText: name });
  expect(await heightWithoutHairline(row)).toBe(64);
});

test("in search results a location's name starts where an item's name does", async ({ page }) => {
  const word = uniqueName("Spanner");
  const site = await addLocation(page.request, `${word} shelf`, "site");
  await addItem(page.request, `${word} set`, site);
  await open(page, `/search?q=${encodeURIComponent(word)}`);
  const item = await box(page.locator("#content li").getByRole("link", { name: `${word} set` }));
  const location = await box(
    page.locator("#content li").getByRole("link", { name: `${word} shelf` }),
  );
  expect(location.left).toBe(item.left);
});

test("Move's rows are touch-min, their icons space-sm inside the edge of its field", async ({
  page,
}) => {
  const { ids, names } = await siteRoomBin(page.request);
  await open(page, `/locations/${ids.bin}`);
  await page.getByRole("button", { name: "Move", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Move to" });
  const field = sheet.getByRole("textbox", { name: "Search locations" });
  await field.fill(names.site);
  const row = sheet.locator("li").first();
  await settled(page);
  expect((await box(row)).height).toBe(48);
  expect((await box(row.locator("svg").first())).left).toBe((await box(field)).left + 8);
});

test("Add's tree of locations puts the top level's toggle glyph at the gutter", async ({
  page,
}) => {
  const { names } = await siteRoomBin(page.request);
  await open(page, "/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Add" }).click();
  await page.getByRole("button", { name: /^Add to Inbox/ }).click();
  const toggle = page.getByRole("button", { name: `Expand ${names.site}` });
  await settled(page);
  expect((await box(toggle.locator("svg"))).left).toBe(gutter);
});

test("a sheet's Close is touch-min with its glyph at the gutter", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Add" }).click();
  const close = page.getByRole("dialog").locator(".mantine-Drawer-close");
  await settled(page);
  expect((await box(close)).height).toBe(48);
  expect((await box(close.locator("svg"))).right).toBe(390 - 16);
});

test("only pages below a destination show Back", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  await open(page, "/");
  await expect(page.getByRole("button", { name: "Back" })).toHaveCount(0);
  await open(page, `/locations/${ids.bin}`);
  await expect(page.getByRole("button", { name: "Back" })).toHaveCount(1);
});

test("typing a multi-digit quantity expands the stepper input without clipping", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  await open(page, `/items/${await addItem(page.request, "HDMI cable", ids.bin)}`);
  await page.getByRole("button", { name: "Quantity 1, type a number" }).click();
  const input = page.getByRole("textbox", { name: "Quantity" });
  await input.fill("12345");
  const overflows = await input.evaluate((node) => node.scrollWidth > node.clientWidth);
  expect(overflows).toBe(false);
});

test("hovering an item row fills the row, and hovering its Take fills only Take", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Torch");
  await addItem(page.request, name, ids.bin);
  await open(page, `/search?q=${encodeURIComponent(name)}`);
  const row = page.locator("#content li").filter({ hasText: name });
  const take = row.getByRole("button", { name: `Take ${name}` });
  const fill = (locator: typeof row) =>
    locator.evaluate((element) => getComputedStyle(element).backgroundColor);
  const clear = await fill(row);
  await row.getByRole("link", { name }).hover();
  const hovered = await fill(row);
  expect(hovered).not.toBe(clear);
  await take.hover();
  await expect.poll(() => fill(row)).toBe(clear);
  await expect.poll(() => fill(take)).toBe(hovered);
  expect((await box(row)).right - (await box(take)).right).toBe(12);
});

test("a tree row's fold area and the rest of the row each fill on their own", async ({ page }) => {
  const { names } = await siteRoomBin(page.request);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const tree = page.getByRole("complementary", { name: "Locations" });
  const link = tree.getByRole("link", { name: names.room });
  const row = tree
    .getByRole("listitem")
    .filter({ has: page.getByRole("link", { name: names.room }) });
  const toggle = row.getByRole("button", { name: `Expand ${names.room}` });
  await row.scrollIntoViewIfNeeded();
  const fill = (locator: Locator, pseudo: string | null = null) =>
    locator.evaluate((element, part) => getComputedStyle(element, part).backgroundColor, pseudo);
  const clear = await fill(toggle);
  await toggle.hover();
  await expect.poll(() => fill(toggle)).not.toBe(clear);
  expect(await fill(link, "::after")).toBe(clear);
  await link.hover();
  await expect.poll(() => fill(link, "::after")).not.toBe(clear);
  await expect.poll(() => fill(toggle)).toBe(clear);
  expect((await box(toggle)).left).toBe((await box(row)).left);
  expect((await box(toggle)).height).toBe(await heightWithoutHairline(row));
});

test("a tree item row fills from its left edge on hover, and the lit row stays one fill", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  const item = uniqueName("Drill");
  const itemId = await addItem(page.request, item, ids.bin);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const tree = page.getByRole("complementary", { name: "Locations" });
  for (const name of [names.room, names.bin]) {
    await tree.getByRole("button", { name: `Expand ${name}` }).click();
  }
  const link = tree.getByRole("link", { name: item });
  const row = tree.getByRole("listitem").filter({ has: page.getByRole("link", { name: item }) });
  const fill = () =>
    link.evaluate((element) => getComputedStyle(element, "::after").backgroundColor);
  const clear = await fill();
  await row.scrollIntoViewIfNeeded();
  const rowBox = await box(row);
  await page.mouse.move(rowBox.left + 4, rowBox.top + rowBox.height / 2);
  await expect.poll(fill).not.toBe(clear);
  expect(await link.evaluate((element) => getComputedStyle(element, "::after").left)).toBe("0px");
  await page.mouse.click(rowBox.left + 4, rowBox.top + rowBox.height / 2);
  await expect(page).toHaveURL(new RegExp(`/items/${itemId}$`));
  const lit = tree.getByRole("link", { name: item });
  await expect(lit).toHaveAttribute("aria-current", "page");
  await lit.hover();
  expect(
    await lit.evaluate((element) => getComputedStyle(element, "::after").backgroundColor),
  ).toBe(clear);
});

test("a refusal's toast stays compact at phone width", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const item = await addItem(page.request, "Cat6 patch cable", ids.bin);
  const message = "Could not save. Cat6 patch cable is back in Network cables.";
  await page.route("/api/items/bulk/status", (route) =>
    route.fulfill({ status: 409, json: { error: { code: "refused", message, details: {} } } }),
  );
  await open(page, `/items/${item}`);
  await page.getByRole("button", { name: "Take", exact: true }).click();
  const toast = page.getByRole("alert").filter({ hasText: message });
  expect((await box(toast)).height).toBeLessThanOrEqual(68);
});

test("tiles are one width and one height of photo, and start at the gutter", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  await addItem(page.request, "HDMI cable", ids.bin);
  await addItem(page.request, "A much longer name that takes several lines", ids.bin);
  await open(page, `/locations/${ids.bin}`);
  const camera = await box(page.getByRole("button", { name: "Add by photo" }));
  const field = await box(page.getByRole("textbox", { name: "Add an item" }));
  expect(camera.left).toBe(gutter);
  expect(field.left).toBe(gutter);
  expect(field.height).toBe(48);
  const tiles = page.locator("#content li").filter({ has: page.getByRole("link") });
  for (const tile of await tiles.all()) {
    const photo = await box(tile.locator("div").first());
    expect(photo.height).toBe(camera.height);
    expect(photo.right - photo.left).toBe(camera.right - camera.left);
  }
});
