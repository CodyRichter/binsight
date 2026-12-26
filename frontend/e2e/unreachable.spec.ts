import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { siteRoomBin } from "./homeData";

test("with no connection, a label never opened before says so, then opens by itself", async ({
  page,
  context,
}) => {
  const { ids } = await siteRoomBin(page.request);
  await page.goto("/");
  await page.waitForFunction(() => navigator.serviceWorker.controller);

  await context.setOffline(true);
  await page.goto(`/l/${ids.bin}`);
  await expect(page.getByRole("heading", { name: "Can't reach Binsight" })).toBeVisible();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("heading", { name: "Can't reach Binsight" })).toBeVisible();

  await context.setOffline(false);
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible({ timeout: 10_000 });
  await expect(page).toHaveURL(new RegExp(ids.bin));
});
