import { expect, test, type Locator, type Page } from "@playwright/test";
import { addItem, addLocation, siteRoomBin, uniqueName } from "./homeData";

/** Presses a key until the target has focus, as someone without a pointer would. */
async function pressUntilFocused(page: Page, key: string, target: Locator) {
  for (let presses = 0; presses < 40; presses += 1) {
    if (await target.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press(key);
  }
  await expect(target).toBeFocused();
}

async function binWithTwoItems(page: Page) {
  const { ids } = await siteRoomBin(page.request);
  const word = uniqueName("Keys");
  const first = `${word} lantern`;
  const second = `${word} tent`;
  const firstId = await addItem(page.request, first, ids.bin);
  await addItem(page.request, second, ids.bin);
  return { ids, word, first, firstId, second };
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
});

test("the skip link is the first stop and moves focus to the content", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#content")).toBeFocused();
});

test("searching and opening a result by keyboard focuses its title", async ({ page }) => {
  const { word, first } = await binWithTwoItems(page);
  await page.goto("/");
  await pressUntilFocused(page, "Tab", page.getByRole("searchbox", { name: "Search" }));
  await page.keyboard.type(word);
  await pressUntilFocused(page, "Tab", page.getByRole("link", { name: first }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: first })).toBeFocused();
  await expect(page).toHaveTitle(`${first} – Binsight`);
});

test("moving an item and undoing it by keyboard", async ({ page }) => {
  const { ids, firstId } = await binWithTwoItems(page);
  const shelf = uniqueName("Shelf");
  await addLocation(page.request, shelf, "shelf", ids.room);
  await page.goto(`/items/${firstId}`);
  await pressUntilFocused(page, "Tab", page.getByRole("button", { name: "Move", exact: true }));
  await page.keyboard.press("Enter");
  const sheet = page.getByRole("dialog", { name: "Move to" });
  await expect(sheet.getByRole("combobox", { name: "Search locations" })).toBeFocused();
  // Enter with nothing typed or marked answers nothing, and leaves the question open.
  await page.keyboard.press("Enter");
  await page.keyboard.type(shelf);
  await expect(sheet.getByRole("option")).toHaveCount(1);
  await page.keyboard.press("Enter");
  const home = page.getByRole("region", { name: "Lives in" });
  await expect(home).toContainText(shelf);
  // The toast is the page's last stop, so backwards reaches it however many rows the page holds.
  await expect(sheet).toBeHidden();
  await pressUntilFocused(page, "Shift+Tab", page.getByRole("button", { name: "Undo" }));
  await page.keyboard.press("Enter");
  await expect(home).not.toContainText(shelf);
});

test("taking an item from its row by keyboard, and putting it back", async ({ page }) => {
  const { ids, first } = await binWithTwoItems(page);
  await page.goto(`/locations/${ids.bin}`);
  await pressUntilFocused(page, "Tab", page.getByRole("button", { name: `Take out ${first}` }));
  await page.keyboard.press("Enter");
  // The row's one button changes in place, so focus stays on it.
  await expect(page.getByRole("button", { name: `Put back ${first}` })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: `Take out ${first}` })).toBeFocused();
});

test("Down marks the next place to move to, and Enter goes there", async ({ page }) => {
  const { ids, firstId } = await binWithTwoItems(page);
  const shared = uniqueName("Shelf");
  await addLocation(page.request, `${shared} A`, "shelf", ids.room);
  await addLocation(page.request, `${shared} B`, "shelf", ids.room);
  await page.goto(`/items/${firstId}`);
  await page.getByRole("button", { name: "Move", exact: true }).click();
  await page.getByRole("combobox", { name: "Search locations" }).fill(shared);
  await expect(page.getByRole("option")).toHaveCount(2);
  const second = (await page.getByRole("option").nth(1).textContent()) ?? "";
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("region", { name: "Lives in" })).toContainText(
    second.startsWith(`${shared} A`) ? `${shared} A` : `${shared} B`,
  );
});

test("Escape closes a question and gives focus back to what opened it", async ({ page }) => {
  const { firstId } = await binWithTwoItems(page);
  await page.goto(`/items/${firstId}`);
  const move = page.getByRole("button", { name: "Move", exact: true });
  await pressUntilFocused(page, "Tab", move);
  await page.keyboard.press("Enter");
  const question = page.getByRole("dialog", { name: "Move to" });
  // Focus moves in just after the question shows, and Escape is heard only from inside it.
  await expect(question.getByRole("combobox", { name: "Search locations" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(question).toBeHidden();
  await expect(move).toBeFocused();
});

test("ticking rows and choosing from the selection bar's menu by keyboard", async ({ page }) => {
  const { ids, first, second } = await binWithTwoItems(page);
  await page.goto(`/locations/${ids.bin}`);
  for (const name of [first, second]) {
    await pressUntilFocused(page, "Tab", page.getByRole("checkbox", { name: `Select ${name}` }));
    await page.keyboard.press("Space");
  }
  const bar = page.getByRole("group", { name: "Selected rows" });
  await pressUntilFocused(page, "Tab", bar.getByRole("button", { name: "More", exact: true }));
  await page.keyboard.press("Enter");
  await pressUntilFocused(page, "ArrowDown", page.getByRole("menuitem", { name: "Lend to…" }));
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: "Lend to" })).toBeVisible();
});
