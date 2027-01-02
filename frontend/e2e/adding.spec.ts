import { expect, test, type Locator, type Page } from "@playwright/test";
import { addPhotoItem, addItem, photoFile, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

/** Cables as in docs/acceptance.md: an HDMI cable, quantity 3, and a USB-C charger. */
async function cablesBin(page: Page) {
  const { names, ids } = await siteRoomBin(page.request);
  const hdmiCable = await addItem(page.request, "HDMI cable", ids.bin);
  await page.request.patch(`/api/items/${hdmiCable}`, { data: { quantity: 3 } });
  await addItem(page.request, "USB-C charger", ids.bin);
  return { names, ids, code: ids.bin };
}

function itemRows(page: Page): Locator {
  return page.locator("#content li");
}

async function paste(field: Locator, text: string) {
  await field.evaluate((input, pasted) => {
    const data = new DataTransfer();
    data.setData("text/plain", pasted);
    input.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true }));
  }, text);
}

test("an item added by name shows at once, the field is ready again, and Undo removes it", async ({
  page,
}) => {
  const { code, names } = await cablesBin(page);
  await openAtPhoneWidth(page, `/l/${code}`);
  const field = page.getByRole("textbox", { name: "Add an item" });
  await field.fill("Ethernet cable");
  await field.press("Enter");
  const row = itemRows(page).filter({ hasText: "Ethernet cable" });
  await expect(row).toBeVisible();
  await expect(field).toBeFocused();
  await expect(field).toHaveValue("");
  await expect(page.getByText(`Added Ethernet cable to ${names.bin}`)).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(row).toHaveCount(0);
  await page.reload();
  await expect(itemRows(page).filter({ hasText: "HDMI cable" })).toBeVisible();
  await expect(itemRows(page).filter({ hasText: "Ethernet cable" })).toHaveCount(0);
});

test("pasting three lines into the add field adds three items, and one Undo takes all three back", async ({
  page,
}) => {
  const { code, names } = await cablesBin(page);
  await openAtPhoneWidth(page, `/l/${code}`);
  await paste(
    page.getByRole("textbox", { name: "Add an item" }),
    "Patch cable\nCable ties\nVelcro",
  );
  await page.getByRole("button", { name: "Add 3 items" }).click();
  for (const name of ["Patch cable", "Cable ties", "Velcro"]) {
    await expect(itemRows(page).filter({ hasText: name })).toBeVisible();
  }
  await expect(page.getByText(`Added 3 items to ${names.bin}`)).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(itemRows(page).filter({ hasText: "Velcro" })).toHaveCount(0);
  await expect(itemRows(page).filter({ has: page.getByRole("link") })).toHaveCount(2);
});

test("a photo adds an Unnamed item that needs details until it is named", async ({ page }) => {
  const { code, names } = await cablesBin(page);
  await openAtPhoneWidth(page, `/l/${code}`);
  await page.getByLabel("Photo of an item").setInputFiles(photoFile);
  await expect(page.getByText(`Added a photo to ${names.bin}`)).toBeVisible();
  const unnamed = itemRows(page).filter({ hasText: "Unnamed" });
  await expect(unnamed.locator('img[src^="/api/attachments/"]')).toBeVisible();

  await page.goto("/views/needs-details");
  const waiting = itemRows(page).filter({ hasText: names.bin });
  await waiting.getByRole("link", { name: "Unnamed" }).click();
  await expect(page).toHaveTitle("Unnamed – Binsight");
  const name = uniqueName("Multimeter");
  await page.getByRole("button", { name: "Name: Add a name" }).click();
  await page.getByRole("textbox", { name: "Name" }).fill(name);
  await page.getByRole("textbox", { name: "Name" }).press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  await expect(page.getByRole("status").filter({ hasText: `Named ${name}` })).toBeVisible();

  await page.goto("/views/needs-details");
  await expect(
    page.getByText("No name", { exact: true }).or(page.getByText("Nothing needs details")).first(),
  ).toBeVisible();
  await expect(itemRows(page).filter({ hasText: names.bin })).toHaveCount(0);
});

