import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { addItem, addPhotoItem, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

const standards = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

/** Every WCAG 2.1 A and AA rule axe finds broken on the page as it stands, one line each. */
async function violations(page: Page): Promise<string[]> {
  const results = await new AxeBuilder({ page }).withTags(standards).analyze();
  return results.violations.flatMap((violation) =>
    violation.nodes.map((node) => `${violation.id}: ${node.html} — ${node.failureSummary}`),
  );
}

async function home(page: Page) {
  const { ids } = await siteRoomBin(page.request);
  const word = uniqueName("Audit");
  const itemId = await addItem(page.request, `${word} lantern`, ids.bin);
  const takenId = await addItem(page.request, `${word} tent`, ids.bin);
  await page.request.post("/api/items/bulk/status", {
    data: { item_ids: [takenId], status: "out", out_with: "Dana" },
  });
  await page.request.patch(`/api/items/${itemId}`, { data: { category: "Camping" } });
  await addPhotoItem(page.request);
  await addItem(page.request, `${word} stove`);
  return { ids, word, itemId };
}

async function pages(page: Page): Promise<string[]> {
  const { ids, word, itemId } = await home(page);
  return [
    "/",
    `/locations/${ids.bin}`,
    `/items/${itemId}`,
    `/search?q=${encodeURIComponent(word)}`,
    "/search",
    "/views",
    "/views/out",
    "/views/category/Camping",
    "/views/needs-details",
    "/scan",
    "/settings",
    "/settings/people",
    "/settings/agents",
    "/settings/backups",
    "/settings/label-printer",
    "/settings/data",
    "/insurance",
    `/locations/${ids.bin}/sheet`,
    `/locations/${ids.room}/labels`,
    "/nowhere",
  ];
}

async function auditNeedsDetails(page: Page) {
  await home(page);
  await openAtPhoneWidth(page, "/views/needs-details");
  await expect(page.getByRole("textbox", { name: "Name this item" }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: /^No location/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Views: \d+ need details$/ })).toBeVisible();
  expect(await violations(page)).toEqual([]);
}

async function auditPages(page: Page) {
  const found: Record<string, string[]> = {};
  for (const path of await pages(page)) {
    await openAtPhoneWidth(page, path);
    await expect(page.locator("h1")).toBeVisible();
    const broken = await violations(page);
    if (broken.length > 0) found[path] = broken;
  }
  expect(found).toEqual({});
}

async function auditViewsPane(page: Page) {
  await home(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/views/out");
  const pane = page.getByRole("complementary", { name: "Views" });
  await expect(pane.getByRole("link", { name: "Camping", exact: true })).toBeVisible();
  await expect(page.locator("#content").getByText("Lent to Dana").first()).toBeVisible();
  expect(await violations(page)).toEqual([]);
}

async function auditSettingsPane(page: Page) {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ["/settings", "/settings/agents"]) {
    await page.goto(path);
    const pane = page.getByRole("complementary", { name: "Settings" });
    await expect(pane.getByText("Today")).toBeVisible();
    expect(await violations(page), path).toEqual([]);
  }
  await page.getByRole("button", { name: "Add your agent" }).click();
  const sheet = page.getByRole("dialog", { name: "Add agent" });
  const name = uniqueName("Codex");
  await sheet.locator("label", { hasText: "Codex" }).click();
  await sheet.getByLabel("Name").fill(name);
  expect(await violations(page), "Add agent").toEqual([]);
  await sheet.getByRole("button", { name: "Add agent" }).click();
  await page.getByRole("button", { name: "Address and secret" }).click();
  await expect(page.getByText("Secret", { exact: true })).toBeVisible();
  expect(await violations(page), "Connect agent").toEqual([]);
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name }).click();
  await expect(page.getByRole("button", { name: "Revoke" })).toBeVisible();
  expect(await violations(page), "Agent").toEqual([]);
}

async function auditAccountSheets(page: Page) {
  const username = `audit-${Date.now()}`;
  await openAtPhoneWidth(page, "/settings/people");
  await page.getByRole("button", { name: "Add account" }).click();
  const adding = page.getByRole("dialog", { name: "Add account" });
  await adding.getByLabel("Username").fill(username);
  expect(await violations(page), "Add account").toEqual([]);
  await adding.getByRole("button", { name: "Add account" }).click();
  const link = await adding.getByLabel(`Invite link for ${username}`).inputValue();
  expect(await violations(page), "Invite link").toEqual([]);
  await adding.getByRole("button", { name: "Done" }).click();
  await page.getByRole("button", { name: new RegExp(username) }).click();
  await expect(page.getByRole("button", { name: "New invite link" })).toBeVisible();
  expect(await violations(page), "Manage account").toEqual([]);
  await page.goto(link);
  await expect(page.getByLabel("Username")).toHaveValue(username);
  expect(await violations(page), "Password page").toEqual([]);
}

