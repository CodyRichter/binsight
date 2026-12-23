import { expect, test } from "@playwright/test";
import { openAtPhoneWidth } from "./owner";

test("back up now takes a backup, which settings then shows as today's", async ({ page }) => {
  await openAtPhoneWidth(page, "/settings");
  const section = page.getByRole("region", { name: "Backups" });
  // Starting the app took the first backup.
  await expect(section.getByRole("button", { pressed: true })).toBeVisible();
  const taken = page.waitForResponse(
    (response) => response.url().endsWith("/api/backups") && response.request().method() === "POST",
  );
  await section.getByRole("button", { name: "Back up now" }).click();
  const answer = await taken;
  expect(answer.status()).toBe(201);
  const { taken_at } = (await answer.json()) as { taken_at: string };
  const time = await page.evaluate(
    (at) => new Date(at).toLocaleTimeString(undefined, { timeStyle: "short" }),
    taken_at,
  );
  await expect(section.getByText(`Backed up today, ${time}`)).toBeVisible();
});
