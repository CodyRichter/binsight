import { Menu } from "@mantine/core";
import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { MoreMenu } from "./MoreMenu";
import { SelectionBar } from "./SelectionBar";

function shownBar() {
  const onClose = vi.fn();
  const actions = (
    <MoreMenu>
      <Menu.Item>Delete</Menu.Item>
    </MoreMenu>
  );
  const rendered = renderWithTheme(
    <>
      <input type="checkbox" aria-label="Select HDMI cable" />
      <input aria-label="Search" />
      <SelectionBar count={1} actions={actions} onClose={onClose} />
    </>,
  );
  return { ...rendered, onClose };
}

test("Escape ends the selection, from the box just ticked", async () => {
  const { user, onClose } = shownBar();
  await user.click(screen.getByRole("checkbox", { name: "Select HDMI cable" }));
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledOnce();
});

test("Escape in an open menu or a field leaves the selection as it is", async () => {
  const { user, onClose } = shownBar();
  await user.click(screen.getByRole("button", { name: "More" }));
  await screen.findByRole("menuitem", { name: "Delete" });
  await user.keyboard("{Escape}");
  await user.click(screen.getByRole("textbox", { name: "Search" }));
  await user.keyboard("{Escape}");
  expect(onClose).not.toHaveBeenCalled();
});
