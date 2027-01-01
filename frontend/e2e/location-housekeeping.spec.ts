import { expect, test, type Page } from "@playwright/test";
import { addItem, addLocation, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

/** A shelf holding a bin with an item in it and an empty bin beside it. */
async function shelfOfTwoBins(page: Page) {
  const { ids } = await siteRoomBin(page.request);
  const shelf = await addLocation(page.request, uniqueName("Shelf"), "shelf", ids.room);
  const fullName = uniqueName("Cables");
  const otherName = uniqueName("Tools");
  const full = await addLocation(page.request, fullName, "bin", shelf);
  const other = await addLocation(page.request, otherName, "bin", shelf);
  const item = uniqueName("HDMI cable");
  await addItem(page.request, item, full);
  return { shelf, full, fullName, other, otherName, item };
}

async function pickInSheet(page: Page, title: string, name: string) {
  const sheet = page.getByRole("dialog", { name: title });
  await sheet.getByRole("combobox", { name: "Search locations" }).fill(name);
  await sheet.getByRole("option", { name: new RegExp(`^${name}`) }).click();
}

async function more(page: Page, choice: string) {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: choice }).click();
}

/** The answer to putting a location first, not to a move before it still on its way. */
function answerToFirstPlace(page: Page, id: string) {
  return page.waitForResponse(
    (answer) =>
      answer.url().endsWith(`/${id}/reorder`) && answer.request().postData() === '{"position":0}',
  );
}

test("renaming a location and giving it a summary, in place", async ({ page }) => {
  const { full, fullName } = await shelfOfTwoBins(page);
  await openAtPhoneWidth(page, `/locations/${full}`);
  const renamed = uniqueName("Wires");
  await page.getByRole("button", { name: `Name: ${fullName}` }).click();
  await page.getByRole("textbox", { name: "Name" }).fill(renamed);
  await page.getByRole("textbox", { name: "Name" }).press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(renamed);
  await expect(page.getByRole("status").filter({ hasText: `Renamed to ${renamed}` })).toBeVisible();
  await page.getByRole("tab", { name: "Details" }).click();
  await page.getByRole("button", { name: "Add summary" }).click();
  await page.getByRole("textbox", { name: "Summary" }).fill("spare network cables");
  await page.getByRole("textbox", { name: "Summary" }).press("Enter");
  await expect(page.getByRole("status").filter({ hasText: "Summary changed" })).toBeVisible();
  await page.reload();
  await page.getByRole("tab", { name: "Details" }).click();
  await expect(page.getByText("spare network cables")).toBeVisible();
});

test("deleting a bin moves its contents first, and its page then offers Restore", async ({
  page,
}) => {
  const { shelf, full, fullName, otherName, item } = await shelfOfTwoBins(page);
  await openAtPhoneWidth(page, `/locations/${full}`);
  await more(page, "Delete location");
  await pickInSheet(page, "Move contents to", otherName);
  await expect(page).toHaveURL(`/locations/${shelf}`);
  await expect(page.getByRole("status").filter({ hasText: `Deleted ${fullName}` })).toBeVisible();
  await expect(page.getByRole("link", { name: fullName })).toHaveCount(0);
  await page.getByRole("link", { name: otherName }).click();
  await expect(page.getByRole("link", { name: item })).toBeVisible();
  await page.goto(`/locations/${full}`);
  await expect(page.getByRole("button", { name: "Restore" })).toBeVisible();
});

test("an empty bin is deleted at once and Undo puts it back", async ({ page }) => {
  const { shelf, other, otherName } = await shelfOfTwoBins(page);
  await openAtPhoneWidth(page, `/locations/${other}`);
  await more(page, "Delete location");
  await expect(page).toHaveURL(`/locations/${shelf}`);
  await expect(page.getByRole("link", { name: otherName })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("link", { name: otherName })).toBeVisible();
});

