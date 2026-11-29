import { expect, test } from "@playwright/test";
import { addItem, siteRoomBin, uniqueName } from "./homeData";

type Box = { y: number; height: number } | null;
const middle = (box: Box) => (box ? box.y + box.height / 2 : 0);
const bottom = (box: Box) => (box ? box.y + box.height : 0);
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

test("an item's page puts its sections side by side", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Drill");
  const item = await addItem(page.request, name, ids.bin);
  await page.goto(`/items/${item}`);
  const details = await page.getByRole("heading", { name: "Details" }).boundingBox();
  const history = await page.getByRole("heading", { name: "History" }).boundingBox();
  expect(history?.x).toBeGreaterThan((details?.x ?? 0) + (details?.width ?? 0));
});

test("every page ends at the top bar's right edge, with or without the pane", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const item = await addItem(page.request, uniqueName("Drill"), ids.bin);
  const edges: number[] = [];
  for (const path of ["/views", "/settings", `/items/${item}`]) {
    await page.goto(path);
    const add = await page.getByRole("banner").getByRole("button", { name: "Add" }).boundingBox();
    await page.waitForLoadState("networkidle");
    const edge = await page
      .locator("#content ul")
      .evaluateAll((lists) => Math.max(...lists.map((list) => list.getBoundingClientRect().right)));
    expect(edge).toBeCloseTo(right(add), 0);
    edges.push(Math.round(edge));
  }
  expect(new Set(edges).size).toBe(1);
});

test("the home page, already the tree, has no pane", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Locations" })).toBeVisible();
  await expect(pane(page)).toHaveCount(0);
});

test("at phone width there is no pane, and an item's sections stack", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const item = await addItem(page.request, uniqueName("Drill"), ids.bin);
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(`/items/${item}`);
  const details = await page.getByRole("heading", { name: "Details" }).boundingBox();
  const history = await page.getByRole("heading", { name: "History" }).boundingBox();
  expect(history?.y).toBeGreaterThan(details?.y ?? 0);
  expect(history?.x).toBe(details?.x);
  await expect(pane(page)).toHaveCount(0);
});

test("beside the pane only the pane's row is lit, and the pane starts under the top bar", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await page.goto(`/locations/${ids.bin}`);
  await expect(pane(page).getByRole("link", { name: names.bin })).toBeVisible();
  const lit = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.background = "var(--bs-highlight)";
    document.body.append(probe);
    const highlight = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const shown = document.querySelectorAll("nav[aria-label='Main'] *, aside *");
    return [...shown].filter((each) => getComputedStyle(each).backgroundColor === highlight).length;
  });
  expect(lit).toBe(1);
  const bar = await page.getByRole("banner").boundingBox();
  expect((await pane(page).boundingBox())?.y).toBe(bottom(bar));
  const listStart = await pane(page).evaluate((aside) => {
    const list = aside.querySelector("ul");
    const top = list ? list.getBoundingClientRect().top : Number.NaN;
    return top - aside.getBoundingClientRect().top + aside.scrollTop;
  });
  expect(listStart).toBe(0);
});

test("a location's actions sit on its title's row, and Add sits inside the add bar", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await page.goto(`/locations/${ids.bin}`);
  const title = await page.getByRole("heading", { level: 1, name: names.bin }).boundingBox();
  const action = await page.getByRole("button", { name: "Move", exact: true }).boundingBox();
  expect(action?.y).toBeLessThan(bottom(title));
  const field = await page.getByRole("textbox", { name: "Add an item" }).boundingBox();
  const add = await page.getByRole("button", { name: "Add", exact: true }).last().boundingBox();
  expect(Math.abs(middle(add) - middle(field))).toBeLessThan(2);
});

test("the navigation starts collapsed, and expanding it moves the page and is kept after a reload", async ({
  page,
}) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { level: 1, name: "Locations" });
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
  await page.mouse.move(edge.x + edge.width / 2 + 120, edge.y + 200, { steps: 4 });
  await page.mouse.up();
  const after = await heading.boundingBox();
  expect(after?.x).toBeCloseTo(before.x + 120, -1);
  expect((await pane(page).boundingBox())?.width).toBeCloseTo(440, -1);
  await page.reload();
  await expect(page.getByRole("separator", { name: "Resize locations" })).toHaveAttribute(
    "aria-valuenow",
    "440",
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
  const bar = page.getByRole("toolbar", { name: "Selected rows" });
  await expect(bar).toContainText("1 selected");
  const barBox = await bar.boundingBox();
  const paneBox = await pane(page).boundingBox();
  expect(barBox?.x).toBeGreaterThanOrEqual((paneBox?.x ?? 0) + (paneBox?.width ?? 0));
  expect((barBox?.x ?? 0) + (barBox?.width ?? 0)).toBeLessThanOrEqual(1440);
  expect(await bar.evaluate((each) => getComputedStyle(each).boxShadow)).not.toBe("none");
});
