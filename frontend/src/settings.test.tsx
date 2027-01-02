import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { answer, renderRoutes, signedInAs, stubPaths } from "@/lib/testing/routeTesting";
import {
  alex,
  everyonesAgents,
  listed,
  nothingElse,
  stubSettings,
} from "@/lib/testing/settingsTesting";
import { matchingWidths } from "@/lib/testing/windowWidth";
import { routes } from "./routes";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(0));
});

test.each([
  ["viewer", "View", false],
  ["editor", "Edit", true],
] as const)(
  "a %s's settings are one page: their account and agents, and the insurance list for an editor",
  async (role, word, insured) => {
    stubPaths({ "/api/auth/status": signedInAs(role), ...nothingElse });
    renderRoutes(routes, "/settings");
    expect(await screen.findByText(word)).toBeVisible();
    expect(screen.getByRole("heading", { name: "sam" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeVisible();
    expect(await screen.findByRole("button", { name: "Add agent" })).toBeVisible();
    const insurance = screen.queryByRole("link", { name: "Open insurance list" });
    expect(insurance?.getAttribute("href")).toBe(insured ? "/insurance" : undefined);
    expect(screen.queryByRole("navigation", { name: "Settings" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Export/ })).not.toBeInTheDocument();
  },
);

test.each(["people", "agents", "backups", "label-printer", "data"])(
  "someone who is not an admin is sent from /settings/%s to their own account",
  async (page) => {
    const fetched = stubPaths({ "/api/auth/status": signedInAs("editor"), ...nothingElse });
    const { router } = renderRoutes(routes, `/settings/${page}`);
    expect(await screen.findByRole("heading", { name: "sam" })).toBeVisible();
    expect(router.state.location.pathname).toBe("/settings");
    const asked = fetched.mock.calls.map(([path]) => path.split("?")[0]);
    expect(asked).not.toContain("/api/auth/accounts");
    expect(asked).not.toContain("/api/backups");
  },
);

test("changing a password opens in a sheet, and closing it gives focus back to its button", async () => {
  stubPaths({ "/api/auth/status": signedInAs("viewer"), ...nothingElse });
  renderRoutes(routes, "/settings");
  const button = await screen.findByRole("button", { name: "Change password" });
  await userEvent.click(button);
  await waitFor(() => expect(screen.getByLabelText("Current password")).toHaveFocus());
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByLabelText("Current password")).not.toBeInTheDocument());
  await waitFor(() => expect(button).toHaveFocus());
});

const link = {
  address: "http://binsight.test/password#made-up",
  expires_at: "2027-01-02T12:00:00Z",
};

function openSettings(page: string, bodies: Record<string, unknown> = {}) {
  const fetched = stubSettings(bodies);
  return { ...renderRoutes(routes, page), fetched };
}

test("each account says its role and, when it can't sign in, why", async () => {
  const others = [
    alex,
    { ...alex, id: "dana", username: "dana", state: "invited" },
    { ...alex, id: "kim", username: "kim", state: "invite_expired" },
    { ...alex, id: "lee", username: "lee", state: "disabled" },
  ];
  openSettings("/settings/people", { "/api/auth/accounts": listed(...others) });
  const opens = await screen.findAllByRole("button", { name: /^(alex|dana|kim|lee)$/ });
  expect(opens.map((open) => open.closest("li")?.textContent)).toEqual([
    "aalexEdit",
    "ddanaEditInvited",
    "kkimEditInvite expired",
    "lleeEditDisabled",
  ]);
});

test("a disabled account offers Enable and no password link", async () => {
  openSettings("/settings/people", {
    "/api/auth/accounts": listed({ ...alex, state: "disabled" }),
  });
  await userEvent.click(await screen.findByRole("button", { name: /alex/ }));
  const sheet = await screen.findByRole("dialog", { name: "alex" });
  expect(within(sheet).getByRole("button", { name: "Enable" })).toBeInTheDocument();
  expect(within(sheet).queryByRole("button", { name: "Reset password" })).not.toBeInTheDocument();
});

test("resetting a password shows its link once: opening the account again starts over", async () => {
  openSettings("/settings/people", { "/api/auth/accounts/alex/password-link": link });
  const row = await screen.findByRole("button", { name: /alex/ });
  await userEvent.click(row);
  await userEvent.click(await screen.findByRole("button", { name: "Reset password" }));
  expect(await screen.findByLabelText("Password link")).toHaveValue(link.address);
  await userEvent.click(screen.getByRole("button", { name: "Done" }));
  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  await userEvent.click(row);
  expect(await screen.findByRole("button", { name: "Reset password" })).toBeInTheDocument();
  expect(screen.queryByLabelText("Password link")).not.toBeInTheDocument();
});

test("the role's line says what the picked role may do", async () => {
  openSettings("/settings/people");
  await userEvent.click(await screen.findByRole("button", { name: "Add account" }));
  const sheet = await screen.findByRole("dialog", { name: "Add account" });
  expect(within(sheet).getByText(/not prices, files or history/)).toBeInTheDocument();
  await userEvent.click(within(sheet).getByText("Admin"));
  expect(within(sheet).getByText(/manages people/)).toBeInTheDocument();
});

test("a password link that is over says so and offers the way in", async () => {
  const over = { code: "password_link_not_found", message: "This link no longer works." };
  stubPaths({ "/api/auth/password-link/open": answer(404, { error: over }) });
  renderRoutes(routes, "/password#used");
  expect(await screen.findByText("This link no longer works")).toBeVisible();
  expect(screen.getByRole("button", { name: "Open Binsight" })).toBeVisible();
  expect(screen.queryByLabelText("Password")).not.toBeInTheDocument();
});

test("a password link's secret is sent in the body, never in an address", async () => {
  const fetched = stubPaths({
    "/api/auth/password-link/open": { username: "alex", name: null, invited: true },
  });
  renderRoutes(routes, "/password#made-up");
  expect(await screen.findByLabelText("Username")).toHaveValue("alex");
  expect(fetched.mock.calls.some(([path]) => path.includes("made-up"))).toBe(false);
  const opened = fetched.mock.calls.find(([path]) => path.endsWith("/open"));
  expect(opened?.[1]?.body).toBe(JSON.stringify({ secret: "made-up" }));
});

test("at the widest, an admin's pane says how each part is and lights the one showing", async () => {
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(90));
  openSettings("/settings", {
    ...everyonesAgents,
    "/api/backups": {
      backups: [{ name: "a", taken_at: new Date().toISOString(), size: 820_000 }],
    },
    "/api/labels/print-address": { print_address: "http://192.168.1.20:8000" },
    "/api/labels/printer": { connected: false },
  });
  expect(await screen.findByRole("heading", { level: 1, name: "sam" })).toBeVisible();
  const pane = screen.getByRole("complementary", { name: "Settings" });
  const headings = within(pane).getAllByRole("heading");
  expect(headings.map((heading) => heading.textContent)).toEqual(["Settings", "Binsight"]);
  expect(await within(pane).findByText("Can't reach")).toBeVisible();
  const rows = within(pane).getAllByRole("listitem");
  expect(rows.map((row) => row.textContent)).toEqual([
    "ssam",
    "People1",
    "AI Agents3",
    "BackupsToday",
    "Label printerCan't reach",
    "Data",
  ]);
  expect(within(pane).getByRole("link", { current: "page" })).toHaveTextContent("sam");
  await userEvent.click(within(pane).getByRole("link", { name: "People" }));
  expect(await screen.findByRole("heading", { level: 1, name: "People" })).toBeVisible();
  expect(screen.getByText("1 account")).toBeVisible();
  expect(screen.queryByRole("navigation", { name: "Settings" })).not.toBeInTheDocument();
});

test("the pane failing to read the backups leaves the page beside it", async () => {
  vi.mocked(window.matchMedia).mockImplementation(matchingWidths(90));
  openSettings("/settings/people", {
    "/api/backups": answer(500, { error: { code: "internal", message: "Broken" } }),
  });
  expect(await screen.findByRole("button", { name: "alex" })).toBeVisible();
});

test("devices can be signed out, but not the one in hand", async () => {
  const at = new Date().toISOString();
  const phone = { id: "phone", this_device: false, signed_in_at: at, last_used_at: at };
  openSettings("/settings", {
    "/api/auth/devices": {
      devices: [
        { ...phone, id: "this", name: "Safari on Mac", this_device: true },
        { ...phone, name: "Safari on iPhone" },
        { ...phone, id: "old", name: null },
      ],
    },
  });
  expect(await screen.findByRole("heading", { name: "Devices3" })).toBeVisible();
  const rows = screen.getAllByRole("listitem");
  expect(rows.map((row) => row.textContent)).toEqual([
    "Safari on MacThis device",
    "Safari on iPhoneUsed todaySign out",
    "Unknown deviceUsed todaySign out",
  ]);
});
