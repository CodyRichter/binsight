import { screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { sampleLocation } from "@/lib/testing/sampleLocation";
import { answer, signedInAs } from "@/lib/testing/routeTesting";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { InsideControls } from "./InsideControls";
import type { Location } from "./useLocations";

afterEach(() => {
  vi.unstubAllGlobals();
});

function open(type: Location["type"]) {
  const fetched = vi.fn<(path: string, init?: RequestInit) => Promise<Response>>((path) =>
    Promise.resolve(
      answer(200, path === "/api/auth/status" ? signedInAs("admin") : { locations: [] }),
    ),
  );
  vi.stubGlobal("fetch", fetched);
  const location = sampleLocation({ id: "K7Q-4MZ", name: "Garage", type });
  const selection = { start: vi.fn(), bar: undefined };
  const { user } = renderWithTheme(
    <InsideControls location={location} hasItems={false} empty selection={selection} roomy />,
  );
  return { user, fetched };
}

test("a room asks for a name and a type, which follows the name until one is picked", async () => {
  const { user, fetched } = open("room");
  await user.click(screen.getByRole("button", { name: "Add location" }));
  const name = await screen.findByRole("textbox", { name: "New location in Garage" });
  expect(screen.getByRole("radio", { name: "Bin" })).toBeChecked();
  await user.type(name, "Shelf");
  expect(screen.getByRole("radio", { name: "Shelf" })).toBeChecked();
  await user.click(screen.getByRole("radio", { name: "Furniture" }));
  await user.type(name, " 2{Enter}");
  const posted = fetched.mock.calls.find(([, init]) => init?.method === "POST");
  expect(JSON.parse(String(posted?.[1]?.body))).toEqual({
    name: "Shelf 2",
    type: "furniture",
    parent_id: "K7Q-4MZ",
  });
});

test("a site has Add location too, and a bin does not, since it mostly holds items", () => {
  open("site");
  expect(screen.getAllByRole("button", { name: "Add location" })).toHaveLength(1);
  open("bin");
  expect(screen.getAllByRole("button", { name: "Add location" })).toHaveLength(1);
});
