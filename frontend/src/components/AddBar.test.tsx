import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { AddBar } from "./AddBar";

function renderBar() {
  const onAdd = vi.fn();
  const rendered = renderWithTheme(
    <AddBar
      onAdd={onAdd}
      onAddSeveral={onAdd}
      onChangeDestination={vi.fn()}
      onAddByPhoto={vi.fn()}
    />,
  );
  return { ...rendered, onAdd };
}

test("Enter adds the name, clears the field and keeps focus", async () => {
  const { user, onAdd } = renderBar();
  const field = screen.getByRole("textbox", { name: "Add an item" });
  await user.type(field, "  Hex keys {Enter}");
  expect(onAdd).toHaveBeenCalledWith(["Hex keys"]);
  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
});

test("a photo takes the name already typed", async () => {
  const onAddByPhoto = vi.fn();
  const { user, container } = renderWithTheme(
    <AddBar onAdd={vi.fn()} onAddByPhoto={onAddByPhoto} />,
  );
  const photo = new File(["photo"], "photo.jpg", { type: "image/jpeg" });
  const field = screen.getByRole("textbox", { name: "Add an item" });
  await user.type(field, "Floor lamp");
  await user.upload(container.querySelector('input[type="file"]') as HTMLInputElement, photo);
  expect(onAddByPhoto).toHaveBeenCalledWith(photo, "Floor lamp");
  expect(field).toHaveValue("");
});

test("a blank name is ignored", async () => {
  const { user, onAdd } = renderBar();
  await user.type(screen.getByRole("textbox", { name: "Add an item" }), "   {Enter}");
  expect(onAdd).not.toHaveBeenCalled();
});

test("several lines become several names", async () => {
  const { user, onAdd } = renderBar();
  await user.click(screen.getByRole("button", { name: "Add several" }));
  const lines = screen.getByRole("textbox", { name: "Add several, one name per line" });
  await user.type(lines, "A{Enter}B{Enter}{Enter} C ");
  await user.click(screen.getByRole("button", { name: "Add" }));
  expect(onAdd).toHaveBeenCalledWith(["A", "B", "C"]);
  expect(lines).toHaveValue("");
});

test("pasting several lines into the name field switches to adding several", async () => {
  const { user, onAdd } = renderBar();
  await user.click(screen.getByRole("textbox", { name: "Add an item" }));
  await user.paste("Ethernet cable\nPatch cable\nCable ties");
  const lines = screen.getByRole("textbox", { name: "Add several, one name per line" });
  expect(lines).toHaveValue("Ethernet cable\nPatch cable\nCable ties");
  await user.click(screen.getByRole("button", { name: "Add" }));
  expect(onAdd).toHaveBeenCalledWith(["Ethernet cable", "Patch cable", "Cable ties"]);
});

test("pasting one line stays in the name field", async () => {
  const { user } = renderBar();
  const field = screen.getByRole("textbox", { name: "Add an item" });
  await user.click(field);
  await user.paste("Ethernet cable");
  expect(field).toHaveValue("Ethernet cable");
});

test("blank multi-line input is ignored", async () => {
  const { user, onAdd } = renderBar();
  await user.click(screen.getByRole("button", { name: "Add several" }));
  const lines = screen.getByRole("textbox", { name: "Add several, one name per line" });
  await user.type(lines, "   {Enter}  ");
  await user.click(screen.getByRole("button", { name: "Add" }));
  expect(onAdd).not.toHaveBeenCalled();
});

test("Add sits to the right of Add several and submits a single item", async () => {
  const { user, onAdd } = renderBar();
  const addSeveral = screen.getByRole("button", { name: "Add several" });
  const add = screen.getByRole("button", { name: "Add" });
  expect(addSeveral.compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

  const field = screen.getByRole("textbox", { name: "Add an item" });
  await user.type(field, "  Solder ");
  await user.click(add);
  expect(onAdd).toHaveBeenCalledWith(["Solder"]);
  expect(field).toHaveValue("");
  expect(field).toHaveFocus();
});

test("Add sits to the right of Add one while adding several", async () => {
  const { user } = renderBar();
  await user.click(screen.getByRole("button", { name: "Add several" }));
  const addOne = screen.getByRole("button", { name: "Add one" });
  const add = screen.getByRole("button", { name: "Add" });
  expect(addOne.compareDocumentPosition(add) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
});

test("a bar given only Add draws the name field and Add alone", async () => {
  const onAdd = vi.fn();
  const { user } = renderWithTheme(<AddBar onAdd={onAdd} />);
  expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual(["Add"]);
  await user.type(screen.getByRole("textbox", { name: "Add an item" }), "Solder{Enter}");
  expect(onAdd).toHaveBeenCalledWith(["Solder"]);
});

test("the name field can start with a name, ready to add", async () => {
  const onAdd = vi.fn();
  const { user } = renderWithTheme(<AddBar onAdd={onAdd} defaultName="Multimeter" />);
  expect(screen.getByRole("textbox", { name: "Add an item" })).toHaveValue("Multimeter");
  await user.click(screen.getByRole("button", { name: "Add" }));
  expect(onAdd).toHaveBeenCalledWith(["Multimeter"]);
});

test("from 62em, Add several and Add sit inside the bar beside the name field", () => {
  const narrow = vi.mocked(window.matchMedia).getMockImplementation();
  vi.mocked(window.matchMedia).mockImplementation((query: string) => ({
    matches: query.includes("min-width: 62em"),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  renderBar();
  const field = screen.getByRole("textbox", { name: "Add an item" });
  expect(field.parentElement).toContainElement(screen.getByRole("button", { name: "Add" }));
  expect(field.parentElement).toContainElement(screen.getByRole("button", { name: "Add several" }));
  if (narrow) vi.mocked(window.matchMedia).mockImplementation(narrow);
});
