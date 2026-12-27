import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { answer, renderRoutes, signedInAs, stubPaths } from "@/lib/testing/routeTesting";
import { routes } from "./routes";

afterEach(() => {
  vi.unstubAllGlobals();
});

test.each([
  ["viewer", "View"],
  ["editor", "Edit"],
] as const)(
  "a %s's settings show their account, not the admin's sections, and only an editor the insurance list",
  async (role, word) => {
    stubPaths({ "/api/auth/status": signedInAs(role) });
    renderRoutes(routes, "/settings");
    expect(await screen.findByText(word)).toBeVisible();
    expect(screen.getByText("sam")).toBeVisible();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeVisible();
    const insurance = screen.queryByRole("link", { name: "Insurance list" });
    expect(insurance?.getAttribute("href")).toBe(role === "editor" ? "/insurance" : undefined);
    for (const admins of ["People", "Claude", "Labels", "Backups"]) {
      expect(screen.queryByRole("heading", { name: admins })).not.toBeInTheDocument();
    }
    for (const admins of ["Add account", "Add MCP credential", "Import items"]) {
      expect(screen.queryByRole("button", { name: admins })).not.toBeInTheDocument();
    }
    expect(screen.queryByRole("link", { name: "Export everything" })).not.toBeInTheDocument();
  },
);

test("changing a password opens in a sheet, and closing it gives focus back to its button", async () => {
  stubPaths({ "/api/auth/status": signedInAs("viewer") });
  renderRoutes(routes, "/settings");
  const button = await screen.findByRole("button", { name: "Change password" });
  await userEvent.click(button);
  await waitFor(() => expect(screen.getByLabelText("Current password")).toHaveFocus());
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(screen.queryByLabelText("Current password")).not.toBeInTheDocument());
  await waitFor(() => expect(button).toHaveFocus());
});

const listed = (...items: object[]) => ({ items, next_cursor: null });
const alex = {
  id: "alex",
  username: "alex",
  name: null,
  photo: null,
  role: "editor",
  state: "active",
  created_at: "2026-12-20T12:00:00Z",
};
const link = {
  address: "http://binsight.test/password#made-up",
  expires_at: "2027-01-02T12:00:00Z",
};

function openSettingsWith(bodies: Record<string, unknown>) {
  const fetched = stubPaths({
    "/api/auth/accounts": listed(alex),
    "/api/auth/mcp-credentials": listed(),
    "/api/backups": { backups: [] },
    "/api/locations": { locations: [] },
    ...bodies,
  });
  renderRoutes(routes, "/settings");
  return fetched;
}

test("each account says its role and, when it can't sign in, why", async () => {
  const others = [
    alex,
    { ...alex, id: "dana", username: "dana", state: "invited" },
    { ...alex, id: "kim", username: "kim", state: "invite_expired" },
    { ...alex, id: "lee", username: "lee", state: "disabled" },
  ];
  openSettingsWith({ "/api/auth/accounts": listed(...others) });
  const people = await screen.findByRole("region", { name: "People" });
  await within(people).findByText("alex");
  const rows = within(people).getAllByRole("listitem");
  expect(rows.map((row) => row.textContent)).toEqual([
    "aalexEdit",
    "ddanaEdit · Invited",
    "kkimEdit · Invite expired",
    "lleeEdit · Disabled",
  ]);
});

test("a disabled account offers Enable and no password link", async () => {
  openSettingsWith({ "/api/auth/accounts": listed({ ...alex, state: "disabled" }) });
  await userEvent.click(await screen.findByRole("button", { name: /alex/ }));
  const sheet = await screen.findByRole("dialog", { name: "alex" });
  expect(within(sheet).getByRole("button", { name: "Enable" })).toBeInTheDocument();
  expect(within(sheet).queryByRole("button", { name: "Reset password" })).not.toBeInTheDocument();
});

test("resetting a password shows its link once: opening the account again starts over", async () => {
  openSettingsWith({ "/api/auth/accounts/alex/password-link": link });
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
  openSettingsWith({});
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

test("a credential says whose it is and when it was last used, or that it stopped", async () => {
  const laptop = {
    id: "laptop",
    name: "Laptop",
    account_id: "alex",
    works: true,
    created_at: "2026-12-20T12:00:00Z",
    last_used_at: null,
  };
  openSettingsWith({
    "/api/auth/mcp-credentials": listed(
      laptop,
      { ...laptop, id: "desk", name: "Desk", last_used_at: new Date().toISOString() },
      { ...laptop, id: "old", name: "Old", works: false },
    ),
  });
  const claude = await screen.findByRole("region", { name: "Claude" });
  expect(await within(claude).findByText("alex · Never used")).toBeVisible();
  expect(within(claude).getByText("alex · Used today")).toBeVisible();
  expect(within(claude).getByText("alex · Stopped")).toBeVisible();
});

test("a credential is offered only for people who can change things", async () => {
  const sam = { ...alex, id: "sam", username: "sam", role: "admin" };
  openSettingsWith({
    "/api/auth/accounts": listed(
      sam,
      alex,
      { ...alex, id: "dana", username: "dana", role: "viewer" },
      { ...alex, id: "lee", username: "lee", state: "disabled" },
    ),
  });
  await screen.findByRole("button", { name: /alex/ });
  await userEvent.click(screen.getByRole("button", { name: "Add MCP credential" }));
  const choice = await screen.findByRole("radiogroup", { name: "For" });
  const names = within(choice).getAllByRole("radio");
  expect(names).toHaveLength(2);
  expect(within(choice).getByRole("radio", { name: "sam" })).toBeChecked();
});

test("devices can be signed out, but not the one in hand", async () => {
  const at = new Date().toISOString();
  const phone = { id: "phone", this_device: false, signed_in_at: at, last_used_at: at };
  openSettingsWith({
    "/api/auth/devices": {
      devices: [
        { ...phone, id: "this", name: "Safari on Mac", this_device: true },
        { ...phone, name: "Safari on iPhone" },
        { ...phone, id: "old", name: null },
      ],
    },
  });
  await userEvent.click(await screen.findByRole("button", { name: "Devices" }));
  const sheet = await screen.findByRole("dialog", { name: "Devices" });
  const rows = await within(sheet).findAllByRole("listitem");
  expect(rows.map((row) => row.textContent)).toEqual([
    "Safari on MacThis device",
    "Safari on iPhoneUsed todaySign out",
    "Unknown deviceUsed todaySign out",
  ]);
});
