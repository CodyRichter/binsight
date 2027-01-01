import { Menu } from "@mantine/core";
import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { IconButton } from "./IconButton";
import { MoreMenu } from "./MoreMenu";

test("an icon is named while it is pointed at, in its short words where it has them", async () => {
  const { user } = renderWithTheme(
    <IconButton label="Take out HDMI cable" hoverLabel="Take out">
      <svg />
    </IconButton>,
  );
  await user.hover(screen.getByRole("button", { name: "Take out HDMI cable" }));
  expect(await screen.findByRole("tooltip")).toHaveTextContent(/^Take out$/);
});

test("a menu's button is not named while its menu is open", async () => {
  const { user } = renderWithTheme(
    <MoreMenu>
      <Menu.Item>Delete</Menu.Item>
    </MoreMenu>,
  );
  const more = screen.getByRole("button", { name: "More" });
  await user.hover(more);
  expect(await screen.findByRole("tooltip", { name: "More" })).toBeVisible();
  await user.click(more);
  expect(await screen.findByRole("menuitem", { name: "Delete" })).toBeVisible();
  expect(screen.queryByRole("tooltip")).toBeNull();
});
