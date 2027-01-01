import { expect, test } from "@playwright/test";
import { addItem, siteRoomBin, uniqueName } from "./homeData";

type Box = { y: number; height: number } | null;
const bottom = (box: Box) => (box ? box.y + box.height : 0);
const gutter = 32;
const right = (box: { x: number; width: number } | null) => (box ? box.x + box.width : 0);

const pane = (page: import("@playwright/test").Page) =>
  page.getByRole("complementary", { name: "Locations" });

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
});

test("a location's page lights it in the pane, and a pane row opens its location", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await page.goto(`/locations/${ids.bin}`);
  await expect(pane(page).getByRole("link", { name: names.bin })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await pane(page).getByRole("link", { name: names.room }).click();
  await expect(page.getByRole("heading", { level: 1, name: names.room })).toBeVisible();
});

test("an item's page puts its photo beside what is known of it", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Drill");
  const item = await addItem(page.request, name, ids.bin);
  await page.goto(`/items/${item}`);
  const photo = await page.getByRole("button", { name: "Add photo" }).boundingBox();
  const home = await page.getByRole("region", { name: "Lives in" }).boundingBox();
  expect(home?.x).toBeGreaterThan(right(photo));
  expect(home?.y).toBe(photo?.y);
});

test("every page starts at one left edge and Add ends at one right edge, with or without the pane", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const item = await addItem(page.request, uniqueName("Drill"), ids.bin);
  for (const [path, pageLeft] of [
    ["/views", 64],
    ["/settings", 64],
    [`/items/${item}`, 64 + 288],
    [`/locations/${ids.bin}`, 64 + 288],
  ] as const) {
    await page.goto(path);
    const title = await page.getByRole("heading", { level: 1 }).boundingBox();
    const search = await page.getByRole("searchbox", { name: "Search" }).boundingBox();
    const add = await page.getByRole("banner").getByRole("button", { name: "Add" }).boundingBox();
    expect(search?.x).toBe(pageLeft + gutter);
    expect(title?.x).toBe(pageLeft + gutter);
    expect(right(add)).toBe(1440 - gutter);
  }
});

test("beside the home page the tree has every site open and nothing lit", async ({ page }) => {
  const { names } = await siteRoomBin(page.request);
  await page.goto("/");
  await expect(pane(page).getByRole("link", { name: names.room })).toBeVisible();
  await expect(pane(page).locator("[aria-current]")).toHaveCount(0);
});

test("at phone width there is no pane, and an item's photo sits above the rest", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const item = await addItem(page.request, uniqueName("Drill"), ids.bin);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(`/items/${item}`);
  const photo = await page.getByRole("button", { name: "Add photo" }).boundingBox();
  const home = await page.getByRole("region", { name: "Lives in" }).boundingBox();
  expect(home?.y).toBeGreaterThan(bottom(photo));
  expect(home?.x).toBe(photo?.x);
  await expect(pane(page)).toHaveCount(0);
});

test("beside the pane only the pane's row is lit, and the pane starts at the top of the window", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await page.goto(`/locations/${ids.bin}`);
  await expect(pane(page).getByRole("link", { name: names.bin })).toBeVisible();
  const lit = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.background = "var(--bs-lit)";
    document.body.append(probe);
    const lit = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const shown = document.querySelectorAll("nav[aria-label='Main'] *, aside *");
    return [...shown].filter((each) => getComputedStyle(each).backgroundColor === lit).length;
  });
  expect(lit).toBe(1);
  expect((await pane(page).boundingBox())?.y).toBe(0);
});

test("a location's controls start under its name and where it is", async ({ page }) => {
  const { names, ids } = await siteRoomBin(page.request);
  await page.goto(`/locations/${ids.bin}`);
  const title = await page.getByRole("heading", { level: 1, name: names.bin }).boundingBox();
  const path = await page.getByRole("navigation", { name: "Path" }).boundingBox();
  const move = await page.getByRole("button", { name: "Move", exact: true }).boundingBox();
  expect(path?.y).toBeGreaterThanOrEqual(bottom(title));
  expect(move?.y).toBeGreaterThanOrEqual(bottom(path));
  expect(move?.y).toBeLessThan(bottom(path) + 48);
});

test("what a location is stays in sight beside what is inside it as that scrolls", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  for (let added = 0; added < 16; added += 1) {
    await addItem(page.request, uniqueName("Drill"), ids.bin);
  }
  await page.goto(`/locations/${ids.bin}`);
  const title = page.getByRole("heading", { level: 1, name: names.bin });
  const inside = page.getByRole("region", { name: "Inside" });
  await expect(inside).toContainText("16 items");
  const before = await title.boundingBox();
  expect((await inside.boundingBox())?.x).toBeGreaterThan(right(before));
  await inside.getByRole("listitem").last().scrollIntoViewIfNeeded();
  expect((await title.boundingBox())?.y).toBe(before?.y);
  await expect(inside.getByRole("heading", { name: "Inside" })).not.toBeInViewport();
});

