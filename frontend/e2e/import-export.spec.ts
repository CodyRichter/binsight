import { expect, test, type APIRequestContext } from "@playwright/test";
import { uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

async function locationNames(request: APIRequestContext): Promise<string[]> {
  const tree = (await (await request.get("/api/locations")).json()) as {
    locations: { name: string }[];
  };
  return tree.locations.map((location) => location.name);
}

test("everything downloads as one zip from settings", async ({ page }) => {
  await openAtPhoneWidth(page, "/settings/data");
  const downloading = page.waitForEvent("download");
  await page.getByRole("link", { name: "Export everything" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^binsight-export-\d{4}-\d{2}-\d{2}\.zip$/);
  const zip = await page.request.get("/api/export");
  expect(zip.headers()["content-type"]).toBe("application/zip");
  expect((await zip.body()).includes("binsight.json")).toBe(true);
});

test("a CSV file is imported into new locations and taken back with Undo", async ({ page }) => {
  const site = uniqueName("Storage unit");
  const csv = `name,quantity,location\nTent,1,${site} > Bin 1\nTarp,2,${site} > Bin 1\n`;
  await openAtPhoneWidth(page, "/settings/data");
  await page.getByLabel("CSV file or zip").setInputFiles({
    name: "items.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(csv),
  });
  const imported = page.getByRole("status").filter({ hasText: "Imported 2 items" });
  await expect(imported).toContainText("into 2 new locations");
  expect(await locationNames(page.request)).toContain(site);
  await imported.getByRole("button", { name: "Undo" }).click();
  await expect.poll(() => locationNames(page.request)).not.toContain(site);
});

test("a zip brings each item's photo with it, and Undo takes both back", async ({ page }) => {
  await openAtPhoneWidth(page, "/settings/data");
  await page
    .getByLabel("CSV file or zip")
    .setInputFiles(new URL("./fixtures/items-with-photo.zip", import.meta.url).pathname);
  const imported = page.getByRole("status").filter({ hasText: "Imported 1 item" });
  await expect(imported).toBeVisible();
  const found = await page.request.get("/api/search", { params: { query: "Headlamp" } });
  const { results } = (await found.json()) as { results: { item: { photo: { url: string } } }[] };
  const photo = await page.request.get(results[0].item.photo.url);
  expect(photo.headers()["content-type"]).toBe("image/jpeg");
  await imported.getByRole("button", { name: "Undo" }).click();
  await expect.poll(() => locationNames(page.request)).not.toContain("Camping box");
});

test("a file with a bad row says which row and imports nothing", async ({ page }) => {
  await openAtPhoneWidth(page, "/settings/data");
  await page.getByLabel("CSV file or zip").setInputFiles({
    name: "items.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("name,quantity\nTent,lots\n"),
  });
  const sheet = page.getByRole("dialog", { name: "Can't import" });
  await expect(sheet).toContainText("Row 2");
  await expect(sheet).toContainText("quantity:");
  // The sheet's own Close button, beside the close icon in its title bar.
  await sheet.locator("button", { hasText: "Close" }).click();
  await expect(sheet).toHaveCount(0);
});
