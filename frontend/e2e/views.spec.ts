import { expect, test } from "@playwright/test";
import { addItem, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

test("an item that is out is in Out with who has it, and a sold one in the Archive", async ({
  page,
}) => {
  const { ids } = await siteRoomBin(page.request);
  const taken = uniqueName("Ladder");
  const sold = uniqueName("Bike");
  const person = uniqueName("Sam");
  const takenId = await addItem(page.request, taken, ids.bin);
  const soldId = await addItem(page.request, sold, ids.bin);
  const setStatus = (data: object) => page.request.post("/api/items/bulk/status", { data });
  await setStatus({ item_ids: [takenId], status: "out", out_with: person });
  await setStatus({ item_ids: [soldId], status: "sold" });
  await openAtPhoneWidth(page, "/views");
  await page.getByRole("main").getByRole("link", { name: "Out", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Out" })).toBeVisible();
  const row = page.getByRole("listitem").filter({ has: page.getByRole("link", { name: taken }) });
  await expect(row).toContainText(`Out with ${person}`);
  await page.goto("/views/archive");
  await expect(page.getByRole("link", { name: sold })).toBeVisible();
  await expect(page.getByRole("link", { name: taken })).toHaveCount(0);
});
