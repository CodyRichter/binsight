import { expect, test, type Page } from "@playwright/test";
import { addItem, addLocation, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

function rowOf(page: Page, name: string) {
  return page.locator("#content li").filter({ has: page.getByRole("link", { name }) });
}

test("a search result is taken in one tap, shows on the home page, and is put back there", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("USB-C charger");
  // The home page shows three, so with these out longer, the rest are behind "Show all".
  const longerOut = await Promise.all(
    ["Tent", "Stove", "Lantern"].map((each) => addItem(page.request, each, ids.bin)),
  );
  await page.request.post("/api/items/bulk/status", {
    data: { item_ids: longerOut, status: "out" },
  });
  await addItem(page.request, name, ids.bin);
  await openAtPhoneWidth(page, `/search?q=${encodeURIComponent(name)}`);
  await page.getByRole("button", { name: `Take out ${name}` }).click();
  await expect(rowOf(page, name)).toContainText("Out");
  await expect(page.getByRole("status")).toContainText(`Took out ${name}`);
  await page.goto(`/locations/${ids.bin}`);
  await expect(rowOf(page, name)).toContainText("Out");
  await page.goto("/");
  await expect(
    page.getByRole("region", { name: "Out", exact: true }).getByRole("listitem"),
  ).toHaveCount(3);
  await page.getByRole("link", { name: /^Show all \d+ out$/ }).click();
  const chips = page.getByRole("navigation", { name: "Views" });
  await expect(chips.getByRole("link", { name: /^Out/ })).toHaveAttribute("aria-current", "page");
  await page.getByRole("button", { name: `Put back ${name}` }).click();
  await expect(page.getByRole("status")).toContainText(`Put ${name} back`);
  await expect(page.getByRole("link", { name })).toHaveCount(0);
});

test("a bin is taken with everything inside it, put back except what a person has, and undone", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const cable = uniqueName("HDMI cable");
  const adapter = uniqueName("Adapter");
  const ladder = uniqueName("Ladder");
  await addItem(page.request, cable, ids.bin);
  await addItem(page.request, adapter, await addLocation(page.request, "Pouch", "box", ids.bin));
  const ladderId = await addItem(page.request, ladder, ids.bin);
  await page.request.post("/api/items/bulk/status", {
    data: { item_ids: [ladderId], status: "out", out_with: "Dana" },
  });
  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  await page.getByRole("button", { name: "Take out", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Took out 2 items" })).toBeVisible();
  await page.getByText(/^Everything inside/).click();
  await expect(rowOf(page, adapter)).toContainText("Out");
  await page.getByRole("button", { name: "Put back", exact: true }).click();
  const returned = page.getByRole("status").filter({ hasText: "Put 2 items back" });
  await expect(rowOf(page, cable)).not.toContainText("Out");
  await expect(rowOf(page, ladder)).toContainText("Lent to Dana");
  await returned.getByRole("button", { name: "Undo" }).click();
  await expect(rowOf(page, cable)).toContainText("Out");
});

test("lent to someone by name, put back, and Undo gives it to them again", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Ladder");
  const person = uniqueName("Sam");
  await openAtPhoneWidth(page, `/items/${await addItem(page.request, name, ids.bin)}`);
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Lend to…" }).click();
  const question = page.getByRole("dialog", { name: "Lend to" });
  await question.getByRole("textbox", { name: "Name" }).fill(person);
  await question.getByRole("button", { name: "Lend" }).click();
  await expect(question).toBeHidden();
  await expect(page.getByRole("status")).toContainText(`Lent ${name} to ${person}`);
  await expect(page.locator("#content header")).toContainText(`Lent to ${person}today`);
  await expect(page.getByRole("region", { name: "Goes back in" })).toBeVisible();
  await page.getByRole("button", { name: "Put back" }).click();
  const returned = page.getByRole("status").filter({ hasText: `Put ${name} back` });
  await expect(page.getByRole("button", { name: "Take out", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Lives in" })).toBeVisible();
  await returned.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: "Put back" })).toBeVisible();
  await expect(page.getByText(`Lent to ${person}`, { exact: true }).first()).toBeVisible();
});

test("a missing item found somewhere else is moved there, and is in place", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Multimeter");
  const shelf = uniqueName("Shelf");
  await addLocation(page.request, shelf, "shelf", ids.room);
  await openAtPhoneWidth(page, `/items/${await addItem(page.request, name, ids.bin)}`);
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Mark as missing" }).click();
  await expect(page.getByText("Missing", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Move", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Move to" });
  await sheet.getByRole("combobox", { name: "Search locations" }).fill(shelf);
  await sheet.getByRole("option", { name: new RegExp(`^${shelf}`) }).click();
  await expect(page.getByText("Missing", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "Lives in" })).toContainText(shelf);
  await expect(page.getByRole("button", { name: "Take out", exact: true })).toBeVisible();
});

test("a sold item leaves its bin, is still found, and comes back in place", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Bike");
  const itemId = await addItem(page.request, name, ids.bin);
  await openAtPhoneWidth(page, `/items/${itemId}`);
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "No longer own it…" }).click();
  const question = page.getByRole("dialog", { name: "What happened to it?" });
  await question.getByRole("button", { name: "Sold" }).click();
  await expect(page.getByRole("status")).toContainText(`Marked ${name} as sold`);
  await expect(page.locator("#content header")).toContainText("Soldtoday");
  await page.goto(`/locations/${ids.bin}`);
  await expect(page.getByRole("link", { name })).toHaveCount(0);
  await page.goto(`/search?q=${encodeURIComponent(name)}`);
  await expect(page.getByRole("link", { name })).toBeVisible();
  await expect(page.getByText("Sold", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: `Take out ${name}` })).toHaveCount(0);
  await page.getByRole("link", { name }).click();
  await page.getByRole("button", { name: "Restore" }).click();
  await expect(page.getByRole("status")).toContainText(`Restored ${name}`);
  await page.goto(`/locations/${ids.bin}`);
  await expect(page.getByRole("link", { name })).toBeVisible();
});
