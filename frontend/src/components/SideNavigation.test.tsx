import { screen } from "@testing-library/react";
import { IconClock, IconPackageExport } from "@tabler/icons-react";
import { useState } from "react";
import { expect, test } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import type { NavSection } from "./navigation";
import { SideNavigation } from "./SideNavigation";

const viewItems = [{ name: "Out", to: "/views/out", count: 2, icon: IconPackageExport }];

function viewsSection(current: boolean, activeView?: string): NavSection {
  return {
    id: "views",
    title: "Views",
    to: "/views",
    current,
    items: viewItems.map((item) => ({ ...item, current: item.to === activeView })),
  };
}

test("Views is lit on the list of views", () => {
  renderWithTheme(<SideNavigation current="views" sections={[viewsSection(true)]} />);
  expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(/^Views$/);
});

test("on one view only that view is lit", () => {
  renderWithTheme(
    <SideNavigation current="views" sections={[viewsSection(false, "/views/out")]} />,
  );
  expect(screen.getByRole("link", { current: "page" })).toHaveTextContent("Out");
});

test("without sections or inbox count the skeleton renders no placeholders", () => {
  const { container } = renderWithTheme(<SideNavigation current="home" />);
  expect(container.querySelector("svg[viewBox='0 0 32 32']")).toBeInTheDocument();
  expect(screen.getByText("Binsight")).toBeInTheDocument();
  expect(screen.getAllByRole("link")).toHaveLength(3);
  expect(screen.queryByText("Views")).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Inbox" })).toHaveTextContent(/^Inbox$/);
});

test("extensible sections render their own group and entries", () => {
  const sections: NavSection[] = [
    viewsSection(false),
    {
      id: "archive",
      title: "Archive",
      items: [{ name: "Old bins", to: "/views/old", count: 4, icon: IconClock }],
    },
  ];
  renderWithTheme(<SideNavigation current="home" sections={sections} />);
  expect(screen.getByRole("group", { name: "Archive" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /Old bins/ })).toBeInTheDocument();
});

function CollapsibleNavigation() {
  const [collapsed, setCollapsed] = useState(true);
  return (
    <SideNavigation
      current="home"
      sections={[viewsSection(false)]}
      collapsed={collapsed}
      onCollapsedChange={setCollapsed}
    />
  );
}

test("collapsed, the inbox keeps its count in sight and the views are left to Views", () => {
  renderWithTheme(
    <SideNavigation current="home" collapsed inboxCount={3} sections={[viewsSection(false)]} />,
  );
  expect(screen.getByText("3")).toHaveAttribute("data-badge");
  expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
    "Home",
    "Inbox3",
    "Views",
    "Settings",
  ]);
});

test("collapsed, Views is lit on one view", () => {
  renderWithTheme(
    <SideNavigation current="views" collapsed sections={[viewsSection(false, "/views/out")]} />,
  );
  expect(screen.getByRole("link", { current: "page" })).toHaveTextContent(/^Views$/);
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
  expect(screen.getByRole("link", { name: /^Out/ })).toBeVisible();
  await user.hover(screen.getByRole("link", { name: "Home" }));
  // Longer than a hover label waits before it shows.
  await new Promise((resolve) => setTimeout(resolve, 400));
  expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
});

test("an empty inbox has no badge", () => {
  renderWithTheme(<SideNavigation current="home" collapsed inboxCount={0} />);
  expect(screen.getByText("0")).not.toHaveAttribute("data-badge");
});
