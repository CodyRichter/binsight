import { expect, test, type Page } from "@playwright/test";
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
  const photo = page.getByRole("button", { name: "Photo options" });
  await expect(photo.locator('img[src^="/api/attachments/"]')).toBeVisible();
  expect((await photo.boundingBox())?.width).toBe(72);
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

const largePhoto = (page: Page) =>
  page.locator('#content img[src^="/api/attachments/"][src$="width=1280"]');

async function openPhotoMenu(page: Page, choice: string) {
  await page.getByRole("button", { name: "Photo options" }).click();
  return page.getByRole("menuitem", { name: choice });
}

test("an item's first photo is added from its place on the page, replaced and removed", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Gloves");
  await openAtPhoneWidth(page, `/items/${await addItem(page.request, name, ids.bin)}`);
  const addPhoto = page.getByRole("button", { name: "Add photo" });
  const [camera] = await Promise.all([page.waitForEvent("filechooser"), addPhoto.click()]);
  await camera.setFiles(gloves);
  await expect(page.getByRole("status")).toContainText("Added a photo to");
  await expect(addPhoto).toHaveCount(0);
  const first = await largePhoto(page).getAttribute("src");

  const replace = await openPhotoMenu(page, "Replace photo");
  const [library] = await Promise.all([page.waitForEvent("filechooser"), replace.click()]);
  await library.setFiles({ ...gloves, name: "better.png" });
  const replaced = page.getByRole("status").filter({ hasText: "Replaced the photo" });
  await expect(replaced).toBeVisible();
  await expect(largePhoto(page)).not.toHaveAttribute("src", first ?? "");
  await replaced.getByRole("button", { name: "Undo" }).click();
  await expect(largePhoto(page)).toHaveAttribute("src", first ?? "");

  await (await openPhotoMenu(page, "Remove photo")).click();
  await expect(page.getByRole("status").filter({ hasText: "Removed gloves.png" })).toBeVisible();
  await expect(addPhoto).toBeVisible();
});

test("a photo opens at full size and downloads from its menu", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const name = uniqueName("Gloves");
  const itemId = await addItem(page.request, name, ids.bin);
  await page.request.post(`/api/items/${itemId}/photos`, { multipart: { photo: gloves } });
  await openAtPhoneWidth(page, `/items/${itemId}`);
  const open = await openPhotoMenu(page, "Open full size");
  await expect(open).toHaveAttribute("href", /^\/api\/attachments\/[^?]+\/file$/);
  await expect(open).toHaveAttribute("target", "_blank");
  const download = page.getByRole("menuitem", { name: "Download photo" });
  const [saved] = await Promise.all([page.waitForEvent("download"), download.click()]);
  expect(await saved.failure()).toBeNull();
});

test("an item's other photos show large when tapped, and one becomes the main photo", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const itemId = await addItem(page.request, uniqueName("Gloves"), ids.bin);
  for (const photo of ["front.png", "back.png"]) {
    await page.request.post(`/api/items/${itemId}/photos`, {
      multipart: { photo: { ...gloves, name: photo } },
    });
  }
  await openAtPhoneWidth(page, `/items/${itemId}`);
  const front = page.getByRole("button", { name: "front.png" });
  const back = page.getByRole("button", { name: "back.png" });
  await expect(front).toHaveAttribute("aria-current", "true");
  await back.click();
  await expect(back).toHaveAttribute("aria-current", "true");
  await expect(front).not.toHaveAttribute("aria-current");
  const picked = await largePhoto(page).getAttribute("src");
  await (await openPhotoMenu(page, "Use as main photo")).click();
  await expect(page.getByRole("status")).toContainText("Changed the main photo");
  await page.reload();
  await expect(largePhoto(page)).toHaveAttribute("src", picked ?? "");
  await expect(back).toHaveAttribute("aria-current", "true");
});

test("a long list reads small photos, and only those near the screen", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  const count = 80;
  const name = uniqueName("Torch");
  // Named, so they leave Needs details to the tests that read it.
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
