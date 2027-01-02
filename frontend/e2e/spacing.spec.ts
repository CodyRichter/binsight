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

async function widthOf(locator: Locator) {
  const { left, right } = await box(locator);
  return right - left;
}

const gutter = 16;

test("an item row with a path is row-min", async ({ page }) => {
  const shed = uniqueName("Shed");
  await addItem(page.request, "Rake", await addLocation(page.request, shed, "site"));
  await open(page, "/views/recently-added");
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
  const field = sheet.getByRole("combobox", { name: "Search locations" });
  await field.fill(names.site);
  const row = sheet.getByRole("option").first();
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
  await page.getByRole("button", { name: /^Add with no location/ }).click();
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
  const take = row.getByRole("button", { name: `Take out ${name}` });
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

test("a tree row fills whole at every depth, wherever it is pointed at, and quieter than the lit one", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await addItem(page.request, uniqueName("Drill"), ids.bin);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/locations/${ids.bin}`);
  const tree = page.getByRole("complementary", { name: "Locations" });
  const rowOf = (name: string) =>
    tree.locator("[data-tree]").filter({ has: page.getByRole("link", { name }) });
  const fill = (locator: Locator) =>
    locator.evaluate((element) => getComputedStyle(element).backgroundColor);
  await expect(tree.getByRole("link", { name: names.bin })).toHaveAttribute("aria-current", "page");
  const lit = await fill(rowOf(names.bin));
  const clear = await fill(rowOf(names.room));
  const widths = new Set<number>();
  for (const name of [names.site, names.room]) {
    const [row, toggle] = [rowOf(name), rowOf(name).getByRole("button")];
    await toggle.hover();
    await settled(page);
    const pointedAt = await fill(row);
    expect(pointedAt).not.toBe(clear);
    expect(pointedAt).not.toBe(lit);
    expect(await fill(toggle)).toBe(clear);
    await tree.getByRole("link", { name }).hover();
    await settled(page);
    expect(await fill(row)).toBe(pointedAt);
    widths.add(await widthOf(toggle));
  }
  await rowOf(names.bin).hover();
  await settled(page);
  expect(await fill(rowOf(names.bin))).toBe(lit);
  widths.add(await widthOf(rowOf(names.bin).getByRole("button")));
  expect([...widths]).toEqual([28]);
});

test("pointing at a count in the pane says what it counts, and leaves it where it is", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await addItem(page.request, "HDMI cable", ids.bin);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const tree = page.getByRole("complementary", { name: "Locations" });
  const row = tree
    .locator("[data-tree]")
    .filter({ has: page.getByRole("link", { name: names.room }) });
  const count = row.getByText("1", { exact: true });
  await count.scrollIntoViewIfNeeded();
  const before = await box(count);
  await count.hover();
  await expect(page.getByRole("tooltip")).toHaveText("1 item");
  expect(await box(count)).toEqual(before);
});

test("a refusal's toast stays compact at phone width", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const item = await addItem(page.request, "Cat6 patch cable", ids.bin);
  const message = "Could not save. Cat6 patch cable is back in Network cables.";
  await page.route("/api/items/bulk/status", (route) =>
    route.fulfill({ status: 409, json: { error: { code: "refused", message, details: {} } } }),
  );
  await open(page, `/items/${item}`);
  await page.getByRole("button", { name: "Take out", exact: true }).click();
  const toast = page.getByRole("alert").filter({ hasText: message });
  expect((await box(toast)).height).toBeLessThanOrEqual(68);
});

test("the add row and the tiles start at the gutter, and tiles are one size", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  await addItem(page.request, "HDMI cable", ids.bin);
  await addItem(page.request, "A much longer name that takes several lines", ids.bin);
  await open(page, `/locations/${ids.bin}`);
  const field = await box(page.getByRole("textbox", { name: "Add an item" }).locator(".."));
  expect(field.left).toBe(gutter);
  expect(field.right).toBe(390 - gutter);
  const tiles = page.locator("#content li").filter({ has: page.getByRole("link") });
  await expect(tiles).toHaveCount(2);
  const [first, second] = await Promise.all(
    [0, 1].map((index) => box(tiles.nth(index).locator("div").first())),
  );
  expect(first.left).toBe(gutter);
  expect(second.height).toBe(first.height);
  expect(second.right - second.left).toBe(first.right - first.left);
});

test("Add location is as tall as the field beside it, and a likely duplicate moves no tile", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  await addItem(page.request, "Ladder", ids.room);
  await open(page, `/locations/${ids.room}`);
  const field = page.getByRole("textbox", { name: "Add an item" });
  const adds = page.locator("#content").getByRole("button", { name: "Add location" });
  expect((await box(adds)).height).toBe((await box(field.locator(".."))).height);
  const tile = page.locator("#content li").filter({ hasText: "Ladder" });
  const before = await box(tile);
  await field.fill("ladder");
  await expect(page.getByRole("button", { name: "Add to existing" })).toBeVisible();
  expect(await box(tile)).toEqual(before);
});
