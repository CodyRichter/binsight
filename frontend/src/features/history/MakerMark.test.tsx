import { screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { MakerMark } from "./MakerMark";

const alex = { username: "alex", name: "Kim", photo_url: null };

test("a person's photo or letter stands for them and their AI Agent, an icon for nobody known", () => {
  const { container, rerender } = renderWithTheme(<MakerMark maker={{ ...alex, actor: "mcp" }} />);
  expect(screen.getByText("K")).toBeVisible();
  const photo_url = "/api/auth/photos/p1";
  rerender(<MakerMark maker={{ ...alex, actor: "app", photo_url }} />);
  expect(container.querySelector("img")).toHaveAttribute("src", `${photo_url}?width=160`);
  rerender(<MakerMark maker={{ actor: "mcp", username: null, name: null, photo_url: null }} />);
  expect(container.querySelector("svg")).toBeInTheDocument();
});
