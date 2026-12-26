import { expect, test } from "@playwright/test";
import { openAtPhoneWidth as open } from "./owner";

test("an unknown address renders inside the frame", async ({ page }) => {
  await open(page, "/anything");
  await expect(
    page.getByRole("heading", { level: 1, name: "Nothing at this address" }),
  ).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
  await expect(page.getByText("Can't reach Binsight")).toHaveCount(0);
});

test("an unreachable backend covers the whole page at any width, and Try again recovers", async ({
  page,
}) => {
  await page.route("/api/**", (route) => route.abort());
  await open(page, "/anything");
  const screenful = page.getByRole("dialog", { name: "Can't reach Binsight" });
  await expect(screenful).toBeVisible();
  for (const size of [
    { width: 390, height: 900 },
    { width: 1440, height: 900 },
  ]) {
    await page.setViewportSize(size);
    await expect.poll(() => screenful.boundingBox()).toEqual({ x: 0, y: 0, ...size });
  }
  await page.keyboard.press("Escape");
  await expect(screenful).toBeVisible();

  await page.unroute("/api/**");
  await page.getByRole("button", { name: "Try again" }).click();

  await expect(
    page.getByRole("heading", { level: 1, name: "Nothing at this address" }),
  ).toBeVisible();
});

test("the bin mark's body stands out from the ground in light and dark", async ({ page }) => {
  await page.goto("/");
  const body = page
    .getByRole("navigation", { name: "Main" })
    .locator("svg[viewBox='0 0 32 32'] path");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(body.first()).toHaveCSS("fill", "rgb(20, 23, 26)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(body.first()).toHaveCSS("fill", "rgb(107, 117, 126)");
});
