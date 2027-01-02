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

test("with no counts read yet the skeleton renders no placeholders", () => {
  const { container } = renderWithTheme(<SideNavigation current="home" />);
  expect(container.querySelector("svg[viewBox='0 0 32 32']")).toBeInTheDocument();
  expect(screen.getByText("Binsight")).toBeInTheDocument();
  expect(screen.getAllByRole("link")).toHaveLength(3);
  expect(screen.getByRole("link", { name: "Views" })).toHaveTextContent(/^Views$/);
});

function CollapsibleNavigation() {
  const [collapsed, setCollapsed] = useState(true);
  return <SideNavigation current="home" collapsed={collapsed} onCollapsedChange={setCollapsed} />;
}

test("Views counts what needs details, and its hover label says so", async () => {
  const { user } = renderWithTheme(<SideNavigation current="home" collapsed needsDetails={3} />);
  await user.hover(screen.getByRole("link", { name: "Views: 3 need details" }));
  expect(await screen.findByRole("tooltip", { name: "Views: 3 need details" })).toBeVisible();
  expect(screen.getByText("3")).toBeVisible();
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

test("with nothing needing details Views has no count", () => {
  renderWithTheme(<SideNavigation current="home" collapsed needsDetails={0} />);
  expect(screen.getByRole("link", { name: "Views" })).toHaveTextContent(/^Views$/);
  expect(screen.queryByText("0")).not.toBeInTheDocument();
});
