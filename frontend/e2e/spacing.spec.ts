import { expect, test } from "@playwright/test";
import { addItem, addLocation, addPhotoItem, siteRoomBin, uniqueName } from "./homeData";
import type { Locator } from "@playwright/test";
import { box, open, settled } from "./measure";

/** A panel's rows have a hairline between them but not after the last, so measure without it. */
async function heightWithoutHairline(row: Locator) {
  const hairline = await row.evaluate((element) =>
    parseFloat(getComputedStyle(element).borderBottomWidth),
  );
  return (await box(row)).height - hairline;
}

// A panel's border sits at the 16px gutter, and its rows keep 12px inside it.
const panelInnerEdge = 16 + 1 + 12;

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

test("a flat location row puts its type icon at its panel's inner edge", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  await open(page, `/locations/${ids.site}`);
  const locations = page.locator("#content section").filter({ hasText: "Locations" });
  expect((await box(locations.locator("li svg").first())).left).toBe(panelInnerEdge);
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

test("a move sheet's rows are flat, touch-min plus a hairline, with the type icon at the gutter", async ({
  page,
}) => {
  const { ids, names } = await siteRoomBin(page.request);
  await open(page, `/locations/${ids.bin}`);
  await page.getByRole("button", { name: "Move", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Move to" });
  await sheet.getByRole("textbox", { name: "Search locations" }).fill(names.site);
  const row = sheet.locator("li").first();
  await settled(page);
  expect((await box(row)).height).toBe(49);
  expect((await box(row.locator("svg").first())).left).toBe(16);
});

test("a tree puts the top level's toggle glyph at its panel's inner edge", async ({ page }) => {
  const { names } = await siteRoomBin(page.request);
  await open(page, "/");
  const toggle = page.getByRole("button", { name: `Expand ${names.site}` });
  expect((await box(toggle.locator("svg"))).left).toBe(panelInnerEdge);
});

test("a sheet's Close is touch-min with its glyph at the gutter", async ({ page }) => {
  await open(page, "/");
  await page.getByRole("button", { name: "Add location" }).click();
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

test("hovering an item row fills the row, and hovering its Move fills only Move", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Torch");
  await addItem(page.request, name, ids.bin);
  await open(page, `/locations/${ids.bin}`);
  const row = page.locator("#content li").filter({ hasText: name });
  const move = row.getByRole("button", { name: `Move ${name}` });
  const fill = (locator: typeof row) =>
    locator.evaluate((element) => getComputedStyle(element).backgroundColor);
  const clear = await fill(row);
  await row.getByRole("link", { name }).hover();
  const hovered = await fill(row);
  expect(hovered).not.toBe(clear);
  await move.hover();
  await expect.poll(() => fill(row)).toBe(clear);
  await expect.poll(() => fill(move)).toBe(hovered);
  expect((await box(row)).right - (await box(move)).right).toBe(12);
});

test("a tree row's fold area and the rest of the row each fill on their own", async ({ page }) => {
  const { names } = await siteRoomBin(page.request);
  await open(page, "/");
  const link = page.getByRole("link", { name: names.site });
  const row = page.locator("#content li").filter({ has: link });
  const toggle = row.getByRole("button", { name: `Expand ${names.site}` });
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
  await open(page, "/");
  for (const name of [names.site, names.room, names.bin]) {
    await page.getByRole("button", { name: `Expand ${name}` }).click();
  }
  const link = page.getByRole("link", { name: item });
  const row = page.locator("#content li").filter({ has: link });
  const fill = () =>
    link.evaluate((element) => getComputedStyle(element, "::after").backgroundColor);
  const clear = await fill();
  // Raw pointer moves skip Playwright's covered-element check, and the phone's bottom bar can cover a low row.
  await row.evaluate((element) => element.scrollIntoView({ block: "center" }));
  const rowBox = await box(row);
  await page.mouse.move(rowBox.left + 4, rowBox.top + rowBox.height / 2);
  await expect.poll(fill).not.toBe(clear);
  expect(await link.evaluate((element) => getComputedStyle(element, "::after").left)).toBe("0px");
  await page.mouse.click(rowBox.left + 4, rowBox.top + rowBox.height / 2);
  await expect(page).toHaveURL(new RegExp(`/items/${itemId}$`));
  await page.setViewportSize({ width: 1280, height: 900 });
  const lit = page
    .getByRole("complementary", { name: "Locations" })
    .getByRole("link", { name: item });
  await expect(lit).toHaveAttribute("aria-current", "page");
  await lit.hover();
  expect(
    await lit.evaluate((element) => getComputedStyle(element, "::after").backgroundColor),
  ).toBe(clear);
});

test("a location's add bar sits a group's space under its header buttons, with no rule", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  await open(page, `/locations/${ids.bin}`);
  const buttons = await box(page.getByRole("button", { name: "Move", exact: true }));
  const field = page.getByRole("textbox", { name: "Add an item" });
  const bar = await field.evaluate((input) => input.parentElement?.getBoundingClientRect().top);
  expect(bar).toBeDefined();
  expect((bar ?? 0) - buttons.bottom).toBe(16);
});
