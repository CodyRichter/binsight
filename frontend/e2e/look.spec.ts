import { mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "@playwright/test";
import { addItem, addLocation, addPhotoItem } from "./homeData";

// Run by `npm run look`, not the suite: pictures of pages to look at, which assert nothing.
const paths = (process.env.LOOK ?? "").split(" ").filter(Boolean);
const width = Number(process.env.LOOK_WIDTH ?? 390);
const folder = join(tmpdir(), "binsight-look");

test("pictures of each page asked for, in light and dark", async ({ page }) => {
  test.skip(paths.length === 0, 'Name the pages: LOOK="/settings /items/{item}" npm run look');
  mkdirSync(folder, { recursive: true });
  const site = await addLocation(page.request, "Home", "site");
  const room = await addLocation(page.request, "Garage", "room", site);
  const bin = await addLocation(page.request, "Cables", "bin", room);
  const item = await addItem(page.request, "HDMI cable", bin);
  await addItem(page.request, "Label printer", bin);
  await addPhotoItem(page.request, bin);
  const placeholders: Record<string, string> = { site, room, bin, item };
  for (const path of paths) {
    const address = path.replace(/\{(\w+)\}/g, (_, name: string) => placeholders[name] ?? name);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(address);
      await page.waitForLoadState("networkidle");
      await page.evaluate(() => document.fonts.ready);
      // A full-page capture would draw the fixed bottom bar where the first screen ends.
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      await page.setViewportSize({ width, height: Math.min(height, 2400) });
      const name = address.replace(/\W+/g, "-").replace(/^-/, "");
      const file = join(folder, `${name}-${width}-${colorScheme}.png`);
      await page.screenshot({ path: file, animations: "disabled" });
      process.stdout.write(`${file}\n`);
    }
  }
});
