import { expect, test } from "@playwright/test";
import { addItem, addPhotoItem, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

const PDF = Buffer.from(
  "%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n",
);
// The smallest valid PNG: one transparent pixel.
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

test("a receipt is attached to an item and opens as a PDF", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Drill");
  const itemId = await addItem(page.request, name, ids.bin);
  await openAtPhoneWidth(page, `/items/${itemId}`);
  await page.getByRole("button", { name: "Attach" }).click();
  await page.getByLabel("File", { exact: true }).setInputFiles({
    name: "Receipt.pdf",
    mimeType: "application/pdf",
    buffer: PDF,
  });
  await expect(page.getByRole("status")).toContainText("Attached Receipt.pdf");
  const link = page.getByRole("link", { name: "Receipt.pdf" });
  const served = await page.request.get((await link.getAttribute("href")) ?? "");
  expect(served.headers()["content-type"]).toBe("application/pdf");
});

test("a web link is attached, removed and put back with Undo", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const itemId = await addItem(page.request, uniqueName("Router"), ids.bin);
  await openAtPhoneWidth(page, `/items/${itemId}`);
  await page.getByRole("button", { name: "Attach" }).click();
  await page.getByRole("button", { name: "Web link" }).click();
  const sheet = page.getByRole("dialog", { name: "Web link" });
  await sheet.getByRole("textbox", { name: "Address" }).fill("https://example.com/manual");
  await sheet.getByRole("textbox", { name: "Name" }).fill("Manual");
  await sheet.getByRole("button", { name: "Attach" }).click();
  await expect(page.getByRole("link", { name: "Manual" })).toBeVisible();
  await page.getByRole("button", { name: "Remove Manual" }).click();
  await expect(page.getByRole("link", { name: "Manual" })).toHaveCount(0);
  const removed = page.getByRole("status").filter({ hasText: "Removed Manual" });
  await removed.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("link", { name: "Manual" })).toBeVisible();
});

test("a bin's photo shows on its page and its tile, and can be removed", async ({ page }) => {
  const { ids, names } = await siteRoomBin(page.request);
  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  const sheet = page.getByRole("dialog", { name: "Photo and icon" });
  const openSheet = async () => {
    await page.getByRole("button", { name: "More", exact: true }).click();
    await page.getByRole("menuitem", { name: "Photo and icon…" }).click();
  };
  await openSheet();
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    sheet.getByRole("button", { name: "Add photo" }).click(),
  ]);
  await chooser.setFiles({ name: "bin.png", mimeType: "image/png", buffer: PNG });
  await expect(page.getByRole("status")).toContainText("Added a photo to");
  const photo = page.getByRole("button", { name: "View photo" });
  await expect(photo.locator('img[src^="/api/attachments/"]')).toBeVisible();
  await openSheet();
  await sheet.getByRole("button", { name: "Remove photo" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Removed the photo" })).toBeVisible();
  await expect(photo).toHaveCount(0);
  await addPhotoItem(page.request, ids.bin);
  await page.getByRole("link", { name: names.room }).click();
  const tile = page.locator("#content li").filter({ hasText: names.bin });
  await expect(tile.locator('img[src^="/api/attachments/"]')).toBeVisible();
});

const gloves = { name: "gloves.png", mimeType: "image/png", buffer: PNG };

test("an item's first photo is added from its place on the page, and removed from its view", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Gloves");
  await openAtPhoneWidth(page, `/items/${await addItem(page.request, name, ids.bin)}`);
  const addPhoto = page.getByRole("button", { name: "Add photo" });
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), addPhoto.click()]);
  await chooser.setFiles(gloves);
  await expect(page.getByRole("status")).toContainText("Added a photo to");
  await expect(addPhoto).toHaveCount(0);

  const view = page.getByRole("dialog", { name });
  await page.getByRole("button", { name: "View photo" }).click();
  await expect(view.getByRole("img", { name })).toHaveAttribute("src", /^\/api\/attachments\//);
  await page.keyboard.press("Escape");
  await expect(view).toHaveCount(0);

  await page.getByRole("button", { name: "View photo" }).click();
  await view.getByRole("button", { name: "Remove photo" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Removed gloves.png" })).toBeVisible();
  await expect(addPhoto).toBeVisible();
});

test("an item's other photos sit under the first and open in the photo view", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Gloves");
  const itemId = await addItem(page.request, name, ids.bin);
  for (const photo of ["front.png", "back.png"]) {
    await page.request.post(`/api/items/${itemId}/photos`, {
      multipart: { photo: { ...gloves, name: photo } },
    });
  }
  await openAtPhoneWidth(page, `/items/${itemId}`);
  await expect(page.getByRole("button", { name: "front.png" })).toHaveCount(0);
  await page.getByRole("button", { name: "back.png" }).click();
  await expect(page.getByRole("dialog", { name }).getByRole("img", { name })).toBeVisible();
  expect(page.context().pages()).toHaveLength(1);
});

test("a long list reads small photos, and only those near the screen", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const count = 80;
  const name = uniqueName("Torch");
  // Named, so they leave the inbox to the tests that read it.
  for (let added = 0; added < count; added += 1) {
    const item = await addPhotoItem(page.request, ids.bin);
    await page.request.patch(`/api/items/${item}`, { data: { name } });
  }
  const asked: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/attachments/")) asked.push(request.url());
  });
  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  await expect(page.getByRole("link", { name })).toHaveCount(count);
  await page.waitForLoadState("networkidle");
  expect(asked.length).toBeGreaterThan(0);
  expect(asked.length).toBeLessThan(count);
  expect(asked.filter((url) => !/\?width=\d+$/.test(url))).toEqual([]);
});