async function auditLocationOverlays(page: Page) {
  const { ids, word } = await home(page);
  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  const navigation = page.getByRole("navigation", { name: "Main" });
  await navigation.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Add" })).toBeVisible();
  expect(await violations(page), "Add").toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Move", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Move to" })).toBeVisible();
  expect(await violations(page), "Move").toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Label", exact: true }).click();
  await expect(page.getByRole("dialog", { name: "Label" })).toBeVisible();
  expect(await violations(page), "Label").toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Photo and icon…" }).click();
  await expect(page.getByRole("dialog", { name: "Photo and icon" })).toBeVisible();
  expect(await violations(page), "Photo and icon").toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "Details" }).click();
  expect(await violations(page), "Details").toEqual([]);
  await page.getByRole("tab", { name: /^Inside/ }).click();
  await page.getByRole("checkbox", { name: `Select ${word} lantern` }).check();
  const bar = page.getByRole("group", { name: "Selected rows" });
  await bar.getByRole("button", { name: "More", exact: true }).click();
  await expect(page.getByRole("menu")).toBeVisible();
  expect(await violations(page), "Selection bar").toEqual([]);
}

async function auditItemOverlays(page: Page) {
  const { itemId } = await home(page);
  await openAtPhoneWidth(page, `/items/${itemId}`);
  for (const [entry, title] of [
    ["Lend to…", "Lend to"],
    ["No longer own it…", "What happened to it?"],
  ]) {
    await page.getByRole("button", { name: "More", exact: true }).click();
    await page.getByRole("menuitem", { name: entry }).click();
    const question = page.getByRole("dialog", { name: title });
    await expect(question).toBeVisible();
    expect(await violations(page), title).toEqual([]);
    await question.getByRole("button", { name: "Cancel" }).click();
    await expect(question).toBeHidden();
  }
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByRole("button", { name: "Category" }).click();
  const sheet = page.getByRole("dialog", { name: "Category" });
  await expect(sheet).toBeVisible();
  expect(await violations(page), "Category").toEqual([]);
  await sheet.getByRole("combobox", { name: "Category" }).fill(uniqueName("Camping"));
  await sheet.getByRole("option", { name: /^Make/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Category set to" })).toBeVisible();
  expect(await violations(page), "Toast").toEqual([]);
}

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`in ${colorScheme} mode`, () => {
    // Sheets open without sliding, so colors are measured as they settle rather than mid-fade.
    test.use({ colorScheme, reducedMotion: "reduce" });

    test("every page meets WCAG 2.1 AA", async ({ page }) => auditPages(page));

    test("Needs details, with items in it, meets WCAG 2.1 AA", async ({ page }) =>
      auditNeedsDetails(page));

    test("the Views pane meets WCAG 2.1 AA", async ({ page }) => auditViewsPane(page));

    test("the Settings pane and adding an agent meet WCAG 2.1 AA", async ({ page }) =>
      auditSettingsPane(page));

    test("the side navigation at desktop width meets WCAG 2.1 AA", async ({ page }) => {
      const { ids } = await home(page);
      await page.setViewportSize({ width: 1280, height: 900 });
      // A room, whose page also has the choice of what is shown inside it.
      for (const id of [ids.bin, ids.room]) {
        await page.goto(`/locations/${id}`);
        await expect(page.getByRole("region", { name: "Inside" })).toBeVisible();
        await expect(page.getByRole("link", { name: /^Views: \d+ need details$/ })).toBeVisible();
        expect(await violations(page)).toEqual([]);
      }
      await page.getByRole("button", { name: "Expand navigation" }).click();
      await expect(page.getByRole("button", { name: "Collapse navigation" })).toBeVisible();
      expect(await violations(page), "Expanded").toEqual([]);
      await page.getByRole("button", { name: "Reorder" }).click();
      await expect(page.getByRole("tooltip", { name: "Done" })).toBeVisible();
      expect(await violations(page), "Reordering").toEqual([]);
    });

    test("the sign-in page meets WCAG 2.1 AA", async ({ browser }) => {
      const signedOut = { cookies: [], origins: [] };
      const context = await browser.newContext({ colorScheme, storageState: signedOut });
      const page = await context.newPage();
      await openAtPhoneWidth(page, "/login");
      await expect(page.locator("h1")).toBeVisible();
      expect(await violations(page)).toEqual([]);
      await context.close();
    });

    test("Settings' account sheets and the password page meet WCAG 2.1 AA", async ({ page }) =>
      auditAccountSheets(page));

    test("a location's sheets and selection bar meet WCAG 2.1 AA", async ({ page }) =>
      auditLocationOverlays(page));

    test("an item's category sheet and its toast meet WCAG 2.1 AA", async ({ page }) =>
      auditItemOverlays(page));
  });
}
