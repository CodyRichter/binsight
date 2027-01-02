import { expect, test, type APIRequestContext } from "@playwright/test";
import { addLocation, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

async function imported(request: APIRequestContext, site: string, csv: string): Promise<string> {
  const response = await request.post("/api/import", {
    multipart: { file: { name: "items.csv", mimeType: "text/csv", buffer: Buffer.from(csv) } },
  });
  expect(response.ok()).toBe(true);
  const tree = (await (await request.get("/api/locations")).json()) as {
    locations: { id: string; name: string }[];
  };
  const found = tree.locations.find((location) => location.name === site);
  if (!found) throw new Error(`The import made no site named ${site}`);
  return found.id;
}

test("the insurance list opens from settings with each item's details and the total", async ({
  page,
}) => {
  const site = uniqueName("Loft");
  const csv = `name,quantity,price,location,serial_number\nCamera,2,450.00,${site} > Bin 1,SN-77\n`;
  await imported(page.request, site, csv);
  await openAtPhoneWidth(page, "/settings/data");
  await page.getByRole("link", { name: "Open insurance list" }).click();
  await expect(page).toHaveURL(/\/insurance$/);
  const camera = page.getByRole("listitem").filter({ hasText: "Camera" });
  await expect(camera).toContainText("SN-77");
  await expect(camera).toContainText("450.00");
  await expect(camera).toContainText(`${site} > Bin 1`);
  await expect(page.getByRole("button", { name: "Print" })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toHaveCount(0);
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page).toHaveURL(/\/settings\/data$/);
});

test("a location's contents sheet lists its items grouped by the bin they are in", async ({
  page,
}) => {
  const site = uniqueName("Cellar");
  const csv = `name,quantity,location\nJam,6,${site} > Shelf A\nCider,2,${site}\n`;
  const siteId = await imported(page.request, site, csv);
  await openAtPhoneWidth(page, `/locations/${siteId}`);
  await page.getByRole("button", { name: "More", exact: true }).click();
  await page.getByRole("menuitem", { name: "Contents sheet" }).click();
  await expect(page).toHaveURL(new RegExp(`/locations/${siteId}/sheet$`));
  await expect(page.getByRole("heading", { level: 1, name: site })).toBeVisible();
  const shelf = page.locator("section").filter({ hasText: "Shelf A" });
  await expect(shelf).toContainText("6 ×");
  await expect(shelf).toContainText("Jam");
  await expect(page.locator("section").first()).toContainText("Cider");
});

for (const format of ["Letter", "A4"]) {
  test(`a room's label sheet prints its twelve bins on two sheets of ${format}`, async ({
    page,
  }) => {
    const { ids } = await siteRoomBin(page.request);
    for (let bin = 2; bin <= 12; bin++) {
      await addLocation(page.request, `Bin ${bin}`, "bin", ids.room);
    }
    await openAtPhoneWidth(page, `/locations/${ids.room}`);
    await page.getByRole("button", { name: "More", exact: true }).click();
    await page.getByRole("menuitem", { name: "Label sheet" }).click();
    await expect(page.getByText("12 labels")).toBeVisible();
    await expect(page.getByText("2 sheets")).toBeVisible();
    await page.waitForLoadState("networkidle");
    const pdf = (await page.pdf({ format })).toString("latin1");
    expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(2);
  });
}
