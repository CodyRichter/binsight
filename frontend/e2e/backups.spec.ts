import { expect, test } from "@playwright/test";
import { openAtPhoneWidth } from "./owner";

test("back up now takes a backup, which Settings then shows as today's", async ({ page }) => {
  await openAtPhoneWidth(page, "/settings/backups");
  // Starting the app took the first backup.
  await expect(page.getByRole("button", { pressed: true })).toBeVisible();
  const taken = page.waitForResponse(
    (response) => response.url().endsWith("/api/backups") && response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Back up now" }).click();
  const answer = await taken;
  expect(answer.status()).toBe(201);
  const { taken_at } = (await answer.json()) as { taken_at: string };
  const time = await page.evaluate(
    (at) => new Date(at).toLocaleTimeString(undefined, { timeStyle: "short" }),
    taken_at,
  );
  await expect(page.getByText(`Backed up today, ${time}`)).toBeVisible();
});
