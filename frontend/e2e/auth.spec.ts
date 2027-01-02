import {
  devices,
  expect,
  test,
  type APIRequest,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { addItem, photoFile, siteRoomBin } from "./homeData";
import { openAtPhoneWidth, ownerPassword, ownerUsername, signedInState, signIn } from "./owner";

const accountPassword = "household horse";

/** Makes an account through the admin's session, a different username each run. */
async function addAccount(
  { request, baseURL }: { request: APIRequest; baseURL?: string },
  admin: APIRequestContext,
  role: "viewer" | "editor",
) {
  const username = `${role}-${Date.now()}`;
  const made = await admin.post("/api/auth/accounts", { data: { username, role } });
  expect(made.ok()).toBe(true);
  const { password_link } = (await made.json()) as { password_link: { address: string } };
  const secret = new URL(password_link.address).hash.slice(1);
  // Its own context, since using a link signs in whoever uses it.
  const owner = await request.newContext({ baseURL });
  const data = { secret, password: accountPassword };
  expect((await owner.post("/api/auth/password-link/use", { data })).ok()).toBe(true);
  await owner.dispose();
  return username;
}

/** Adds an Edit account in Settings and gives its invite link. */
async function inviteEditor(admin: Page, username: string): Promise<string> {
  await admin.getByRole("button", { name: "Add account" }).click();
  const sheet = admin.getByRole("dialog", { name: "Add account" });
  await expect(sheet.getByLabel("Username")).toBeFocused();
  await sheet.getByLabel("Username").fill(username);
  await sheet.getByText("Edit", { exact: true }).click();
  await sheet.getByRole("button", { name: "Add account" }).click();
  const link = await sheet.getByLabel(`Invite link for ${username}`).inputValue();
  await sheet.getByRole("button", { name: "Done" }).click();
  return link;
}

/** Opens a password link and chooses a password with it. */
async function choosePassword(page: Page, address: string, username: string, password: string) {
  await openAtPhoneWidth(page, address);
  await expect(page.getByLabel("Username")).toHaveValue(username);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Set password" }).click();
  await expect(page).toHaveURL("/");
}

test("settings need an account: signing in returns there, and signing out gates it again", async ({
  page,
  context,
}) => {
  await openAtPhoneWidth(page, "/settings");
  await expect(page).toHaveURL("/login?next=%2Fsettings");

  await signIn(page, ownerUsername, "not the password");
  await expect(page.getByText("That username or password is wrong. Try again.")).toBeVisible();
  await expect(page).toHaveURL(/\/login/);

  await signIn(page, ownerUsername, ownerPassword);
  await expect(page).toHaveURL("/settings");
  const cookies = await context.cookies();
  expect(cookies.find((cookie) => cookie.name === "binsight_session")?.httpOnly).toBe(true);

  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();

  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await expect(page).toHaveURL("/login?next=%2Fsettings");
  await page.goto("/settings");
  await expect(page).toHaveURL("/login?next=%2Fsettings");
});

test("a scanned label asks for a sign-in, then opens its bin", async ({
  page,
  playwright,
  baseURL,
}) => {
  const admin = await playwright.request.newContext({ baseURL, storageState: signedInState });
  const { names, ids } = await siteRoomBin(admin);
  await admin.dispose();

  await openAtPhoneWidth(page, `/l/${ids.bin}`);
  await expect(page).toHaveURL(`/login?next=%2Flocations%2F${ids.bin}`);
  await expect(page.getByText(names.bin)).toHaveCount(0);
  await signIn(page, ownerUsername, ownerPassword);
  await expect(page).toHaveURL(`/locations/${ids.bin}`);
  await expect(page.getByRole("heading", { level: 1, name: names.bin })).toBeVisible();
});

test("a View account reads the home without private details or anything to change", async ({
  page,
  playwright,
  baseURL,
}) => {
  const admin = await playwright.request.newContext({ baseURL, storageState: signedInState });
  const { ids } = await siteRoomBin(admin);
  const cable = await addItem(admin, "HDMI cable", ids.bin);
  const details = { quantity: 3, brand: "Anker", serial_number: "SN-42", price_cents: 1250 };
  await admin.patch(`/api/items/${cable}`, { data: details });
  const viewer = await addAccount({ request: playwright.request, baseURL }, admin, "viewer");
  await admin.dispose();

  await openAtPhoneWidth(page, `/locations/${ids.bin}`);
  await signIn(page, viewer, accountPassword);
  await expect(page.getByText("×3")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Add an item" })).toHaveCount(0);
  await page.getByRole("link", { name: "HDMI cable" }).click();
  await expect(page.getByText("Anker")).toBeVisible();
  await expect(page.getByText("SN-42")).toHaveCount(0);
  await expect(page.getByText("Price", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "History" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Move" })).toHaveCount(0);
  await page.goto("/insurance");
  await expect(page.getByText("Your account can't do that.")).toBeVisible();
});

test("a View account's settings are its own account", async ({ page, playwright, baseURL }) => {
  const admin = await playwright.request.newContext({ baseURL, storageState: signedInState });
  const viewer = await addAccount({ request: playwright.request, baseURL }, admin, "viewer");
  await admin.dispose();
  await openAtPhoneWidth(page, "/settings");
  await signIn(page, viewer, accountPassword);
  await expect(page.getByText(viewer, { exact: true })).toBeVisible();
  await expect(page.getByText("View", { exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign out", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Data" })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Settings" })).toHaveCount(0);
  await page.goto("/settings/people");
  await expect(page).toHaveURL("/settings");
  await expect(page.getByText(viewer, { exact: true })).toBeVisible();
});

test("an invited person sets a password with the link, adds to a bin and is named in history", async ({
  page,
  browser,
  playwright,
  baseURL,
}) => {
  const api = await playwright.request.newContext({ baseURL, storageState: signedInState });
  const { ids } = await siteRoomBin(api);
  await api.dispose();
  const editor = `editor-${Date.now()}`;

  const adminContext = await browser.newContext({ storageState: signedInState });
  const admin = await adminContext.newPage();
  await openAtPhoneWidth(admin, "/settings/people");
  const link = await inviteEditor(admin, editor);
  const row = admin.getByRole("listitem").filter({ hasText: editor });
  await expect(row).toContainText("EditInvited");

  await choosePassword(page, link, editor, accountPassword);
  await admin.reload();
  await expect(row).toContainText("Edit");
  await expect(row).not.toContainText("Invited");
  await page.goto(link);
  await expect(page.getByText("This link no longer works")).toBeVisible();

  await page.goto(`/locations/${ids.bin}`);
  await page.getByRole("textbox", { name: "Add an item" }).fill("Drill");
  const created = page.waitForResponse(
    (answer) => answer.request().method() === "POST" && answer.url().endsWith("/api/items"),
  );
  await page.getByRole("textbox", { name: "Add an item" }).press("Enter");
  await created;
  const drillLink = page.getByRole("link", { name: "Drill" });
  await expect(drillLink).toHaveAttribute("href", /^\/items\/(?!adding-)/);
  await drillLink.click();
  await expect(page.getByText(/· You$/)).toBeVisible();
  const drill = page.url();

  await admin.goto(drill);
  await expect(admin.getByText(new RegExp(`· ${editor}$`))).toBeVisible();
  await adminContext.close();
});

/** Settings as the admin, with a new View account in it. */
async function settingsWithViewer(page: Page, request: APIRequest, baseURL?: string) {
  const admin = await request.newContext({ baseURL, storageState: signedInState });
  const username = await addAccount({ request, baseURL }, admin, "viewer");
  await page.context().addCookies((await admin.storageState()).cookies);
  await admin.dispose();
  await openAtPhoneWidth(page, "/settings/people");
  return {
    username,
    row: page.getByRole("listitem").filter({ hasText: username }),
    sheet: page.getByRole("dialog", { name: username, exact: true }),
  };
}

test("an invited person picks a name and a photo, which Settings and history then show", async ({
  page,
  playwright,
  baseURL,
}) => {
  const admin = await playwright.request.newContext({ baseURL, storageState: signedInState });
  const username = `robin-${Date.now()}`;
  const made = await admin.post("/api/auth/accounts", { data: { username, role: "editor" } });
  const invited = (await made.json()) as { password_link: { address: string } };
  await admin.dispose();

  await openAtPhoneWidth(page, invited.password_link.address);
  await page.getByLabel("Display name").fill("Robin Lee");
  await page.getByLabel("Photo", { exact: true }).setInputFiles(photoFile);
  await expect(page.getByRole("button", { name: "Replace photo" })).toBeVisible();
  await page.getByLabel("Password", { exact: true }).fill(accountPassword);
  const stored = page.waitForResponse((answer) => answer.url().endsWith("/api/auth/account/photo"));
  await page.getByRole("button", { name: "Set password" }).click();
  expect((await stored).ok()).toBe(true);

  const { ids } = await siteRoomBin(page.request);
  const itemId = await addItem(page.request, "Drill", ids.bin);
  await page.goto(`/items/${itemId}`);
  const added = page.getByRole("region", { name: "History" }).getByRole("listitem");
  await expect(added).toContainText("Added");
  await expect(added.locator('img[src^="/api/auth/photos/"]')).toBeVisible();

  await page.goto("/settings");
  const you = page.locator("#content");
  await expect(you.getByText("Robin Lee", { exact: true })).toBeVisible();
  await expect(you.getByText(username, { exact: true })).toBeVisible();
  await expect(you.locator('img[src^="/api/auth/photos/"]')).toBeVisible();
  await you.getByRole("button", { name: "Change photo" }).click();
  await page.getByRole("button", { name: "Remove photo" }).click();
  await expect(you.getByRole("button", { name: "Add photo" })).toBeVisible();
  await you.getByRole("button", { name: "Display name" }).click();
  const sheet = page.getByRole("dialog", { name: "Display name" });
  await sheet.getByLabel("Display name").fill("Robin");
  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(you.getByText("Robin", { exact: true })).toBeVisible();
});

test("a lost phone is signed out from another device", async ({
  page,
  browser,
  playwright,
  baseURL,
}) => {
  const admin = await playwright.request.newContext({ baseURL, storageState: signedInState });
  const username = await addAccount({ request: playwright.request, baseURL }, admin, "viewer");
  await admin.dispose();
  const theirs = await browser.newContext(devices["iPhone 15"]);
  const phone = await theirs.newPage();
  for (const signingIn of [phone, page]) {
    await openAtPhoneWidth(signingIn, "/login");
    await signIn(signingIn, username, accountPassword);
    await expect(signingIn).toHaveURL("/");
  }
  await page.goto("/settings");
  await expect(page.getByText("This device")).toHaveCount(1);
  await page.getByRole("button", { name: "Sign out Safari on iPhone" }).click();
  await expect(page.getByText("Safari on iPhone")).toHaveCount(0);
  await phone.goto("/settings");
  await expect(phone).toHaveURL("/login?next=%2Fsettings");
  await theirs.close();
});

test("an admin changes someone's role at once, and resets their password with a link", async ({
  page,
  browser,
  playwright,
  baseURL,
}) => {
  const { username, row, sheet } = await settingsWithViewer(page, playwright.request, baseURL);
  await row.getByRole("button").click();
  await sheet.getByText("Edit", { exact: true }).click();
  await expect(row).toContainText("Edit");
  await sheet.getByRole("button", { name: "Reset password" }).click();
  const link = await sheet.getByLabel("Password link").inputValue();
  await sheet.getByRole("button", { name: "Done" }).click();
  await expect(sheet).toHaveCount(0);

  const theirs = await browser.newContext();
  await choosePassword(await theirs.newPage(), link, username, "another long horse");
  await theirs.close();
});

test("a disabled account can't sign in until it is enabled, and deleting one asks first", async ({
  page,
  browser,
  playwright,
  baseURL,
}) => {
  const { username, row, sheet } = await settingsWithViewer(page, playwright.request, baseURL);
  await row.getByRole("button").click();
  await sheet.getByRole("button", { name: "Disable" }).click();
  await expect(sheet.getByRole("button", { name: "Enable" })).toBeVisible();
  await expect(row).toContainText("Disabled");

  const theirs = await browser.newContext();
  const phone = await theirs.newPage();
  await openAtPhoneWidth(phone, "/login");
  await signIn(phone, username, accountPassword);
  await expect(phone.getByText("This account is disabled. Ask an admin.")).toBeVisible();
  await sheet.getByRole("button", { name: "Enable" }).click();
  await expect(sheet.getByRole("button", { name: "Disable" })).toBeVisible();
  await signIn(phone, username, accountPassword);
  await expect(phone).toHaveURL("/");
  await theirs.close();

  await sheet.getByRole("button", { name: "Delete account" }).click();
  const question = page.getByRole("dialog", { name: `Delete ${username}'s account?` });
  await expect(sheet).toHaveCount(0);
  await expect(question.getByRole("button", { name: "Keep it" })).toBeFocused();
  await question.getByRole("button", { name: "Delete" }).click();
  await expect(row).toHaveCount(0);
});
