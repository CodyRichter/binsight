import { screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { renderWithTheme } from "@/lib/testing/renderWithTheme";
import { ShownOnce } from "./ShownOnce";

test("Copy copies the value and says so", async () => {
  const { user } = renderWithTheme(
    <ShownOnce label="Secret" value="bs_123" note="It is not shown again." onDone={vi.fn()} />,
  );
  await user.click(screen.getByRole("button", { name: "Copy" }));
  expect(await screen.findByRole("button", { name: "Copied" })).toBeVisible();
  expect(await navigator.clipboard.readText()).toBe("bs_123");
});
