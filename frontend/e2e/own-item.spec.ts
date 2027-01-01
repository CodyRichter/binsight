import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { addLocation, photoFile, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

test("a desk tracked as an item shows its price on its page and in its room's insurance list", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const desk = uniqueName("Desk");
  const deskId = await addLocation(page.request, desk, "furniture", ids.room);
  await openAtPhoneWidth(page, `/locations/${deskId}`);
  await expect(page.getByText("This furniture is empty")).toBeVisible();
  await page.getByRole("tab", { name: "Details" }).click();
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Track as an item" }).click();
  await expect(page.getByRole("status")).toContainText("Tracked as an item");
  await page.getByRole("button", { name: "Add detail" }).click();
  await page.getByRole("button", { name: "Price" }).click();
  const price = page.getByRole("textbox", { name: "Price" });
  await price.fill("1500");
  await price.press("Enter");
  await expect(page.getByRole("button", { name: "Price: 1500.00" })).toBeVisible();
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Open item" }).click();
  await expect(page).toHaveURL(/\/items\//);
  await expect(page.getByRole("button", { name: "Price: 1500.00" })).toBeVisible();
  await page.goto(`/locations/${ids.room}/insurance`);
  await expect(page.getByText(desk).first()).toBeVisible();
});

test("a desk's item is separated from it, and lives in it instead", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const desk = uniqueName("Desk");
  const deskId = await addLocation(page.request, desk, "furniture", ids.room);
  const answer = await page.request.post("/api/items/own-item", { data: { location_id: deskId } });
  const { id } = (await answer.json()) as { id: string };
  await openAtPhoneWidth(page, `/items/${id}`);
  await expect(page.getByRole("region", { name: "Is the location" })).toBeVisible();
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Separate from location" }).click();
  await expect(page.getByRole("status")).toContainText(`Separated from ${desk}`);
  await expect(page.getByRole("region", { name: "Lives in" })).toContainText(desk);
});

test("a tracked desk's photo shows once among its details, with its receipt under them", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  const desk = uniqueName("Desk");
  const deskId = await addLocation(page.request, desk, "furniture", ids.room);
  const photo = { name: "desk.jpg", mimeType: "image/jpeg", buffer: readFileSync(photoFile) };
  await page.request.post(`/api/locations/${deskId}/photo`, { multipart: { photo } });
  await openAtPhoneWidth(page, `/locations/${deskId}`);
  await page.getByRole("tab", { name: "Details" }).click();
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Track as an item" }).click();
  await page.getByRole("button", { name: "Add detail" }).click();
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.getByRole("button", { name: "File", exact: true }).click(),
  ]);
  await chooser.setFiles({ ...photo, name: "receipt.jpg" });
  await expect(page.getByRole("link", { name: "receipt.jpg" })).toBeVisible();
  const details = page.getByRole("tabpanel", { name: "Details" });
  await expect(details.locator('img[src^="/api/attachments/"]')).toHaveCount(1);
  await expect(page.getByRole("navigation", { name: "Path" })).toHaveText(names.room);
  await page.locator("#content header").getByRole("button", { name: "Photo options" }).click();
  await expect(page.getByRole("menuitem", { name: "Replace photo" })).toBeVisible();
});
