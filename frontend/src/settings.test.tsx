import { screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { renderRoutes, signedInAs, stubPaths } from "@/lib/testing/routeTesting";
import { routes } from "./routes";

afterEach(() => {
  vi.unstubAllGlobals();
});

test.each([
  ["viewer", "View"],
  ["editor", "Edit"],
] as const)(
  "a %s's settings show their account and the insurance list, not the admin's sections",
  async (role, word) => {
    stubPaths({ "/api/auth/status": signedInAs(role) });
    renderRoutes(routes, "/settings");
    expect(await screen.findByText(word)).toBeVisible();
    expect(screen.getByText("sam")).toBeVisible();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Data" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Open" })).toHaveAttribute("href", "/insurance");
    for (const admins of ["Accounts", "MCP credentials", "Labels", "Backups"]) {
      expect(screen.queryByRole("heading", { name: admins })).not.toBeInTheDocument();
    }
    expect(screen.queryByRole("button", { name: "Choose file" })).not.toBeInTheDocument();
  },
);
