import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { AddTile } from "./AddTile";

function shownTile() {
  const added = { onAdd: vi.fn(), onAddSeveral: vi.fn(), onAddByPhoto: vi.fn() };
  const { user } = renderWithTheme(
    <ul>
      <AddTile {...added} onNameChange={vi.fn()} />
    </ul>,
  );
  return { ...added, user };
}

test("Enter adds the name and leaves the field ready for the next", async () => {
  const { user, onAdd } = shownTile();
  const field = screen.getByRole("textbox", { name: "Add an item" });
  await user.type(field, "HDMI cable{Enter}");
  expect(onAdd).toHaveBeenCalledWith("HDMI cable");
  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(onAdd).toHaveBeenCalledOnce();
});

test("a pasted list can be changed before it is added", async () => {
  const { user, onAddSeveral } = shownTile();
  await user.click(screen.getByRole("textbox", { name: "Add an item" }));
  await user.paste("Patch cable\n\nCable ties\n");
  const list = screen.getByRole("textbox", { name: "Add several, one name per line" });
  await user.type(list, "\nVelcro");
  await user.click(screen.getByRole("button", { name: "Add 3 items" }));
  expect(onAddSeveral).toHaveBeenCalledWith(["Patch cable", "Cable ties", "Velcro"]);
  expect(screen.getByRole("textbox", { name: "Add an item" })).toBeVisible();
});

test("one pasted name stays in the field", async () => {
  const { user } = shownTile();
  await user.click(screen.getByRole("textbox", { name: "Add an item" }));
  await user.paste("Patch cable");
  expect(screen.getByRole("textbox", { name: "Add an item" })).toHaveValue("Patch cable");
});