test("a photo and a name make one item, whichever comes first", async ({ page }) => {
  const { code } = await cablesBin(page);
  await openAtPhoneWidth(page, `/l/${code}`);
  const camera = page.locator('#content input[type="file"]');
  const withPhoto = (name: string) =>
    itemRows(page).filter({ hasText: name }).locator('img[src^="/api/attachments/"]');

  await page.getByRole("textbox", { name: "Add an item" }).fill("Floor lamp");
  await camera.setInputFiles(photoFile);
  await expect(withPhoto("Floor lamp")).toBeVisible();

  await camera.setInputFiles(photoFile);
  const name = page.getByRole("textbox", { name: "Name this item" });
  await expect(name).toBeFocused();
  await name.fill("Multimeter");
  await name.press("Enter");
  await expect(withPhoto("Multimeter")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Add an item" })).toBeFocused();
  await expect(itemRows(page).filter({ hasText: "Unnamed" })).toHaveCount(0);
  await page.reload();
  await expect(itemRows(page).filter({ has: page.getByRole("link") })).toHaveCount(4);
});

test("an item is named under its photo, then given a home, and the next goes there in one tap", async ({
  page,
}) => {
  const { names, ids } = await cablesBin(page);
  const added = [await addPhotoItem(page.request), await addPhotoItem(page.request)];
  const given = [uniqueName("Multimeter"), uniqueName("Soldering iron")];
  await openAtPhoneWidth(page, "/views/needs-details");
  const tile = (id: string) =>
    itemRows(page).filter({ has: page.locator(`a[href="/items/${id}"]`) });
  const field = (id: string) => tile(id).getByRole("textbox", { name: "Name this item" });
  await field(added[0]).fill(given[0]);
  await field(added[0]).press("Enter");
  await expect(field(added[1])).toBeFocused();
  await page.keyboard.type(given[1]);
  await page.keyboard.press("Enter");

  const row = (name: string) => itemRows(page).filter({ hasText: name });
  await row(given[0]).getByRole("button", { name: "Move" }).click();
  const question = page.getByRole("dialog", { name: "Move to" });
  await question.getByRole("combobox", { name: "Search locations" }).fill(names.bin);
  await question.getByRole("option", { name: names.bin }).click();
  await expect(row(given[0])).toHaveCount(0);
  // Not the toast for the name, still leaving, whose Undo would take the name back instead.
  const moved = page.getByRole("status").filter({ hasText: `Moved to ${names.bin}` });
  await moved.getByRole("button", { name: "Undo" }).click();
  await expect(row(given[0])).toContainText("Added today");

  for (const name of given) {
    await row(name)
      .getByRole("button", { name: `Move to ${names.bin}` })
      .click();
    await expect(row(name)).toHaveCount(0);
  }
  await page.goto(`/locations/${ids.bin}`);
  for (const name of given) await expect(page.getByRole("link", { name })).toBeVisible();
});

test("typing a name already in the bin offers Add to existing, which raises its quantity", async ({
  page,
}) => {
  const { code } = await cablesBin(page);
  await openAtPhoneWidth(page, `/l/${code}`);
  await page.getByRole("textbox", { name: "Add an item" }).fill("HDMI cable");
  await expect(page.getByText("HDMI cable is already here")).toBeVisible();
  await page.getByRole("button", { name: "Add to existing" }).click();
  await expect(page.getByText("Added 1 more HDMI cable")).toBeVisible();
  const hdmiRows = itemRows(page).filter({ hasText: "HDMI cable" });
  await expect(hdmiRows).toHaveCount(1);
  await expect(hdmiRows.getByRole("button", { name: /^Quantity 4/ })).toBeVisible();
});

test("Add in the bottom bar adds with no location, or to a location picked in Add to", async ({
  page,
}) => {
  const { names } = await siteRoomBin(page.request);
  await openAtPhoneWidth(page, "/");
  const nav = page.getByRole("navigation", { name: "Main" });
  await nav.getByRole("button", { name: "Add" }).click();
  const sheet = page.getByRole("dialog");
  const looseName = uniqueName("Tape measure");
  await sheet.getByRole("textbox", { name: "Add an item" }).fill(looseName);
  await sheet.getByRole("textbox", { name: "Add an item" }).press("Enter");
  await expect(page.getByText(`Added ${looseName}`, { exact: true })).toBeVisible();
  await expect(nav.getByRole("link", { name: /^Views: \d+ needs? details$/ })).toBeVisible();

  await sheet.getByRole("button", { name: /^Add with no location/ }).click();
  await sheet.getByRole("button", { name: names.site, exact: true }).click();
  const binName = uniqueName("Level");
  await sheet.getByRole("textbox", { name: "Add an item" }).fill(binName);
  await sheet.getByRole("textbox", { name: "Add an item" }).press("Enter");
  await expect(page.getByText(`Added ${binName} to ${names.site}`)).toBeVisible();

  await page.goto("/views/needs-details");
  await expect(itemRows(page).filter({ hasText: looseName })).toBeVisible();
  await expect(itemRows(page).filter({ hasText: binName })).toHaveCount(0);
});

test("choosing where to add starts at the page's location, marked with its branch open", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  await page.getByRole("navigation", { name: "Main" }).getByRole("button", { name: "Add" }).click();
  const sheet = page.getByRole("dialog", { name: "Add" });
  await sheet.getByRole("button", { name: /change destination$/ }).click();
  const current = sheet.getByRole("button", { name: names.bin });
  await expect(current).toHaveAttribute("aria-current", "true");
  await expect(current).toBeInViewport();
  await sheet.getByRole("button", { name: names.room, exact: true }).click();
  await expect(
    sheet.getByRole("button", { name: `Add to ${ids.room}, change destination` }),
  ).toBeVisible();
});
