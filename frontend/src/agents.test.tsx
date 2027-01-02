import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test, vi } from "vitest";
import { answer, renderRoutes } from "@/lib/testing/routeTesting";
import {
  alex,
  everyonesAgents,
  laptop,
  listed,
  sam,
  stubSettings,
} from "@/lib/testing/settingsTesting";
import { routes } from "./routes";

afterEach(() => vi.unstubAllGlobals());

function openAgents(bodies: Record<string, unknown> = {}) {
  const fetched = stubSettings(bodies);
  return { ...renderRoutes(routes, "/settings/agents"), fetched };
}

function agentRows(): (string | null)[] {
  const opens = screen.getAllByRole("button", { name: /^(Own|Laptop|Old)$/ });
  return opens.map((open) => open.closest("li")?.textContent ?? null);
}

test("an admin sees everyone's agents with their owner's role, and can keep to one person's", async () => {
  openAgents(everyonesAgents);
  const whose = await screen.findByRole("radiogroup", { name: "Whose agents" });
  const all = [
    "Ownsam · AdminUsed today",
    "Laptopalex · EditNot connected yet",
    "Oldalex · EditStopped",
  ];
  expect(agentRows()).toEqual(all);
  await userEvent.click(within(whose).getByRole("radio", { name: /alex 2/ }));
  expect(agentRows()).toEqual(["LaptopEditNot connected yet", "OldEditStopped"]);
  await userEvent.click(within(whose).getByRole("radio", { name: "Everyone" }));
  expect(agentRows()).toEqual(all);
});

test.each([
  ["viewer", 1],
  ["editor", 3],
  ["admin", 4],
])(
  "an agent of a %s opens to say what it can do, and revoking it asks first",
  async (role, can) => {
    const { fetched } = openAgents({
      "/api/auth/accounts": listed({ ...alex, role }),
      "/api/auth/mcp-credentials": listed(laptop),
    });
    await userEvent.click(await screen.findByRole("button", { name: "Laptop" }));
    const sheet = await screen.findByRole("dialog", { name: "Laptop" });
    expect(within(sheet).getAllByRole("img", { name: "Can" })).toHaveLength(can);
    expect(within(sheet).getAllByRole("img", { name: "Can't" })).toHaveLength(5 - can);
    await userEvent.click(within(sheet).getByRole("button", { name: "Revoke" }));
    const asking = await screen.findByRole("dialog", { name: "Revoke Laptop?" });
    expect(fetched.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
    await userEvent.click(within(asking).getByRole("button", { name: "Revoke" }));
    await waitFor(() =>
      expect(fetched.mock.calls.map(([path]) => path)).toContain(
        "/api/auth/mcp-credentials/laptop/revoke",
      ),
    );
  },
);

test("with only one person's agents there is nobody to choose between", async () => {
  openAgents({ "/api/auth/mcp-credentials": listed(laptop) });
  expect(await screen.findByText("Not connected yet")).toBeVisible();
  expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
});

/** Adds one's own agent and gives the sheet that connects it, which asks for the agents given. */
async function addAgent(kind: string, name: string, agents: object[] = []) {
  const { fetched } = openAgents({
    "/api/auth/accounts": listed(sam, alex),
    "/api/auth/mcp-credentials": listed(...agents),
  });
  await userEvent.click(await screen.findByRole("button", { name: "Add your agent" }));
  const sheet = await screen.findByRole("dialog", { name: "Add agent" });
  await userEvent.click(within(sheet).getByRole("radio", { name: kind }));
  const field = within(sheet).getByLabelText("Name");
  const offered = (field as HTMLInputElement).value;
  await userEvent.clear(field);
  await userEvent.type(field, name);
  fetched.mockImplementationOnce(() =>
    Promise.resolve(answer(201, { ...laptop, name, secret: "made-up" })),
  );
  await userEvent.click(within(sheet).getByRole("button", { name: "Add agent" }));
  const sheetAfter = await screen.findByRole("dialog", { name: `Connect ${name}` });
  return { fetched, offered, sheet: within(sheetAfter) };
}

test("adding a known agent offers its name, then gives what connects it and the rest folded", async () => {
  const { fetched, offered, sheet } = await addAgent("Codex", "Codex on laptop");
  expect(offered).toBe("Codex");
  expect(sheet.getByText("Add to ~/.codex/config.toml")).toBeVisible();
  expect(sheet.getByText(/^\[mcp_servers\.binsight\][^]*Bearer made-up" \}$/)).toBeVisible();
  expect(sheet.queryByText("made-up")).not.toBeInTheDocument();
  await userEvent.click(sheet.getByRole("button", { name: "Address and secret" }));
  expect(sheet.getByText("made-up")).toBeVisible();
  const sent = fetched.mock.calls.find(([, init]) => init?.method === "POST");
  expect(sent?.[1]?.body).toBe(JSON.stringify({ name: "Codex on laptop" }));
});

test("any other agent is given the address, the secret and the header", async () => {
  const { offered, sheet } = await addAgent("Other agent", "Cursor");
  expect(offered).toBe("");
  expect(sheet.getByText(`${window.location.origin}/mcp`)).toBeVisible();
  expect(sheet.getByText("made-up")).toBeVisible();
  expect(sheet.getByText("Authorization: Bearer made-up")).toBeVisible();
  expect(sheet.queryByText(/mcp add/)).not.toBeInTheDocument();
});

test("a new agent is not connected until it has been used", async () => {
  const { sheet } = await addAgent("Claude Code", "Mine", [laptop]);
  expect(sheet.getByRole("status")).toHaveTextContent("Not connected yet");
  expect(sheet.getByText(/^claude mcp add --scope user .*Bearer made-up"$/)).toBeVisible();
});

test("a new agent that has been used is connected", async () => {
  const used = { ...laptop, last_used_at: new Date().toISOString() };
  const { sheet } = await addAgent("Claude Code", "Mine", [used]);
  await waitFor(() => expect(sheet.getByRole("status")).toHaveTextContent(/^Connected$/));
});

test("failing to ask whether a new agent is connected leaves its secret showing", async () => {
  const { fetched, sheet } = await addAgent("Other agent", "Cursor", [laptop]);
  const broken = { error: { code: "internal", message: "Broken" } };
  const before = fetched.mock.calls.length;
  fetched.mockImplementation(() => Promise.resolve(answer(500, broken)));
  await waitFor(() => expect(fetched.mock.calls.length).toBeGreaterThan(before), { timeout: 4000 });
  // Long enough for the answer to be read, and for the page to go if it would.
  await new Promise((resolve) => setTimeout(resolve, 100));
  expect(sheet.getByText("made-up")).toBeVisible();
});