test("widening the location pane until two areas do not fit turns them into tabs", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/locations/${ids.bin}`);
  await expect(page.getByRole("region", { name: "Inside" })).toBeVisible();
  await page.getByRole("separator", { name: "Resize locations" }).focus();
  for (let presses = 0; presses < 20; presses += 1) await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "Inside" })).toBeVisible();
});

test("the navigation starts collapsed, and expanding it moves the page and is kept after a reload", async ({
  page,
}) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(
    page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Home" }),
  ).toBeVisible();
  const before = await heading.boundingBox();
  await page.getByRole("button", { name: "Expand navigation" }).click();
  const after = await heading.boundingBox();
  expect(after?.x).toBeGreaterThan(before?.x ?? 0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Collapse navigation" })).toHaveText("Collapse");
});

test("the collapsed navigation names its icons beside them, and lists the views once expanded", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const item = await addItem(page.request, uniqueName("Drill"), ids.bin);
  await page.goto(`/items/${item}`);
  const navigation = page.getByRole("navigation", { name: "Main" });
  const added = navigation.getByRole("link", { name: /^Recently added/ });
  await expect(navigation.getByRole("link")).toHaveCount(4);
  const views = navigation.getByRole("link", { name: "Views" });
  await views.hover();
  const label = page.getByRole("tooltip", { name: "Views" });
  await expect(label).toBeVisible();
  expect((await label.boundingBox())?.x).toBeGreaterThan(right(await views.boundingBox()));
  await page.getByRole("button", { name: "Expand navigation" }).click();
  await added.click();
  await expect(added).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: "Collapse navigation" }).click();
  await expect(added).toHaveCount(0);
  await expect(views).toHaveAttribute("aria-current", "page");
});

test("the collapsed navigation's icons are 24px, space-sm apart", async ({ page }) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main" });
  const entry = (name: string) => navigation.getByRole("link", { name });
  const expand = navigation.getByRole("button", { name: "Expand navigation" });
  await expect(entry("Views")).toBeVisible();
  for (const [above, below] of [
    [entry("Home"), entry("Inbox")],
    [entry("Inbox"), entry("Views")],
    [entry("Settings"), expand],
  ] as const) {
    expect((await below.boundingBox())?.y).toBe(bottom(await above.boundingBox()) + 8);
    for (const each of [above, below]) {
      expect(await each.locator("svg").boundingBox()).toMatchObject({ width: 24, height: 24 });
    }
  }
});

test("an item's page lights it in the pane beside the other items in its bin", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const first = uniqueName("Drill");
  const next = uniqueName("Saw");
  const firstId = await addItem(page.request, first, ids.bin);
  await addItem(page.request, next, ids.bin);
  await page.goto(`/items/${firstId}`);
  await expect(pane(page).getByRole("link", { name: first })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await pane(page).getByRole("link", { name: next }).click();
  await expect(page.getByRole("heading", { level: 1, name: next })).toBeVisible();
});

test("dragging the pane's edge widens it and moves the page, and the width is kept", async ({
  page,
}) => {
  const { ids, names } = await siteRoomBin(page.request);
  await page.goto(`/locations/${ids.bin}`);
  const heading = page.getByRole("heading", { level: 1, name: names.bin });
  const before = await heading.boundingBox();
  const edge = await page.getByRole("separator", { name: "Resize locations" }).boundingBox();
  if (!edge || !before) throw new Error("The pane's edge is not on screen");
  await page.mouse.move(edge.x + edge.width / 2, edge.y + 200);
  await page.mouse.down();
  const kept = () => page.evaluate(() => localStorage.getItem("binsight.pane-width"));
  const keptBefore = await kept();
  await page.mouse.move(edge.x + edge.width / 2 + 120, edge.y + 200, { steps: 4 });
  // The width is kept once the edge is let go, not at every step of the way.
  expect(await kept()).toBe(keptBefore);
  await page.mouse.up();
  const after = await heading.boundingBox();
  expect(after?.x).toBeCloseTo(before.x + 120, -1);
  expect((await pane(page).boundingBox())?.width).toBeCloseTo(408, -1);
  await page.reload();
  await expect(page.getByRole("separator", { name: "Resize locations" })).toHaveAttribute(
    "aria-valuenow",
    "408",
  );
});

test("selecting items floats a shadowed bar over the items' column, clear of the pane", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Drill");
  await addItem(page.request, name, ids.bin);
  await page.goto(`/locations/${ids.bin}`);
  await page.getByRole("checkbox", { name: `Select ${name}` }).check();
  const bar = page.getByRole("group", { name: "Selected rows" });
  await expect(bar).toContainText("1 selected");
  const barBox = await bar.boundingBox();
  const paneBox = await pane(page).boundingBox();
  expect(barBox?.x).toBeGreaterThanOrEqual((paneBox?.x ?? 0) + (paneBox?.width ?? 0));
  expect((barBox?.x ?? 0) + (barBox?.width ?? 0)).toBeLessThanOrEqual(1440);
  expect(await bar.evaluate((each) => getComputedStyle(each).boxShadow)).not.toBe("none");
});
