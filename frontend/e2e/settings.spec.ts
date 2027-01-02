import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { uniqueName } from "./homeData";
import { openAtPhoneWidth } from "./owner";

function listTools(request: APIRequestContext, secret: string) {
  return request.post("/mcp", {
    data: { jsonrpc: "2.0", id: 1, method: "tools/list", params: {} },
    headers: {
      Authorization: `Bearer ${secret}`,
      Accept: "application/json, text/event-stream",
    },
  });
}

function agentRow(page: Page, name: string) {
  return page.getByRole("listitem").filter({ hasText: name });
}

async function addAgent(page: Page, name: string): Promise<string> {
  await page.getByRole("button", { name: "Add your agent" }).click();
  const sheet = page.getByRole("dialog", { name: "Add agent" });
  await sheet.getByLabel("Name").fill(name);
  await sheet.getByRole("button", { name: "Add agent" }).click();
  const connecting = page.getByRole("dialog", { name: `Connect ${name}` });
  const command = await connecting.getByText(/^claude mcp add/).textContent();
  const secret = /Bearer ([^"]+)"/.exec(command ?? "")?.[1];
  expect(command).toContain("/mcp ");
  expect(secret).toBeTruthy();
  return secret ?? "";
}

test("an agent reaches Binsight until it is revoked", async ({ page }) => {
  const name = uniqueName("Claude Code");
  await openAtPhoneWidth(page, "/settings/agents");
  const secret = await addAgent(page, name);
  const connection = page.getByRole("dialog", { name: `Connect ${name}` }).getByRole("status");
  await expect(connection).toHaveText("Not connected yet");
  expect((await listTools(page.request, secret)).status()).toBe(200);
  await expect(connection).toHaveText("Connected");

  await page.getByRole("button", { name: "Done" }).click();
  await expect(agentRow(page, name)).toContainText("Used today");
  await page.reload();
  await expect(page.getByText(secret)).toHaveCount(0);

  await agentRow(page, name).getByRole("button", { name }).click();
  await page.getByRole("dialog", { name }).getByRole("button", { name: "Revoke" }).click();
  const asking = page.getByRole("dialog", { name: `Revoke ${name}?` });
  await asking.getByRole("button", { name: "Revoke" }).click();
  await expect(agentRow(page, name)).toHaveCount(0);
  expect((await listTools(page.request, secret)).status()).toBe(401);
});

test("an agent with no name keeps the sheet open with the field's error", async ({ page }) => {
  await openAtPhoneWidth(page, "/settings/agents");
  await page.getByRole("button", { name: "Add your agent" }).click();
  const sheet = page.getByRole("dialog", { name: "Add agent" });
  await sheet.locator("label", { hasText: "Other agent" }).click();
  await sheet.getByRole("button", { name: "Add agent" }).click();
  await expect(sheet.getByLabel("Name")).toHaveAccessibleDescription(/\S/);
  await expect(sheet.getByLabel("Name")).toBeVisible();
});

test("the chips go from one part of Settings to the next, each scrolled into view", async ({
  page,
}) => {
  await openAtPhoneWidth(page, "/settings");
  const chips = page.getByRole("navigation", { name: "Settings" });
  for (const name of ["People", "AI Agents", "Backups", "Label printer", "Data"]) {
    await chips.getByRole("link", { name }).click();
    await expect(chips.locator("[aria-current]")).toContainText(name);
    await expect(chips.locator("[aria-current]")).toBeInViewport({ ratio: 1 });
  }
  await expect(page).toHaveURL("/settings/data");
});

test("a label printer's address is not saved until labelqueue answers there", async ({ page }) => {
  await openAtPhoneWidth(page, "/settings/label-printer");
  await expect(page.getByText("Not set up")).toBeVisible();
  await page.getByRole("button", { name: "Set up" }).click();
  const address = page.getByRole("textbox", { name: "labelqueue address" });
  await expect(address).toBeFocused();
  // Nothing listens on port 1, on this machine or in the container.
  await address.fill("127.0.0.1:1");
  await page.getByRole("button", { name: "Connect" }).click();
  await expect(address).toHaveAccessibleDescription(/labelqueue did not answer/);
  await page.reload();
  await expect(page.getByText("Not set up")).toBeVisible();
});
