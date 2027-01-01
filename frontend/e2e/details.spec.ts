import { expect, test } from "@playwright/test";
import { addItem, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

test("a serial number set on the item's page finds it in search", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Drill");
  const serial = uniqueName("SN").replace(/\s/g, "");
  await openAtPhoneWidth(page, `/items/${await addItem(page.request, name, ids.bin)}`);
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByRole("button", { name: "Serial number", exact: true }).click();
  const field = page.getByRole("textbox", { name: "Serial number" });
  await field.fill(serial);
  await field.press("Enter");
  await expect(page.getByRole("status")).toContainText("Changed serial number");
  await page.goto(`/search?q=${encodeURIComponent(serial)}`);
  await expect(page.getByRole("link", { name })).toBeVisible();
});

test("a category made on one item is offered on another", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const category = uniqueName("Tools");
  const first = await addItem(page.request, uniqueName("Drill"), ids.bin);
  const second = await addItem(page.request, uniqueName("Saw"), ids.bin);
  await openAtPhoneWidth(page, `/items/${first}`);
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByRole("button", { name: "Category" }).click();
  const sheet = page.getByRole("dialog", { name: "Category" });
  await sheet.getByRole("combobox", { name: "Category" }).fill(category);
  await sheet.getByRole("option", { name: `Make "${category}"` }).click();
  await expect(page.getByRole("status")).toContainText(`Category set to ${category}`);
  await page.goto(`/items/${second}`);
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByRole("button", { name: "Category" }).click();
  await page
    .getByRole("dialog", { name: "Category" })
    .getByRole("option", { name: new RegExp(`^${category}`) })
    .click();
  await expect(page.getByRole("button", { name: `Category: ${category}` })).toBeVisible();
  await expect(page.getByRole("status")).toContainText(`Category set to ${category}`);
});

test("a tag is added and removed, and Undo brings it back", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const tag = uniqueName("usb").toLowerCase().replace(/\s/g, "-");
  await openAtPhoneWidth(page, `/items/${await addItem(page.request, uniqueName("Hub"), ids.bin)}`);
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByRole("button", { name: "Tag", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Add tag" });
  await sheet.getByRole("combobox", { name: "Tag" }).fill(tag);
  await sheet.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("link", { name: tag })).toBeVisible();
  await page.getByRole("button", { name: `Remove tag ${tag}` }).click();
  await expect(page.getByRole("link", { name: tag })).toHaveCount(0);
  const removed = page.getByRole("status").filter({ hasText: `Removed tag ${tag}` });
  await removed.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("link", { name: tag })).toBeVisible();
});

test("a warranty date is still there after a reload", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  await openAtPhoneWidth(
    page,
    `/items/${await addItem(page.request, uniqueName("Kettle"), ids.bin)}`,
  );
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByRole("button", { name: "Warranty ends", exact: true }).click();
  const field = page.getByRole("textbox", { name: "Warranty ends" });
  await field.fill("2027-03-01");
  await field.press("Enter");
  await expect(page.getByRole("status")).toContainText("Changed warranty ends");
  await page.reload();
  await expect(page.getByRole("button", { name: /^Warranty ends: (?!empty)/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /2027/ })).toBeVisible();
});

test("Details lists only filled details, and one added but left empty goes away", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  await openAtPhoneWidth(
    page,
    `/items/${await addItem(page.request, uniqueName("Lamp"), ids.bin)}`,
  );
  await expect(page.getByRole("button", { name: /^Brand:/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByRole("button", { name: "Brand", exact: true }).click();
  const field = page.getByRole("textbox", { name: "Brand" });
  await expect(field).toBeFocused();
  await field.press("Escape");
  await expect(page.getByRole("textbox", { name: "Brand" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^Brand:/ })).toHaveCount(0);
  await page.getByRole("button", { name: "Add detail" }).click();
  await expect(page.getByRole("button", { name: "Brand", exact: true })).toBeVisible();
});

test("a detail cleared keeps its row until the page is opened again", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const item = await addItem(page.request, uniqueName("Lamp"), ids.bin);
  await page.request.patch(`/api/items/${item}`, { data: { brand: "Ikea" } });
  await openAtPhoneWidth(page, `/items/${item}`);
  await page.getByRole("button", { name: "Brand: Ikea" }).click();
  const field = page.getByRole("textbox", { name: "Brand" });
  await field.fill("");
  await field.press("Enter");
  await expect(page.getByRole("status")).toContainText("Changed brand");
  await expect(page.getByRole("button", { name: /^Brand:/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /^Brand:/ })).toHaveCount(0);
});
