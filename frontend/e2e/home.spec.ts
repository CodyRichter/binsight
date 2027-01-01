import { expect, test, type Page } from "@playwright/test";
import { addItem, addPhotoItem, siteRoomBin, uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

/** Answers the question asked, already open; the one before it may still be fading out. */
async function answerWith(page: Page, asked: "Add location" | "Add site", name: string) {
  const question = page.getByRole("dialog", { name: asked });
  await question.getByRole("textbox", { name: /^New / }).fill(name);
  await question.getByRole("button", { name: asked }).click();
}

function pane(page: Page) {
  return page.getByRole("complementary", { name: "Locations" });
}

function treeRow(page: Page, name: string) {
  return pane(page)
    .locator("[data-tree]")
    .filter({ has: page.getByRole("link", { name }) });
}

async function openOnAComputer(page: Page, path: string) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
}

test("a site is added on the home page, a room beside its name, and a bin from the room", async ({
  page,
}) => {
  const [site, room, bin] = [uniqueName("Home"), uniqueName("Garage"), uniqueName("Cables")];
  await openAtPhoneWidth(page, "/");
  await page.getByRole("button", { name: "Add site" }).click();
  await answerWith(page, "Add site", site);
  const place = page.locator("#content section").filter({
    has: page.getByRole("heading", { name: site }),
  });
  await place.getByRole("button", { name: "Add location" }).click();
  await answerWith(page, "Add location", room);
  await place.getByRole("link", { name: room }).click();
  await expect(page.getByRole("heading", { level: 1, name: room })).toBeVisible();
  await page.locator("#content").getByRole("button", { name: "Add location" }).click();
  await answerWith(page, "Add location", bin);
  await expect(page.getByRole("link", { name: bin })).toBeVisible();

  await page.goto("/");
  await place.getByRole("region", { name: room }).getByRole("link", { name: bin }).click();
  await expect(page.getByRole("heading", { level: 1, name: bin })).toBeVisible();
});

test("a double tap on a suggested room adds that room alone", async ({ page }) => {
  const added: unknown[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().endsWith("/api/locations"))
      added.push(request.postDataJSON());
  });
  const tree = await page.request.get("/api/locations");
  const { locations } = (await tree.json()) as { locations: { id: string; name: string }[] };
  const home = locations.find((location) => location.name === "Home");
  await openAtPhoneWidth(page, `/locations/${home?.id}`);
  await page.locator("#content").getByRole("button", { name: "Add location" }).click();
  const question = page.getByRole("dialog", { name: "Add location" });
  await question.getByRole("listitem").first().getByRole("button").dblclick();
  await expect(question).toBeHidden();
  const undone = page.waitForResponse((answer) => answer.url().endsWith("/undo"));
  await page.getByRole("button", { name: "Undo" }).first().click();
  await undone;
  expect(added).toHaveLength(1);
});

test("a shelf added to a room is a shelf, and Undo takes it away", async ({ page }) => {
  const { ids } = await siteRoomBin(page.request);
  await openAtPhoneWidth(page, `/locations/${ids.room}`);
  await page.locator("#content").getByRole("button", { name: "Add location" }).click();
  const question = page.getByRole("dialog", { name: "Add location" });
  await question.getByRole("textbox", { name: /^New / }).fill("Shelf 2");
  await expect(question.getByRole("radio", { name: "Shelf" })).toBeChecked();
  await question.getByRole("button", { name: "Add location" }).click();
  await page.getByRole("link", { name: "Shelf 2" }).click();
  await expect(page.getByText("This shelf is empty")).toBeVisible();
  const undone = page.waitForResponse((answer) => answer.url().endsWith("/undo"));
  await page.getByRole("button", { name: "Undo" }).click();
  await undone;
  await page.goto(`/locations/${ids.room}`);
  await expect(page.getByRole("tab", { name: "Inside 1" })).toBeVisible();
});

test("a room shows what stands in it by photo, and what lies loose behind one tile", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await addPhotoItem(page.request, ids.bin);
  await addItem(page.request, "Ladder", ids.room);
  await openAtPhoneWidth(page, "/");
  const room = page.getByRole("region", { name: names.room });
  const bin = room.getByRole("listitem").filter({ hasText: names.bin });
  await expect(bin).toContainText("1 item");
  // A photo is read, and shows, only as it nears the screen.
  await bin.scrollIntoViewIfNeeded();
  await expect(bin.locator('img[src^="/api/attachments/"]')).toBeVisible();
  await room.getByRole("link", { name: "In the room" }).click();
  await expect(page).toHaveURL(new RegExp(`/locations/${ids.room}$`));
  await expect(page.getByRole("link", { name: "Ladder" })).toBeVisible();
});

