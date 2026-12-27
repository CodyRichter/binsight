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

function credentialRow(page: Page, name: string) {
  return page.getByRole("listitem").filter({ hasText: name });
}

async function addCredential(page: Page, name: string): Promise<string> {
  await page.getByRole("button", { name: "Add MCP credential" }).click();
  const form = page.getByRole("dialog", { name: "Add MCP credential" });
  await form.getByLabel("Name").fill(name);
  await form.getByRole("button", { name: "Add MCP credential" }).click();
  const command = await page.getByLabel("Command").inputValue();
  const secret = /Bearer ([^"]+)"/.exec(command)?.[1];
  expect(command).toContain("/mcp ");
  expect(secret).toBeTruthy();
  return secret ?? "";
}

test("an MCP credential lets Claude in until it is revoked", async ({ page }) => {
  const name = uniqueName("Claude Code");
  await openAtPhoneWidth(page, "/settings");
  const secret = await addCredential(page, name);
  expect((await listTools(page.request, secret)).status()).toBe(200);

  await page.getByRole("button", { name: "Done" }).click();
  await expect(credentialRow(page, name)).toBeVisible();
  // Use is noted after the answer is sent, so the first reload can come too early.
  await expect(async () => {
    await page.reload();
    await expect(credentialRow(page, name)).toContainText("Used today", { timeout: 1000 });
  }).toPass();
  await expect(page.getByText(secret)).toHaveCount(0);

  await credentialRow(page, name)
    .getByRole("button", { name: `Revoke ${name}` })
    .click();
  await page.getByRole("dialog").getByRole("button", { name: "Revoke" }).click();
  await expect(credentialRow(page, name)).toHaveCount(0);
  expect((await listTools(page.request, secret)).status()).toBe(401);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
});

test("an MCP credential with no name keeps the sheet open with the field's error", async ({
  page,
}) => {
  await openAtPhoneWidth(page, "/settings");
  await page.getByRole("button", { name: "Add MCP credential" }).click();
  const form = page.getByRole("dialog", { name: "Add MCP credential" });
  await form.getByRole("button", { name: "Add MCP credential" }).click();
  await expect(form.getByLabel("Name")).toHaveAccessibleDescription(/\S/);
  await expect(form.getByLabel("Name")).toBeVisible();
});

test("a label printer's address is not saved until labelqueue answers there", async ({ page }) => {
  await openAtPhoneWidth(page, "/settings");
  const section = page.getByRole("region", { name: "Label printer" });
  await expect(section.getByText("Not set up")).toBeVisible();
  await section.getByRole("button", { name: "Set up" }).click();
  const address = section.getByRole("textbox", { name: "labelqueue address" });
  await expect(address).toBeFocused();
  // Nothing listens on port 1, on this machine or in the container.
  await address.fill("127.0.0.1:1");
  await section.getByRole("button", { name: "Connect" }).click();
  await expect(address).toHaveAccessibleDescription(/labelqueue did not answer/);
  await page.reload();
  await expect(section.getByText("Not set up")).toBeVisible();
});
