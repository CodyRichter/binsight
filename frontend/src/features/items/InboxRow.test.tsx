import { screen, waitFor } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { answer, cable, signedIn } from "@/lib/testing/routeTesting";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { InboxRow } from "./InboxRow";
import type { Item } from "./useItems";

afterEach(() => {
  vi.unstubAllGlobals();
});

const unnamed = { ...cable, name: null, quantity: 1 } as unknown as Item;

function shownRow(answered: () => Response) {
  const fetched = vi.fn((path: string, init?: RequestInit) => {
    void init;
    return Promise.resolve(path === "/api/auth/status" ? answer(200, signedIn) : answered());
  });
  vi.stubGlobal("fetch", fetched);
  const { user } = renderWithTheme(
    <ul>
      <InboxRow item={unnamed} />
    </ul>,
  );
  return { fetched, user };
}

test("Name edits the name in the row and sends it", async () => {
  const { fetched, user } = shownRow(() => answer(200, { history_entry_id: "entry" }));
  expect(screen.queryByRole("button", { name: /^Take/ })).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: "Name" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), "Multimeter{Enter}");
  expect(fetched).toHaveBeenCalledWith(
    "/api/items/hdmi",
    expect.objectContaining({ method: "PATCH", body: JSON.stringify({ name: "Multimeter" }) }),
  );
});

test("Escape leaves it unnamed and gives focus back to Name", async () => {
  const { fetched, user } = shownRow(() => answer(200, {}));
  await user.click(screen.getByRole("button", { name: "Name" }));
  await user.keyboard("Mult{Escape}");
  expect(fetched.mock.calls.some(([, init]) => init?.method === "PATCH")).toBe(false);
  await waitFor(() => expect(screen.getByRole("button", { name: "Name" })).toHaveFocus());
});

test("a refused name brings the row back with Retry", async () => {
  const { user } = shownRow(() =>
    answer(422, { error: { code: "invalid", message: "That name is too long." } }),
  );
  await user.click(screen.getByRole("button", { name: "Name" }));
  await user.type(screen.getByRole("textbox", { name: "Name" }), "Multimeter{Enter}");
  expect(await screen.findByText("That name is too long.")).toBeVisible();
  expect(await screen.findByRole("link", { name: "Unnamed" })).toBeVisible();
});
