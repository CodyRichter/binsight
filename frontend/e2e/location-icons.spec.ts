import { expect, test, type Page } from "@playwright/test";
import { siteRoomBin } from "./homeData";
import { openAtPhoneWidth } from "./owner";

function sheet(page: Page) {
  return page.getByRole("dialog", { name: "Photo and icon" });
}

async function openSheet(page: Page) {
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Photo and icon…" }).click();
}

test("changing a bin's type and icon, and Undo", async ({ page }) => {
  const { ids, names } = await siteRoomBin(page.request);
  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  await openSheet(page);
  await sheet(page).getByRole("button", { name: "Drawer", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Changed to drawer" })).toBeVisible();
  await expect(page.getByText("This drawer is empty")).toBeVisible();
  await openSheet(page);
  await sheet(page).getByRole("textbox", { name: "Search icons" }).fill("refrigerator");
  await sheet(page).getByRole("button", { name: "Fridge", exact: true }).click();
  const toast = page.getByRole("status").filter({ hasText: "Icon changed" });
  await page.getByRole("link", { name: names.room }).click();
  const tile = page.locator("#content li").filter({ hasText: names.bin });
  await expect(tile.locator("svg.tabler-icon-fridge")).toBeVisible();
  await toast.getByRole("button", { name: "Undo" }).click();
  await expect(tile.locator("svg.tabler-icon-archive")).toBeVisible();
});

test("a site's sheet offers icons but no type", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  await openAtPhoneWidth(page, `/locations/${ids.site}`);
  await openSheet(page);
  await expect(sheet(page).getByRole("button", { name: "Type's icon" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(sheet(page).getByRole("heading", { name: "Type", exact: true })).toHaveCount(0);
  await expect(sheet(page).getByRole("button", { name: "Room", exact: true })).toHaveCount(0);
});
