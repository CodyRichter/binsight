import { screen } from "@testing-library/react";
import { useState } from "react";
import { expect, test } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { SideNavigation } from "./SideNavigation";

test("Views is lit on a view's page, expanded or collapsed", () => {
  const { rerender } = renderWithTheme(<SideNavigation current="views" />);
  expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(/^Views$/);
  rerender(<SideNavigation current="views" collapsed />);
  expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(/^Views$/);
});

test("without an inbox count the skeleton renders no placeholders", () => {
  const { container } = renderWithTheme(<SideNavigation current="home" />);
  expect(container.querySelector("svg[viewBox='0 0 32 32']")).toBeInTheDocument();
  expect(screen.getByText("Binsight")).toBeInTheDocument();
  expect(screen.getAllByRole("link")).toHaveLength(4);
  expect(screen.getByRole("link", { name: "Inbox" })).toHaveTextContent(/^Inbox$/);
});

function CollapsibleNavigation() {
  const [collapsed, setCollapsed] = useState(true);
  return <SideNavigation current="home" collapsed={collapsed} onCollapsedChange={setCollapsed} />;
}

test("collapsed, the inbox keeps its count in sight", () => {
  renderWithTheme(<SideNavigation current="home" collapsed inboxCount={3} />);
  expect(screen.getByText("3")).toHaveAttribute("data-badge");
  expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
    "Home",
    "Inbox3",
    "Views",
    "Settings",
  ]);
});

test("collapsed, an icon is named while it is pointed at or holds focus", async () => {
  const { user } = renderWithTheme(<CollapsibleNavigation />);
  await user.hover(screen.getByRole("link", { name: "Views" }));
  expect(await screen.findByRole("tooltip", { name: "Views" })).toBeVisible();
  await user.unhover(screen.getByRole("link", { name: "Views" }));
  await user.tab();
  expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
  expect(await screen.findByRole("tooltip", { name: "Home" })).toBeVisible();
});

test("collapsed, once one icon is named the next is named at once", async () => {
  const { user } = renderWithTheme(<CollapsibleNavigation />);
  await user.hover(screen.getByRole("link", { name: "Home" }));
  await screen.findByRole("tooltip", { name: "Home" });
  await user.hover(screen.getByRole("link", { name: "Views" }));
  // Sooner than the first hover label waits before it shows.
  expect(
    await screen.findByRole("tooltip", { name: "Views" }, { timeout: 200, interval: 10 }),
  ).toBeInTheDocument();
});

test("expanding keeps focus on the button, and names nothing twice", async () => {
  const { user } = renderWithTheme(<CollapsibleNavigation />);
  await user.click(screen.getByRole("button", { name: "Expand navigation" }));
  expect(screen.getByRole("button", { name: "Collapse navigation" })).toHaveFocus();
  await user.hover(screen.getByRole("link", { name: "Home" }));
  // Longer than a hover label waits before it shows.
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("an empty inbox has no badge", () => {
  renderWithTheme(<SideNavigation current="home" collapsed inboxCount={0} />);
  expect(screen.getByText("0")).not.toHaveAttribute("data-badge");
});
