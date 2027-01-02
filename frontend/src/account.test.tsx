import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { answer, renderRoutes, signedIn } from "@/lib/testing/routeTesting";
import { stubSettings } from "@/lib/testing/settingsTesting";
import { matchingWidths } from "@/lib/testing/windowWidth";
import { routes } from "./routes";

const phone = 0;
const desktop = 90;
const here = {
  id: "here",
  name: "Safari on Mac",
  this_device: true,
  signed_in_at: "2026-12-20T12:00:00Z",
  last_used_at: null,
};
const devices = {
  devices: [here, { ...here, id: "phone", name: "Safari on iPhone", this_device: false }],
};
const named = { ...signedIn, account: { ...signedIn.account, name: "Sam Lee" } };

function openAccount(width: number, bodies: Record<string, unknown> = {}) {
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(width));
  const fetched = stubSettings({
    "/api/auth/status": named,
    "/api/auth/devices": devices,
    "/api/auth/account": named.account,
    ...bodies,
  });
  renderRoutes(routes, "/settings");
  return fetched;
}

const sentTo = (fetched: ReturnType<typeof openAccount>, path: string, method: string) =>
  fetched.mock.calls.filter(([to, sent]) => to === path && sent?.method === method);

beforeEach(() => {
  HTMLElement.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(phone));
});

test.each([phone, desktop])("at %iem each thing known of the account is named", async (width) => {
  openAccount(width);
  await screen.findByText("Display name");
  const content = document.querySelector("dl");
  const names = [...(content?.querySelectorAll("dt") ?? [])];
  expect(names.map((name) => [name.textContent, name.nextElementSibling?.textContent])).toEqual([
    ["Display name", "Sam Lee"],
    ["Username", "sam"],
    ["Password", "••••••••"],
    ["Role", "Admin"],
  ]);
});

test("beside the pane the display name is typed in its row, and Enter gives focus back", async () => {
  const fetched = openAccount(desktop);
  await userEvent.click(await screen.findByRole("button", { name: "Edit display name" }));
  const field = screen.getByRole("textbox", { name: "Display name" });
  expect(field).toHaveFocus();
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  await userEvent.clear(field);
  await userEvent.type(field, " Sam {Enter}");
  const [saved] = sentTo(fetched, "/api/auth/account", "PATCH");
  expect(saved?.[1]?.body).toBe(JSON.stringify({ name: "Sam" }));
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Edit display name" })).toHaveFocus(),
  );
});

test("Done saves the display name once and leaves it closed; Escape saves nothing", async () => {
  const fetched = openAccount(desktop);
  await userEvent.click(await screen.findByRole("button", { name: "Edit display name" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Display name" }), "!{Escape}");
  expect(screen.queryByRole("textbox", { name: "Display name" })).not.toBeInTheDocument();
  expect(sentTo(fetched, "/api/auth/account", "PATCH")).toHaveLength(0);
  await userEvent.click(screen.getByRole("button", { name: "Edit display name" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Display name" }), "!");
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  expect(screen.queryByRole("textbox", { name: "Display name" })).not.toBeInTheDocument();
  expect(sentTo(fetched, "/api/auth/account", "PATCH")).toHaveLength(1);
});

test("a display name the backend refuses goes back, and says why", async () => {
  openAccount(desktop, {
    "/api/auth/account": answer(422, { error: { code: "invalid", message: "Too long." } }),
  });
  await userEvent.click(await screen.findByRole("button", { name: "Edit display name" }));
  await userEvent.type(screen.getByRole("textbox", { name: "Display name" }), "!{Enter}");
  expect(await screen.findByText("Too long.")).toBeInTheDocument();
  expect(document.querySelector("dd")).toHaveTextContent(/^Sam Lee$/);
});

test("an account with no display name or photo says so and offers to add them", async () => {
  openAccount(desktop, { "/api/auth/status": signedIn });
  expect(await screen.findByText("Not set")).toBeVisible();
  expect(screen.getByRole("button", { name: "Add display name" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Add photo" })).toBeVisible();
});

test("beside the pane the password is changed in its row, and the devices are read again", async () => {
  const fetched = openAccount(desktop, { "/api/auth/password": {} });
  await userEvent.click(await screen.findByRole("button", { name: "Change password" }));
  expect(screen.getByLabelText("Current password")).toHaveFocus();
  const before = sentTo(fetched, "/api/auth/devices", "GET").length;
  await userEvent.type(screen.getByLabelText("Current password"), "old horse");
  await userEvent.type(screen.getByLabelText("New password"), "a new long horse");
  const form = screen.getByRole("form", { name: "Change password" });
  await userEvent.click(within(form).getByRole("button", { name: "Change password" }));
  await waitFor(() => expect(form).not.toBeInTheDocument());
  await waitFor(() =>
    expect(sentTo(fetched, "/api/auth/devices", "GET").length).toBeGreaterThan(before),
  );
});

test("on a phone the whole row opens a sheet, and the photo one of its own", async () => {
  const photo = { url: "/api/auth/photos/sam", preview: null };
  const fetched = openAccount(phone, {
    "/api/auth/status": { ...named, account: { ...named.account, photo } },
    "/api/auth/account/photo": {},
  });
  await userEvent.click(await screen.findByRole("button", { name: "Display name" }));
  const sheet = await screen.findByRole("dialog", { name: "Display name" });
  expect(within(sheet).getByLabelText("Display name")).toHaveValue("Sam Lee");
  await userEvent.click(within(sheet).getByRole("button", { name: "Save" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await userEvent.click(screen.getByRole("button", { name: "Change photo" }));
  await userEvent.click(await screen.findByRole("button", { name: "Remove photo" }));
  await waitFor(() => expect(sentTo(fetched, "/api/auth/account/photo", "DELETE")).toHaveLength(1));
});

test.each([
  ["on a phone signing out ends the page", phone, false],
  ["beside the pane it is on this device's row", desktop, true],
] as const)("%s", async (_, width, inRow) => {
  openAccount(width);
  await screen.findByText("This device");
  const button = screen.getByRole("button", { name: "Sign out" });
  expect(button.closest("li") !== null).toBe(inRow);
});