test("a tree row's chevron folds it, and the rest of the row, its indent included, opens it", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  await openOnAComputer(page, "/");
  await page.getByRole("button", { name: `Expand ${names.room}` }).click();
  await expect(page).toHaveURL("/");
  await treeRow(page, names.bin).click({ position: { x: 4, y: 20 } });
  await expect(page).toHaveURL(new RegExp(`/locations/${ids.bin}$`));
  await treeRow(page, names.room).click({ position: { x: 4, y: 20 } });
  await expect(page).toHaveURL(new RegExp(`/locations/${ids.room}$`));
  const count = await treeRow(page, names.site).getByText("0", { exact: true }).boundingBox();
  if (!count) throw new Error("The site's count is not on screen");
  await page.mouse.click(count.x + count.width / 2, count.y + count.height / 2);
  await expect(page).toHaveURL(new RegExp(`/locations/${ids.site}$`));
});

test("an open location lists the items kept in it, and an item row opens the item", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  const item = { name: uniqueName("Drill"), id: "" };
  item.id = await addItem(page.request, item.name, ids.bin);
  await openOnAComputer(page, "/");
  await pane(page)
    .getByRole("button", { name: `Expand ${names.room}` })
    .click();
  await expect(pane(page).getByRole("link", { name: item.name })).toBeHidden();
  await pane(page)
    .getByRole("button", { name: `Expand ${names.bin}` })
    .click();
  await pane(page).getByRole("link", { name: item.name }).click();
  await expect(page).toHaveURL(new RegExp(`/items/${item.id}$`));
});

test("branches opened on the home page are still open after visiting a location", async ({
  page,
}) => {
  const { names } = await siteRoomBin(page.request);
  await openOnAComputer(page, "/");
  await pane(page)
    .getByRole("button", { name: `Expand ${names.room}` })
    .click();
  await pane(page).getByRole("link", { name: names.site }).click();
  await expect(page.getByRole("heading", { level: 1, name: names.site })).toBeVisible();
  await expect(pane(page).getByRole("link", { name: names.bin })).toBeVisible();
  await page.goBack();
  await expect(pane(page).getByRole("link", { name: names.bin })).toBeVisible();
});

test("an item added in a bin shows at once and raises the counts", async ({ page }) => {
  const { names, ids } = await siteRoomBin(page.request);
  await openOnAComputer(page, `/locations/${ids.bin}`);
  await expect(page.getByText(`This bin is empty`)).toBeVisible();
  const field = page.getByRole("textbox", { name: "Add an item" });
  await field.fill("HDMI cable");
  await field.press("Enter");
  await expect(page.locator("#content").getByRole("link", { name: "HDMI cable" })).toBeVisible();
  await expect(field).toBeFocused();
  await expect(page.getByRole("region", { name: "Inside" })).toContainText("1 item");
  await expect(treeRow(page, names.site)).toHaveText(`${names.site}1`);
  await expect(treeRow(page, names.room)).toHaveText(`${names.room}1`);
});

test("an item's page says where it lives, and a burst of taps is one history entry", async ({
  page,
}) => {
  const { names, ids } = await siteRoomBin(page.request);
  const itemId = await addItem(page.request, "HDMI cable", ids.bin);
  await openAtPhoneWidth(page, `/items/${itemId}`);
  await expect(page.getByRole("region", { name: "Lives in" })).toContainText(
    `${names.room}${names.bin}`,
  );
  await expect(page.getByRole("region", { name: "Lives in" })).not.toContainText(names.site);
  const more = page.getByRole("button", { name: "One more" });
  await more.click();
  await more.click();
  await expect(page.getByRole("button", { name: "Quantity 3, type a number" })).toBeVisible();

  const history = page.getByRole("region", { name: "History" }).locator("li");
  await expect(history.first()).toContainText("Quantity changed from 1 to 3");
  await expect(history).toHaveCount(2);
  await expect(history.last()).toContainText("Added");
});

test("an unknown location's address says so inside the frame", async ({ page }) => {
  await openAtPhoneWidth(page, "/locations/made-up");
  await expect(
    page.getByRole("heading", { level: 1, name: "Nothing at this address" }),
  ).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main" })).toBeVisible();
});
