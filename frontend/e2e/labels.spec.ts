import { expect, test, type Page } from "@playwright/test";
import { addItem, addLocation, siteRoomBin } from "./homeData";
import { openAtPhoneWidth } from "./owner";

/** Expects the page header to hold this title with this large code chip beside it. */
async function expectTitle(page: Page, name: string, code: string) {
  const header = page.locator("#content header");
  await expect(header.locator("h1")).toHaveText(name);
  await expect(header.getByText(code, { exact: true })).toBeVisible();
}

test("a label opens its bin at its code, with where it is, its items and quick add in view on a small phone", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await addItem(page.request, "HDMI cable", ids.bin);
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(`/l/${ids.bin}`);
  await expect(page).toHaveURL(`/locations/${ids.bin}`);
  await expectTitle(page, names.bin, ids.bin);
  await expect(page.getByRole("region", { name: "Lives in" })).toContainText(
    `${names.room}${names.site}`,
  );
  await expect(page.getByRole("link", { name: "HDMI cable" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Add an item" })).toBeInViewport({ ratio: 1 });
});

test("a code typed by hand in lower case without the hyphen opens the same bin", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  await openAtPhoneWidth(page, `/l/${ids.bin.toLowerCase().replace("-", "")}`);
  await expect(page).toHaveURL(`/locations/${ids.bin}`);
});

test("an unknown code says nothing is there", async ({ page }) => {
  await openAtPhoneWidth(page, "/l/ZZZ-999");
  await expect(page.getByText("Nothing at this address")).toBeVisible();
  await expect(page.getByRole("link", { name: "Show all locations" })).toBeVisible();
});

test("Label shows a location's label, which downloads as its code", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  await page.getByRole("button", { name: "Label", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Label" });
  await expect(sheet.getByRole("img", { name: `Label ${ids.bin}` })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Print to label printer" })).toHaveCount(0);
  const download = page.waitForEvent("download");
  await sheet.getByRole("link", { name: "Download image" }).click();
  expect((await download).suggestedFilename()).toBe(`${ids.bin}.png`);
});

test("a bin's label prints on paper beside a neighbor's", async ({ page }) => {
  const { names, ids } = await siteRoomBin(page.request);
  await addLocation(page.request, "Camping", "bin", ids.room);
  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  await page.getByRole("button", { name: "Label", exact: true }).click();
  await page
    .getByRole("dialog", { name: "Label" })
    .getByRole("link", { name: "Print on paper" })
    .click();
  await expect(page).toHaveURL(`/locations/${ids.room}/labels?only=${ids.bin}`);
  await expect(page.getByRole("checkbox", { name: names.bin })).toBeChecked();
  await expect(page.getByText("1 label", { exact: true })).toBeVisible();
  // The label itself is tapped, not its box.
  await page
    .getByRole("listitem")
    .filter({ hasText: "Camping" })
    .click({ position: { x: 40, y: 40 } });
  await expect(page.getByText("2 labels")).toBeVisible();
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("listitem")).toHaveCount(2);
  await expect(page.getByRole("heading", { level: 1 })).toBeHidden();
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page).toHaveURL(`/locations/${ids.bin}`);
});