test("merging a bin into another takes its items, and its label then opens it deleted", async ({
  page,
}) => {
  const { full, fullName, other, otherName, item } = await shelfOfTwoBins(page);
  await openAtPhoneWidth(page, `/locations/${full}`);
  await more(page, "Merge into…");
  await pickInSheet(page, "Merge into", otherName);
  await expect(page).toHaveURL(`/locations/${other}`);
  await expect(
    page.getByRole("status").filter({ hasText: `Merged ${fullName} into ${otherName}` }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: item })).toBeVisible();
  await page.goto(`/l/${full}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(fullName);
  await expect(page.getByText(/^Deleted/)).toBeVisible();
});

test("a deleted bin's label says so and restores it", async ({ page }) => {
  const { other, otherName } = await shelfOfTwoBins(page);
  await page.request.delete(`/api/locations/${other}`);
  await openAtPhoneWidth(page, `/l/${other}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(otherName);
  await expect(page.getByText(/^Deleted/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Move", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Restore" }).click();
  await expect(page.getByRole("status").filter({ hasText: `Restored ${otherName}` })).toBeVisible();
  await expect(page.getByRole("button", { name: "Move", exact: true })).toBeVisible();
});

test("while reordering, dragging a bin above another, or Alt with the arrows, keeps the new order", async ({
  page,
}) => {
  const { shelf, fullName, other, otherName } = await shelfOfTwoBins(page);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/locations/${shelf}`);
  const tree = page.getByRole("complementary", { name: "Locations" });
  const shelfRow = tree.locator("[data-tree]").filter({
    has: page.locator('[aria-current="page"]'),
  });
  await shelfRow.getByRole("button", { name: /^Expand/ }).click();
  const both = new RegExp(`^(${fullName}|${otherName})$`);
  const names = tree.getByRole("button", { name: both });
  await expect(tree.getByRole("link", { name: both })).toHaveText([fullName, otherName]);
  await tree.getByRole("button", { name: "Reorder" }).click();
  await expect(names).toHaveText([fullName, otherName]);
  const row = tree.locator("[data-tree]").filter({ hasText: otherName });
  await row.hover();
  const from = await row.boundingBox();
  const to = await tree.locator("[data-tree]").filter({ hasText: fullName }).boundingBox();
  if (!from || !to) throw new Error("The bins are not on screen");
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, to.y + to.height / 4, { steps: 6 });
  await page.mouse.up();
  await expect(page.getByRole("status").filter({ hasText: `Moved ${otherName}` })).toBeVisible();
  await expect(names).toHaveText([otherName, fullName]);
  await tree.getByRole("button", { name: otherName }).focus();
  await page.keyboard.press("Alt+ArrowDown");
  await expect(names).toHaveText([fullName, otherName]);
  await expect(tree.getByRole("button", { name: otherName })).toBeFocused();
  const moved = answerToFirstPlace(page, other);
  await page.keyboard.press("Alt+ArrowUp");
  await expect(names).toHaveText([otherName, fullName]);
  await moved;
  await page.reload();
  await shelfRow.getByRole("button", { name: /^Expand/ }).click();
  await expect(tree.getByRole("link", { name: both })).toHaveText([otherName, fullName]);
});

test("an open location closes while it is dragged, and opens again where it lands", async ({
  page,
}) => {
  const site = await addLocation(page.request, uniqueName("Home"), "site");
  const names = ["First", "Second", "Third"].map(uniqueName);
  const rooms: string[] = [];
  for (const name of names) rooms.push(await addLocation(page.request, name, "room", site));
  const inside = uniqueName("Shelf");
  const shelf = await addLocation(page.request, inside, "shelf", rooms[0]);
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`/locations/${shelf}`);
  const tree = page.getByRole("complementary", { name: "Locations" });
  await tree.getByRole("button", { name: "Reorder" }).click();
  const row = (name: string) => tree.locator("[data-tree]").filter({ hasText: name });
  await row(names[2]).scrollIntoViewIfNeeded();
  await expect(row(inside)).toBeVisible();
  const [from, last] = [await row(names[0]).boundingBox(), await row(names[2]).boundingBox()];
  if (!from || !last) throw new Error("The rooms are not on screen");
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height, { steps: 4 });
  await expect(row(inside)).toBeHidden();
  // The closed branch gave up its row, so the last room now stands one row higher.
  await page.mouse.move(from.x + from.width / 2, last.y - last.height / 2, { steps: 6 });
  await page.mouse.up();
  await expect(tree.getByRole("button", { name: /^(First|Second|Third)/ })).toHaveText([
    names[1],
    names[2],
    names[0],
  ]);
  await expect(row(inside)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tree.getByRole("link", { name: inside })).toBeVisible();
});
