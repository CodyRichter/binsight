import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { AddRow } from "./AddRow";

const photo = new File(["photo"], "photo.jpg", { type: "image/jpeg" });

function shownRow({ naming = false } = {}) {
  vi.stubGlobal(
    "URL",
    Object.assign(URL, { createObjectURL: () => "blob:1", revokeObjectURL() {} }),
  );
  const added = { onAdd: vi.fn(), onAddSeveral: vi.fn(), onAddByPhoto: vi.fn() };
  const unnamed = { photo, onName: vi.fn(), onSkip: vi.fn() };
  const { user, container } = renderWithTheme(
    <AddRow {...added} onNameChange={vi.fn()} unnamed={naming ? unnamed : undefined} />,
  );
  const takePhoto = async () => {
    const input = container.querySelector<HTMLInputElement>('input[type="file"]');
    if (input) await user.upload(input, photo);
  };
  return { ...added, ...unnamed, user, takePhoto };
}

test("Enter adds the name and leaves the field ready for the next", async () => {
  const { user, onAdd } = shownRow();
  const field = screen.getByRole("textbox", { name: "Add an item" });
  await user.type(field, "HDMI cable{Enter}");
  expect(onAdd).toHaveBeenCalledWith("HDMI cable");
  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(onAdd).toHaveBeenCalledOnce();
});

test("a photo takes the name already typed", async () => {
  const { user, onAddByPhoto, takePhoto } = shownRow();
  const field = screen.getByRole("textbox", { name: "Add an item" });
  await user.type(field, " Floor lamp ");
  await takePhoto();
  expect(onAddByPhoto).toHaveBeenCalledWith(photo, "Floor lamp");
  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
});

test("while a photo has no name, Enter names it and adds nothing", async () => {
  const { user, onAdd, onName } = shownRow({ naming: true });
  await user.type(screen.getByRole("textbox", { name: "Name this item" }), "Floor lamp{Enter}");
  expect(onName).toHaveBeenCalledWith("Floor lamp");
  expect(onAdd).not.toHaveBeenCalled();
});

test("a second photo leaves the typed name to the first", async () => {
  const { user, onName, onAddByPhoto, takePhoto } = shownRow({ naming: true });
  await user.type(screen.getByRole("textbox", { name: "Name this item" }), "Floor lamp");
  await takePhoto();
  expect(onName).toHaveBeenCalledWith("Floor lamp");
  expect(onAddByPhoto).toHaveBeenCalledWith(photo, null);
});

test("Skip leaves the photo without a name", async () => {
  const { user, onSkip, onName } = shownRow({ naming: true });
  await user.click(screen.getByRole("button", { name: "Skip" }));
  expect(onSkip).toHaveBeenCalledOnce();
  expect(onName).not.toHaveBeenCalled();
});

test("a pasted list can be changed before it is added", async () => {
  const { user, onAddSeveral } = shownRow();
  await user.click(screen.getByRole("textbox", { name: "Add an item" }));
  await user.paste("Patch cable\n\nCable ties\n");
  const list = screen.getByRole("textbox", { name: "One name per line" });
  await user.type(list, "\nVelcro");
  await user.click(screen.getByRole("button", { name: "Add 3 items" }));
  expect(onAddSeveral).toHaveBeenCalledWith(["Patch cable", "Cable ties", "Velcro"]);
  expect(screen.queryByRole("textbox", { name: "One name per line" })).toBeNull();
});

test("one pasted name stays in the field", async () => {
  const { user } = shownRow();
  await user.click(screen.getByRole("textbox", { name: "Add an item" }));
  await user.paste("Patch cable");
  expect(screen.getByRole("textbox", { name: "Add an item" })).toHaveValue("Patch cable");
});

function suggestingRow() {
  return renderWithTheme(
    <>
      <AddRow
        onAdd={vi.fn()}
        onAddSeveral={vi.fn()}
        onAddByPhoto={vi.fn()}
        onNameChange={vi.fn()}
        suggestion={() => <p>HDMI cable is already here</p>}
      />
      <p>Elsewhere</p>
    </>,
  );
}

test("Escape or a tap elsewhere hides a suggestion until the name changes", async () => {
  const { user } = suggestingRow();
  const field = screen.getByRole("textbox", { name: "Add an item" });
  await user.type(field, "HDMI{Escape}");
  expect(screen.queryByText("HDMI cable is already here")).toBeNull();
  expect(field).toHaveValue("HDMI");
  await user.type(field, " cable");
  expect(screen.getByText("HDMI cable is already here")).toBeVisible();
  await user.click(screen.getByText("Elsewhere"));
  expect(screen.queryByText("HDMI cable is already here")).toBeNull();
});

test("a tap elsewhere keeps a pasted list, and Escape drops it", async () => {
  const { user } = renderWithTheme(
    <>
      <AddRow
        onAdd={vi.fn()}
        onAddSeveral={vi.fn()}
        onAddByPhoto={vi.fn()}
        onNameChange={vi.fn()}
      />
      <p>Elsewhere</p>
    </>,
  );
  await user.click(screen.getByRole("textbox", { name: "Add an item" }));
  await user.paste("Patch cable\nCable ties");
  await user.click(screen.getByText("Elsewhere"));
  const list = screen.getByRole("textbox", { name: "One name per line" });
  await user.type(list, "{Escape}");
  expect(list).not.toBeInTheDocument();
  expect(screen.getByRole("textbox", { name: "Add an item" })).toHaveFocus();
});
